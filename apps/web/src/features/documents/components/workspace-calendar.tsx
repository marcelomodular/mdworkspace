import { useMemo } from "react";
import Link from "next/link";
import type { WorkspaceCalendarItem, WorkspaceCalendarRecord } from "@/server/services/document-service";
import {
  filterWorkspaceCalendar,
  getWorkspaceCalendarAvailableTags,
  type WorkspaceViewFilters,
} from "@/features/documents/lib/workspace-view-filters";
import { WorkspaceViewFilters as WorkspaceViewFiltersPanel } from "./workspace-view-filters";

export function WorkspaceCalendar({
  workspaceSlug,
  calendar,
  filters,
}: {
  workspaceSlug: string;
  calendar: WorkspaceCalendarRecord;
  filters: WorkspaceViewFilters;
}) {
  if (calendar.stats.totalEvents === 0) {
    return (
      <section className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
        <div className="font-medium text-gray-300">Calendar vazio.</div>
        <div className="mt-1">Adicione <code className="text-gray-400">start:</code> ou <code className="text-gray-400">due:</code> no frontmatter.</div>
      </section>
    );
  }

  const filteredCalendar = useMemo(() => filterWorkspaceCalendar(calendar, filters), [calendar, filters]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-100">Calendar</h1>
        <p className="mt-1 text-sm text-gray-500">
          {filteredCalendar.stats.totalEvents} evento{filteredCalendar.stats.totalEvents !== 1 ? "s" : ""}.
        </p>
      </div>

      <WorkspaceViewFiltersPanel
        actionPath={`/w/${workspaceSlug}/calendar`}
        filters={filters}
        availableTags={getWorkspaceCalendarAvailableTags(calendar)}
        totalCount={calendar.stats.totalEvents}
        visibleCount={filteredCalendar.stats.totalEvents}
        resultLabel="eventos"
      />

      {filteredCalendar.stats.totalEvents === 0 ? (
        <section className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
          <div className="font-medium text-gray-300">Nenhum evento corresponde aos filtros.</div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid gap-3 grid-cols-2 md:grid-cols-4 xl:grid-cols-5">
            {[
              { label: "Documents", value: filteredCalendar.stats.scheduledDocuments },
              { label: "Eventos", value: filteredCalendar.stats.totalEvents },
              { label: "Inícios", value: filteredCalendar.stats.startEvents },
              { label: "Entregas", value: filteredCalendar.stats.dueEvents },
              { label: "Atrasos", value: filteredCalendar.stats.overdueEvents },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                <div className="text-[11px] uppercase tracking-widest text-gray-600">{item.label}</div>
                <div className="mt-2 text-2xl font-semibold text-gray-100">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Groups */}
          <div className="space-y-4">
            {filteredCalendar.groups.map((group) => (
              <div key={group.dateKey} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                <div className="mb-3">
                  <h2 className="text-sm font-medium text-gray-100">{group.dateLabel}</h2>
                  <div className="mt-0.5 text-[11px] uppercase tracking-widest text-gray-600">{group.dateKey}</div>
                </div>

                <div className="space-y-2">
                  {group.items.map((item) => (
                    <article key={`${item.kind}-${item.id}-${group.dateKey}`} className="flex items-start justify-between rounded-lg border border-gray-800 bg-gray-950 p-3 text-sm">
                      <div className="min-w-0">
                        <Link
                          href={`/w/${workspaceSlug}/notes/${item.slug}`}
                          className="font-medium text-gray-100 hover:underline"
                        >
                          {item.title}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                          <span className="rounded-md bg-gray-800 px-1.5 py-0.5">{item.type}</span>
                          {item.status && <span>{item.status}</span>}
                          {item.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="rounded-md bg-gray-800 px-1.5 py-0.5">#{tag}</span>
                          ))}
                        </div>
                      </div>
                      <div className="ml-3 flex flex-col items-end gap-1">
                        <span className="rounded-md bg-gray-800 px-2 py-0.5 text-[11px] text-gray-500">
                          {item.kind === "start" ? "Início" : "Entrega"}
                        </span>
                        {item.isOverdue ? (
                          <span className="rounded-md border border-gray-700 bg-gray-800 px-2 py-0.5 text-[11px] text-gray-500 uppercase tracking-wider">
                            Atrasada
                          </span>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
