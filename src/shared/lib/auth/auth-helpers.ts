import "server-only";
import { getServerSession } from "next-auth";
import { nextAuthOptions } from "./next-auth-options";
import { isAdminRole, isWriterRole } from "@/shared/lib/constants/roles";

/**
 * Get the current NextAuth session (server-side only).
 */
export async function getSession() {
  return await getServerSession(nextAuthOptions);
}

/**
 * Get the current user from session — returns null for guests.
 * Non-throwing. Safe for public pages.
 */
export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

/**
 * Alias for getCurrentUser — matches RBAC v3.2 naming.
 */
export const getCurrentUserSafe = getCurrentUser;

/**
 * Require authenticated user — throws for guests.
 * Use in protected server actions.
 */
export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

/**
 * Require admin role — throws for non-admins.
 * Supports both "admin" and "super_admin" roles.
 */
export async function requireAdmin() {
  const user = await requireAuth();
  if (!user.role || !isAdminRole(user.role)) {
    throw new Error("Forbidden");
  }
  return user;
}

/**
 * Require writer role — throws for non-writers.
 * Supports "writer", "admin", and "super_admin" roles (writers create content, admins can too).
 */
export async function requireWriter() {
  const user = await requireAuth();
  if (!user.role || !isWriterRole(user.role)) {
    throw new Error("Forbidden");
  }
  return user;
}
