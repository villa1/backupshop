/** Checkout loading — reflects order summary + form layout */
export default function Loading() {
  return (
    <div className="container-page mx-auto max-w-4xl py-8">
      {/* Heading */}
      <div className="bg-muted mb-8 h-8 w-40 animate-pulse rounded" />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        {/* Left: form fields */}
        <div className="space-y-6 md:col-span-3">
          {/* Address section */}
          <div className="border-border bg-card animate-pulse space-y-4 rounded-xl border p-6">
            <div className="bg-muted h-5 w-36 rounded" />
            <div className="bg-muted h-20 rounded" />
          </div>

          {/* Payment method */}
          <div className="border-border bg-card animate-pulse space-y-4 rounded-xl border p-6">
            <div className="bg-muted h-5 w-44 rounded" />
            <div className="space-y-3">
              <div className="bg-muted h-12 rounded-lg" />
              <div className="bg-muted h-12 rounded-lg" />
            </div>
          </div>
        </div>

        {/* Right: order summary */}
        <div className="md:col-span-2">
          <div className="border-border bg-card animate-pulse space-y-4 rounded-xl border p-6">
            <div className="bg-muted h-5 w-32 rounded" />
            <div className="space-y-3">
              <div className="bg-muted h-16 rounded" />
              <div className="bg-muted h-16 rounded" />
            </div>
            <div className="border-border space-y-2 border-t pt-4">
              <div className="bg-muted h-4 w-full rounded" />
              <div className="bg-muted h-6 w-2/3 rounded" />
            </div>
            <div className="bg-muted h-12 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
