export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <svg
            className="h-12 w-12 text-gray-700"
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
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-gray-200">Algo quebrou</h1>
          <p className="text-sm text-gray-500">
            Ocorreu um erro inesperado. Tente recarregar a página.
          </p>
          {error.digest && (
            <p className="text-xs text-gray-700">ID: {error.digest}</p>
          )}
        </div>
        <button
          onClick={reset}
          className="rounded-lg border border-gray-700 bg-gray-900 px-6 py-2.5 text-sm text-gray-300 hover:border-gray-600 hover:bg-gray-800 transition-colors"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
