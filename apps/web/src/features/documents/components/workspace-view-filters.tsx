import Link from "next/link";
import {
  documentStatusValues,
  documentTypeValues,
  type DocumentStatus,
  type DocumentType,
} from "@workspace-md/shared";
import {
  hasActiveWorkspaceViewFilters,
  type WorkspaceViewFilters as WorkspaceViewFiltersState,
} from "@/features/documents/lib/workspace-view-filters";

const documentTypeLabels: Record<DocumentType, string> = {
  note: "Note",
  task: "Task",
  project: "Project",
  meeting: "Meeting",
  event: "Event",
  reference: "Reference",
  person: "Person",
};

const documentStatusLabels: Record<DocumentStatus, string> = {
  backlog: "Backlog",
  todo: "To do",
  doing: "Doing",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};

export function WorkspaceViewFilters({
  actionPath,
  filters,
  availableTags,
  totalCount,
  visibleCount,
  resultLabel,
}: {
  actionPath: string;
  filters: WorkspaceViewFiltersState;
  availableTags: string[];
  totalCount: number;
  visibleCount: number;
  resultLabel: string;
}) {
  const hasActiveFilters = hasActiveWorkspaceViewFilters(filters);

  return (
    <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="text-sm text-gray-500">
          {visibleCount} de {totalCount} {resultLabel}
        </div>

        {hasActiveFilters ? (
          <Link
            href={actionPath}
            className="text-sm font-medium text-gray-400 underline underline-offset-4 hover:text-gray-100"
          >
            Limpar
          </Link>
        ) : null}
      </div>

      <form action={actionPath} method="get" className="mt-3 grid gap-3 md:grid-cols-3 xl:grid-cols-4">
        <label className="block text-sm text-gray-100">
          <span className="mb-1 block text-[11px] uppercase tracking-widest text-gray-600">Tipo</span>
          <select
            name="type"
            defaultValue={filters.type ?? ""}
            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none"
          >
            <option value="">Todos</option>
            {documentTypeValues.map((type) => (
              <option key={type} value={type}>
                {documentTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-gray-100">
          <span className="mb-1 block text-[11px] uppercase tracking-widest text-gray-600">Status</span>
          <select
            name="status"
            defaultValue={filters.status ?? ""}
            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none"
          >
            <option value="">Todos</option>
            {documentStatusValues.map((status) => (
              <option key={status} value={status}>
                {documentStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-gray-100">
          <span className="mb-1 block text-[11px] uppercase tracking-widest text-gray-600">Tag</span>
          <select
            name="tag"
            defaultValue={filters.tag ?? ""}
            className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none"
          >
            <option value="">Todas</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-100 xl:self-end hover:border-gray-600"
        >
          Filtrar
        </button>
      </form>
    </section>
  );
}
