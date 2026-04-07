/** Product listing loading — reflects filter sidebar + product grid */
export default function Loading() {
  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <div className="bg-muted mb-6 h-4 w-48 animate-pulse rounded" />

      {/* Title + filters row */}
      <div className="mb-6 flex items-center justify-between">
        <div className="bg-muted h-8 w-56 animate-pulse rounded" />
        <div className="flex gap-2">
          <div className="bg-muted h-10 w-24 animate-pulse rounded-lg" />
          <div className="bg-muted h-10 w-24 animate-pulse rounded-lg" />
        </div>
      </div>

      {/* Product grid - 3 cols */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="border-border bg-card animate-pulse rounded-xl border">
            <div className="bg-muted aspect-square rounded-t-xl" />
            <div className="space-y-2 p-4">
              <div className="bg-muted h-4 w-3/4 rounded" />
              <div className="bg-muted h-3 w-1/2 rounded" />
              <div className="bg-muted mt-2 h-5 w-1/3 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
