import { notFound } from "next/navigation";
import { WorkspaceCalendar } from "@/features/documents/components/workspace-calendar";
import { getWorkspaceCalendarData } from "@/features/documents/server/get-workspace-calendar";
import { parseWorkspaceViewFilters } from "@/features/documents/lib/workspace-view-filters";

export const revalidate = 60;

export default async function CalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { workspaceSlug } = await params;
  const filters = parseWorkspaceViewFilters(await searchParams);

  let calendar: Awaited<ReturnType<typeof getWorkspaceCalendarData>> = null;
  let loadError: string | null = null;

  try {
    calendar = await getWorkspaceCalendarData(workspaceSlug);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Não foi possível carregar o calendar.";
  }

  if (!loadError && !calendar) {
    notFound();
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
        <div className="font-medium">Banco ainda não está disponível.</div>
        <div className="mt-2 text-amber-100/80">{loadError}</div>
      </div>
    );
  }

  if (!calendar) {
    notFound();
  }

  return <WorkspaceCalendar workspaceSlug={workspaceSlug} calendar={calendar} filters={filters} />;
}
