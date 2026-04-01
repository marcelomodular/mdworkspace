export default function Loading() {
  return (
    <div className="space-y-4">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-gray-800" />
          <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-800" />
          <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-800" />
        </div>
        <div className="h-8 w-40 animate-pulse rounded-lg bg-gray-800" />
      </div>

      {/* Calendar grid skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-8 animate-pulse rounded bg-gray-800" />
          ))}
        </div>
        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="h-20 rounded border border-gray-800/50 bg-gray-900/30 animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
