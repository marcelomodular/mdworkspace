import { useMemo } from "react";
import Link from "next/link";
import type { WorkspaceBoardItem, WorkspaceBoardRecord } from "@/server/services/document-service";
import {
  filterWorkspaceBoard,
  getWorkspaceBoardAvailableTags,
  type WorkspaceViewFilters,
} from "@/features/documents/lib/workspace-view-filters";
import { WorkspaceViewFilters as WorkspaceViewFiltersPanel } from "./workspace-view-filters";

function formatDate(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function BoardCard({
  workspaceSlug,
  item,
}: {
  workspaceSlug: string;
  item: WorkspaceBoardItem;
}) {
  const start = formatDate(item.startAt);
  const due = formatDate(item.dueAt);

  return (
    <article className="rounded-lg border border-gray-800 bg-gray-900 p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/w/${workspaceSlug}/notes/${item.slug}`}
          className="font-medium text-gray-100 hover:underline"
        >
          {item.title}
        </Link>
        {item.isOverdue ? (
          <span className="rounded-md border border-gray-700 bg-gray-800 px-2 py-0.5 text-[11px] text-gray-500 uppercase tracking-wider">
            Atrasada
          </span>
        ) : null}
      </div>

      <div className="mt-2 text-xs text-gray-500">/{item.slug}</div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-gray-500">
        <span className="rounded-md bg-gray-800 px-2 py-0.5">{item.type}</span>
        {start ? <span className="rounded-md bg-gray-800 px-2 py-0.5">início: {start}</span> : null}
        {due ? <span className="rounded-md bg-gray-800 px-2 py-0.5">entrega: {due}</span> : null}
        {item.tags.map((tag) => (
          <span key={tag} className="rounded-md bg-gray-800 px-2 py-0.5">
            #{tag}
          </span>
        ))}
      </div>
    </article>
  );
}

export function WorkspaceBoard({
  workspaceSlug,
  board,
  filters,
}: {
  workspaceSlug: string;
  board: WorkspaceBoardRecord;
  filters: WorkspaceViewFilters;
}) {
  if (board.stats.totalDocuments === 0) {
    return (
      <section className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
        <div className="font-medium text-gray-300">Board vazio.</div>
        <div className="mt-1">Adicione <code className="text-gray-400">status:</code> no frontmatter das notes.</div>
      </section>
    );
  }

  const filteredBoard = useMemo(() => filterWorkspaceBoard(board, filters), [board, filters]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-100">Board</h1>
        <p className="mt-1 text-sm text-gray-500">
          {filteredBoard.stats.totalDocuments} documento{filteredBoard.stats.totalDocuments !== 1 ? "s" : ""}.
        </p>
      </div>

      <WorkspaceViewFiltersPanel
        actionPath={`/w/${workspaceSlug}/board`}
        filters={filters}
        availableTags={getWorkspaceBoardAvailableTags(board)}
        totalCount={board.stats.totalDocuments}
        visibleCount={filteredBoard.stats.totalDocuments}
        resultLabel="documents"
      />

      {filteredBoard.stats.totalDocuments === 0 ? (
        <section className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
          <div className="font-medium text-gray-300">Nenhum document corresponde aos filtros.</div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Stats row */}
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4 xl:grid-cols-5">
            {[
              { label: "Total", value: filteredBoard.stats.totalDocuments },
              { label: "Com status", value: filteredBoard.stats.withStatus },
              { label: "Sem status", value: filteredBoard.stats.withoutStatus },
              { label: "Atrasadas", value: filteredBoard.stats.overdueDocuments },
              { label: "Com data", value: filteredBoard.stats.scheduledDocuments },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                <div className="text-[11px] uppercase tracking-widest text-gray-600">{item.label}</div>
                <div className="mt-2 text-2xl font-semibold text-gray-100">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Columns */}
          <div className="grid gap-4 xl:grid-cols-3 2xl:grid-cols-6">
            {filteredBoard.columns.map((column) => (
              <section key={column.status} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-gray-100">{column.label}</div>
                  <span className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-500">
                    {column.items.length}
                  </span>
                </div>

                {column.items.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-800 p-3 text-xs text-gray-600">
                    —
                  </div>
                ) : (
                  <div className="space-y-2">
                    {column.items.map((item) => (
                      <BoardCard key={item.id} workspaceSlug={workspaceSlug} item={item} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Unassigned */}
          {filters.status ? null : filteredBoard.unassigned.length > 0 ? (
            <div className="space-y-3">
              <h2 className="text-sm font-medium text-gray-300">Sem status</h2>
              <div className="grid gap-2 xl:grid-cols-2">
                {filteredBoard.unassigned.map((item) => (
                  <BoardCard key={item.id} workspaceSlug={workspaceSlug} item={item} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
