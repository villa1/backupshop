import { Skeleton } from "./skeleton";

/** Skeleton for a single product card — matches ProductCard layout */
export function ProductCardSkeleton() {
  return (
    <article className="border-border bg-card overflow-hidden rounded-2xl border">
      {/* Image */}
      <Skeleton className="aspect-[4/5] w-full" />
      {/* Info */}
      <div className="space-y-2 p-3">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-1/3" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
      </div>
    </article>
  );
}

/** Grid of product card skeletons */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul
      role="list"
      id="product-grid"
      className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

/** Skeleton for sidebar categories */
export function SidebarSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-5 w-24" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-6 rounded-full" />
        </div>
      ))}
      <Skeleton className="my-4 h-px w-full" />
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-8 w-full rounded-lg" />
    </div>
  );
}

/** Skeleton for dashboard stat cards */
export function StatCardSkeleton() {
  return (
    <div className="bg-card border-border rounded-xl border p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-5 w-5 rounded" />
        <Skeleton className="h-4 w-12 rounded-full" />
      </div>
      <Skeleton className="mb-1 h-6 w-32" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

/** Skeleton for a table row */
export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

/** Skeleton for order cards */
export function OrderCardSkeleton() {
  return (
    <div className="bg-card border-border space-y-3 rounded-xl border p-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-8 w-16 rounded" />
      </div>
    </div>
  );
}

/** Skeleton for cart items */
export function CartItemSkeleton() {
  return (
    <div className="flex gap-3">
      <Skeleton className="h-20 w-20 flex-shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

/** Skeleton for wishlist cards */
export function WishlistCardSkeleton() {
  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-5 w-24" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-8 flex-1 rounded" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Suspense Fallback Skeletons
// These MUST match the final layout structure 1:1 to avoid CLS.
// ═══════════════════════════════════════════════════════════════

/** Fallback for /dashboard — matches OrderHistory default tab layout */
export function DashboardFallbackSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <OrderCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Fallback for /checkout — matches CheckoutContent 2-column layout */
export function CheckoutFallbackSkeleton() {
  return (
    <div className="mx-auto max-w-4xl">
      <Skeleton className="mb-8 h-8 w-40 rounded" />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="space-y-6 md:col-span-3">
          <div className="border-border bg-card space-y-4 rounded-xl border p-6">
            <Skeleton className="h-5 w-36 rounded" />
            <Skeleton className="h-20 rounded" />
          </div>
          <div className="border-border bg-card space-y-4 rounded-xl border p-6">
            <Skeleton className="h-5 w-44 rounded" />
            <div className="space-y-3">
              <Skeleton className="h-12 rounded-lg" />
              <Skeleton className="h-12 rounded-lg" />
            </div>
          </div>
        </div>
        <div className="md:col-span-2">
          <div className="border-border bg-card space-y-4 rounded-xl border p-6">
            <Skeleton className="h-5 w-32 rounded" />
            <div className="space-y-3">
              <Skeleton className="h-16 rounded" />
              <Skeleton className="h-16 rounded" />
            </div>
            <div className="border-border space-y-2 border-t pt-4">
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-6 w-2/3 rounded" />
            </div>
            <Skeleton className="h-12 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Fallback for /wishlist — matches WishlistContent grid layout */
export function WishlistGridFallbackSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <WishlistCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Fallback for checkout success — centered confirmation layout */
export function CheckoutSuccessFallbackSkeleton() {
  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      <Skeleton className="mx-auto mb-4 h-16 w-16 rounded-full" />
      <Skeleton className="mx-auto mb-2 h-7 w-56 rounded" />
      <Skeleton className="mx-auto mb-6 h-4 w-72 rounded" />
      <Skeleton className="mx-auto h-10 w-40 rounded-lg" />
    </div>
  );
}

/** Fallback for admin dashboard — matches StaffDashboardPage full-bleed layout */
export function AdminDashboardFallbackSkeleton() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar placeholder */}
      <div className="hidden w-64 shrink-0 md:block">
        <Skeleton className="h-full w-full" />
      </div>
      {/* Content area */}
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-8 w-48 rounded" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
