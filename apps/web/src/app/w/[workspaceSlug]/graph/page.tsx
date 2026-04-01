import { notFound } from "next/navigation";
import { WorkspaceGraph } from "@/features/documents/components/workspace-graph";
import { getWorkspaceGraphData } from "@/features/documents/server/get-workspace-graph";

export const revalidate = 60;

export default async function GraphPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  let graph: Awaited<ReturnType<typeof getWorkspaceGraphData>> = null;
  let loadError: string | null = null;

  try {
    graph = await getWorkspaceGraphData(workspaceSlug);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Não foi possível carregar o graph.";
  }

  if (!loadError && !graph) {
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

  if (!graph) {
    notFound();
  }

  return <WorkspaceGraph workspaceSlug={workspaceSlug} graph={graph} />;
}
