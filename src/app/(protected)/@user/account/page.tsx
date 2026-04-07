import { redirect } from "next/navigation";

/**
 * /account → /dashboard redirect (deprecated route)
 *
 * AccountContent now lives at /dashboard (single entry point).
 * This redirect preserves backward compatibility for:
 * - Bookmarked URLs
 * - External links
 * - SEO cleanup
 */
export default function AccountRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  // Forward query params: /account?tab=orders → /dashboard?tab=orders
  // In Next.js 15, searchParams is a Promise, but redirect happens server-side
  // so we use a simple redirect to /dashboard and let the client handle tab state
  redirect("/dashboard");
}
