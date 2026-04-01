export default function Loading() {
  return (
    <div className="space-y-4">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-5 w-32 animate-pulse rounded bg-gray-800" />
        <div className="h-9 w-44 animate-pulse rounded-lg bg-gray-800" />
      </div>

      {/* Search/filter skeleton */}
      <div className="h-10 animate-pulse rounded-lg bg-gray-800" />

      {/* Documents list skeleton */}
      <div className="grid gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-gray-800 bg-gray-900/50 p-3">
            <div className="h-4 w-4 animate-pulse rounded bg-gray-800" />
            <div className="flex-1 space-y-1.5">
              <div className="h-4 w-2/5 animate-pulse rounded bg-gray-800" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-gray-800" />
            </div>
            <div className="flex gap-1.5">
              <div className="h-5 w-16 animate-pulse rounded-full bg-gray-800" />
              <div className="h-5 w-12 animate-pulse rounded-full bg-gray-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
