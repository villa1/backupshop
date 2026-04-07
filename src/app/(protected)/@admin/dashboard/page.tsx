// Server Component — admin dashboard with RBAC v3.2
// Auth (session) is handled by (protected)/layout.tsx.
// Role check is kept here as defense-in-depth — layout only checks session, not role.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserSafe } from "@/shared/lib/auth/auth-helpers";
import { isAdminRole } from "@/shared/lib/constants/roles";
import StaffDashboardPage from "@/shared/components/views/StaffDashboardPage";
import { DashboardErrorBoundary } from "@/shared/components/views/DashboardErrorBoundary";
import { AdminDashboardFallbackSkeleton } from "@/shared/ui/skeletons";

export default async function AdminDashboardPage() {
  // Layout already verified session. Re-fetch is cheap (NextAuth caches per-request).
  // Role check is the real gate here.
  const currentUser = await getCurrentUserSafe();
  if (!currentUser?.role || !isAdminRole(currentUser.role)) redirect("/");

  return (
    <Suspense fallback={<AdminDashboardFallbackSkeleton />}>
      <DashboardErrorBoundary>
        <StaffDashboardPage />
      </DashboardErrorBoundary>
    </Suspense>
  );
}
