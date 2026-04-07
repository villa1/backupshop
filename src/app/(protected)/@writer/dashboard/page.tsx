import { getCurrentUserSafe } from "@/shared/lib/auth/auth-helpers";
import { isWriterRole } from "@/shared/lib/constants/roles";
import { redirect } from "next/navigation";
import WriterDashboardPage from "@/shared/components/views/WriterDashboardPage";

/**
 * Writer Dashboard Route — Defense-in-Depth
 *
 * Layout already gates by role, but this page-level guard
 * ensures writer-only access even if layout logic changes.
 */
export default async function WriterPage() {
  const user = await getCurrentUserSafe();

  if (!user || !isWriterRole(user.role ?? "")) {
    redirect("/auth/login");
  }

  return <WriterDashboardPage />;
}
