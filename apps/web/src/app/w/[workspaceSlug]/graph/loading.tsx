export default function Loading() {
  return (
    <div className="space-y-4">
      {/* Controls skeleton */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-gray-800" />
        <div className="h-8 w-32 animate-pulse rounded-lg bg-gray-800" />
      </div>

      {/* Graph skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-800" />
          <div className="flex gap-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-800" />
            <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-800" />
          </div>
        </div>
        <div className="h-[600px] animate-pulse rounded-lg bg-gray-900/50 border border-dashed border-gray-800" />
      </div>
    </div>
  );
}
