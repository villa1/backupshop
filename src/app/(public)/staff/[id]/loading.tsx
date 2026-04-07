export default function StaffProfileLoading() {
  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto max-w-3xl animate-pulse">
        <div className="mb-10 flex flex-col items-center gap-6 md:flex-row md:items-start">
          <div className="bg-muted h-32 w-32 rounded-2xl md:h-40 md:w-40" />
          <div className="space-y-3 text-center md:text-left">
            <div className="bg-muted h-8 w-48 rounded" />
            <div className="bg-muted h-5 w-32 rounded" />
            <div className="bg-muted h-6 w-24 rounded-full" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="bg-muted h-4 w-full rounded" />
          <div className="bg-muted h-4 w-3/4 rounded" />
          <div className="bg-muted h-4 w-1/2 rounded" />
        </div>
      </div>
    </div>
  );
}
