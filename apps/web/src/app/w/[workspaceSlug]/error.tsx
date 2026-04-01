"use client";

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <div className="flex items-start gap-4">
        <svg
          className="h-5 w-5 text-gray-600 mt-0.5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
        <div className="flex-1 space-y-2">
          <h2 className="text-sm font-medium text-gray-300">Erro nesta seção</h2>
          <p className="text-xs text-gray-500">
            Não foi possível carregar esta parte da página.
          </p>
          {error.digest && (
            <p className="text-xs text-gray-700">ID: {error.digest}</p>
          )}
          <button
            onClick={reset}
            className="mt-2 rounded-md border border-gray-700 bg-gray-800 px-3 py-1.5 text-xs text-gray-400 hover:border-gray-600 hover:text-gray-300 transition-colors"
          >
            Recarregar
          </button>
        </div>
      </div>
    </div>
  );
}
