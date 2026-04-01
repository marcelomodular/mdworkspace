function DocumentEditorSkeleton() {
  return (
    <div className="space-y-6">
      {/* Title skeleton */}
      <div className="space-y-1.5">
        <div className="h-3 w-16 animate-pulse rounded bg-gray-800" />
        <div className="h-6 w-48 animate-pulse rounded bg-gray-800" />
        <div className="h-4 w-72 animate-pulse rounded bg-gray-800" />
      </div>

      {/* Details form skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-gray-800" />
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="h-3 w-20 animate-pulse rounded bg-gray-800" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-800" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-20 animate-pulse rounded bg-gray-800" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-800" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <div className="h-3 w-16 animate-pulse rounded bg-gray-800" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-800" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-16 animate-pulse rounded bg-gray-800" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-800" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-16 animate-pulse rounded bg-gray-800" />
            <div className="h-9 animate-pulse rounded-lg bg-gray-800" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="h-3 w-24 animate-pulse rounded bg-gray-800" />
          <div className="h-20 animate-pulse rounded-lg bg-gray-800" />
        </div>
      </div>

      {/* Tags skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 space-y-3">
        <div className="h-3 w-20 animate-pulse rounded bg-gray-800" />
        <div className="flex gap-2">
          <div className="h-6 w-20 animate-pulse rounded-full bg-gray-800" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-gray-800" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-gray-800" />
        </div>
      </div>

      {/* Editor skeleton */}
      <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4 space-y-3">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-800" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-gray-800" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-gray-800" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-gray-800" />
        </div>
      </div>

      {/* Preview skeleton */}
      <div className="h-48 animate-pulse rounded-lg border border-dashed border-gray-800 bg-gray-900/50" />
    </div>
  );
}

export default function Loading() {
  return <DocumentEditorSkeleton />;
}
