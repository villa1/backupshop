"use client";

import type React from "react";
import { createContext, useContext, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import type { AuthUser, AuthContext as AuthContextType, UserRole } from "@/shared/lib/auth/types";
import LoadingScreen from "@/shared/components/common/loading-screen";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Convert NextAuth session to AuthUser.
 * No more localStorage, no demo mode — all server-side.
 */
function sessionToAuthUser(session: {
  user: { id?: string; name?: string | null; email?: string | null; role?: UserRole };
}): AuthUser {
  return {
    id: session.user.id ?? "",
    email: session.user.email ?? "",
    name: session.user.name ?? undefined,
    role: session.user.role ?? "user",
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Derive user from NextAuth session only — no localStorage fallback
  const user =
    status === "authenticated" && session?.user
      ? sessionToAuthUser(session as Parameters<typeof sessionToAuthUser>[0])
      : null;

  const isLoading = status === "loading";

  /**
   * Login via NextAuth CredentialsProvider.
   * Calls signIn("credentials") → server-side Prisma + bcrypt validation.
   */
  const login = useCallback(
    async (email: string, password: string) => {
      const result = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error("Email atau password salah");
      }

      // Refresh session and redirect
      router.refresh();
    },
    [router]
  );

  /**
   * Logout — clear NextAuth session, redirect to login.
   */
  const logout = useCallback(() => {
    signOut({ redirect: false }).then(() => {
      router.push("/auth/login");
      router.refresh();
    });
  }, [router]);

  /**
   * Google OAuth sign-in.
   */
  const signInWithGoogle = useCallback(async () => {
    await signIn("google", { callbackUrl: "/dashboard" });
  }, []);

  const isGoogleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: false,
        login,
        logout,
        signInWithGoogle,
        isAuthenticated: !!user,
        isGoogleEnabled,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
