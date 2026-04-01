import { notFound } from "next/navigation";
import { WorkspaceBoard } from "@/features/documents/components/workspace-board";
import { getWorkspaceBoardData } from "@/features/documents/server/get-workspace-board";
import { parseWorkspaceViewFilters } from "@/features/documents/lib/workspace-view-filters";

export const revalidate = 60;

export default async function BoardPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { workspaceSlug } = await params;
  const filters = parseWorkspaceViewFilters(await searchParams);

  let board: Awaited<ReturnType<typeof getWorkspaceBoardData>> = null;
  let loadError: string | null = null;

  try {
    board = await getWorkspaceBoardData(workspaceSlug);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Não foi possível carregar o board.";
  }

  if (!loadError && !board) {
    notFound();
  }

  if (loadError) {
    return (
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-4 text-sm text-gray-400">
        <div className="font-medium text-gray-300">Banco não disponível.</div>
        <div className="mt-1">{loadError}</div>
      </div>
    );
  }

  if (!board) {
    notFound();
  }

  return <WorkspaceBoard workspaceSlug={workspaceSlug} board={board} filters={filters} />;
}
