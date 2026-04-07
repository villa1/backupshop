import type React from "react";
import { redirect } from "next/navigation";
import { getCurrentUserSafe } from "@/shared/lib/auth/auth-helpers";
import { isAdminRole, isWriterRole } from "@/shared/lib/constants/roles";
import { Sidebar } from "@/shared/layout/sidebar";

/**
 * Protected Layout — SERVER COMPONENT (Unified Shell)
 *
 * ALL roles share the same Sidebar + main shell.
 * Phase 1 complete: layout unified, inline admin sidebar removed,
 * admin navigation is URL-driven via ?section= query param.
 *
 * Uses server-side session (getCurrentUserSafe) to determine
 * which parallel route slot to render:
 *   @admin  → admin or super_admin role
 *   @writer → writer role
 *   @user   → customer/user role
 *
 * Guests are redirected to /auth/login.
 */
export default async function ProtectedLayout({
  children,
  user,
  admin,
  writer,
}: {
  children: React.ReactNode;
  user: React.ReactNode;
  admin: React.ReactNode;
  writer: React.ReactNode;
}) {
  const currentUser = await getCurrentUserSafe();

  if (!currentUser) {
    redirect("/auth/login");
  }

  const role = currentUser.role ?? "user";

  // ── Unified content selection — semua role menggunakan shared shell ──
  const content = isAdminRole(role)
    ? admin
    : isWriterRole(role)
      ? writer
      : user;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{content || children}</div>
      </main>
    </div>
  );
}
