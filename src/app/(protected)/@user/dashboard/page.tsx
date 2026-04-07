// Server Component — customer dashboard entry point.
// Auth is handled by (protected)/layout.tsx via getCurrentUserSafe() → redirect.
// No duplicate auth check needed here — layout guarantees authenticated session.
//
// NEXT.JS 16 NOTE: No `export const dynamic` needed.
// The parent layout calls cookies() (via getCurrentUserSafe),
// which creates a dynamic boundary. This route is automatically dynamic.
import { Suspense } from "react";
import { AccountContent } from "@/shared/components/storefront/account/AccountContent";
import { DashboardFallbackSkeleton } from "@/shared/ui/skeletons";

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<DashboardFallbackSkeleton />}>
      <AccountContent basePath="/dashboard" />
    </Suspense>
  );
}
