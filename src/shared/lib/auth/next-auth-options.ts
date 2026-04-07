import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/shared/lib/prisma";
import type { UserRole } from "@/shared/lib/auth/types";
import { ROLES, isSuperAdmin, validateRole } from "@/shared/lib/constants/roles";
import { rateLimit } from "@/shared/lib/rate-limit";
import { authAudit } from "@/shared/lib/auth/auth-audit";

// ══════════════════════════════════════════════════════════
// Rate Limiting — Brute Force Protection
// ══════════════════════════════════════════════════════════
// 5 attempts per 15 minutes per email address.
// After limit: authorize() returns null (NextAuth shows "Invalid credentials").
const loginLimiter = rateLimit("auth:login", {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
});

// ══════════════════════════════════════════════════════════
// RBAC v3.2 — Role Resolution (with audit trail)
// ══════════════════════════════════════════════════════════

/**
 * Resolve role for JWT token.
 *
 * Priority:
 * 1. Super admin env check (AUTH_SUPER_ADMIN_EMAILS) → "super_admin"
 *    ⚠️ Env override is LOGGED — prevents silent privilege escalation
 * 2. DB role field → validated via validateRole() runtime check
 * 3. Fallback → "user"
 */
function resolveRole(email: string | null | undefined, dbRole?: string): UserRole {
  if (!email) return ROLES.USER;

  // Super admin override from env — LOGGED for audit trail
  if (isSuperAdmin(email)) {
    authAudit("ROLE_ENV_OVERRIDE", {
      email,
      dbRole: dbRole ?? "n/a",
      resolvedRole: ROLES.SUPER_ADMIN,
      detail: `ENV override: DB role "${dbRole ?? "none"}" → "${ROLES.SUPER_ADMIN}"`,
    });
    return ROLES.SUPER_ADMIN;
  }

  // DB role — validated at runtime (catches corruption / injection)
  const validated = validateRole(dbRole, "jwt-callback");

  // Log if role was unknown and fell back
  if (dbRole && validated !== dbRole) {
    authAudit("ROLE_UNKNOWN_FALLBACK", {
      email,
      dbRole,
      resolvedRole: validated,
      detail: `Unknown DB role "${dbRole}" coerced to "${validated}"`,
    });
  }

  authAudit("ROLE_RESOLVED", {
    email,
    dbRole: dbRole ?? "none",
    resolvedRole: validated,
  });

  return validated;
}

// ══════════════════════════════════════════════════════════
// Providers
// ══════════════════════════════════════════════════════════

const hasGoogleCreds =
  Boolean(process.env.GOOGLE_CLIENT_ID) && Boolean(process.env.GOOGLE_CLIENT_SECRET);

export const nextAuthOptions: NextAuthOptions = {
  providers: [
    // Credentials — email + password via Prisma + bcryptjs
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.toLowerCase().trim();

        // ── Rate limit check ──
        const limit = loginLimiter.check(email);
        if (!limit.success) {
          authAudit("LOGIN_RATE_LIMITED", {
            email,
            detail: `Rate limited. Resets at ${new Date(limit.resetAt).toISOString()}`,
          });
          // Return null — NextAuth will show generic error.
          // Do NOT reveal rate limiting to attacker.
          return null;
        }

        // ── Find user ──
        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            hashedPassword: true,
            role: true,
          },
        });

        if (!user) {
          authAudit("LOGIN_FAILED_USER_NOT_FOUND", { email });
          return null;
        }

        if (!user.hashedPassword) {
          authAudit("LOGIN_FAILED_NO_PASSWORD", {
            email,
            detail: "User exists but has no hashedPassword (OAuth-only account?)",
          });
          return null;
        }

        // ── Verify password ──
        const valid = await compare(credentials.password, user.hashedPassword);
        if (!valid) {
          authAudit("LOGIN_FAILED_INVALID_CREDENTIALS", { email });
          return null;
        }

        // ── Success — reset rate limiter for this email ──
        loginLimiter.reset(email);

        authAudit("LOGIN_SUCCESS", {
          email,
          role: user.role,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),

    // Google OAuth — optional, only if env vars present
    ...(hasGoogleCreds
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            authorization: {
              params: {
                prompt: "consent",
                access_type: "offline",
                response_type: "code",
              },
            },
          }),
        ]
      : []),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // First sign-in — resolve role with audit trail
        const dbRole = (user as { role?: string }).role;
        token.role = resolveRole(user.email, dbRole);
        token.email = user.email;
        token.id = user.id ?? token.sub;
        token.name = user.name;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = (token.id ?? token.sub) as string;
        // Validate role AGAIN at session boundary — defense in depth
        (session.user as { role?: UserRole }).role = validateRole(
          token.role as string | undefined,
          "session-callback"
        );
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return `${baseUrl}/dashboard`;
    },
  },

  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  session: {
    strategy: "jwt",
    // 7 days (reduced from 30 — shorter session = smaller attack window)
    maxAge: 7 * 24 * 60 * 60,
  },

  secret: process.env.NEXTAUTH_SECRET,

  // ── NextAuth event hooks — lifecycle logging ──
  events: {
    async signIn({ user }) {
      authAudit("SESSION_CREATED", {
        email: user.email ?? undefined,
        role: (user as { role?: string }).role,
      });
    },
    async signOut() {
      authAudit("LOGOUT", {});
    },
  },
};

// ══════════════════════════════════════════════════════════
// Type augmentation — NextAuth session types
// ══════════════════════════════════════════════════════════

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: UserRole;
    };
  }

  interface User {
    role?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    id?: string;
  }
}
