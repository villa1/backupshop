/** Storefront root loading — reflects Hero + CatalogSection grid */
export default function Loading() {
  return (
    <div className="container-page page-sections">
      {/* Hero skeleton */}
      <div className="bg-muted mb-8 h-[420px] animate-pulse rounded-2xl" />

      {/* Trust strip */}
      <div className="mb-12 flex justify-center gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-muted h-10 w-32 animate-pulse rounded-lg" />
        ))}
      </div>

      {/* Catalog heading */}
      <div className="bg-muted mx-auto mb-8 h-8 w-64 animate-pulse rounded" />

      {/* Product grid - 4 cols */}
      <div className="mb-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-muted animate-pulse rounded-xl">
            <div className="bg-muted aspect-square rounded-t-xl" />
            <div className="space-y-2 p-4">
              <div className="bg-muted-foreground/10 h-4 w-3/4 rounded" />
              <div className="bg-muted-foreground/10 h-3 w-1/2 rounded" />
              <div className="bg-muted-foreground/10 mt-2 h-5 w-1/3 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Section skeletons */}
      <div className="space-y-12">
        <div className="bg-muted h-48 animate-pulse rounded-2xl" />
        <div className="bg-muted h-48 animate-pulse rounded-2xl" />
      </div>
    </div>
  );
}
