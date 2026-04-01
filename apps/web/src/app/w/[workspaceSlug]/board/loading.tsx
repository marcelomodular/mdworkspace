export default function Loading() {
  return (
    <div className="space-y-4">
      {/* Filters skeleton */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-gray-800" />
        <div className="h-8 w-32 animate-pulse rounded-lg bg-gray-800" />
        <div className="h-8 w-24 animate-pulse rounded-lg bg-gray-800" />
      </div>

      {/* Board columns skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-gray-800" />
              <div className="h-5 w-6 animate-pulse rounded bg-gray-800" />
            </div>
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="rounded-lg border border-gray-800 bg-gray-900/80 p-3 space-y-1.5">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-gray-800" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-800" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
