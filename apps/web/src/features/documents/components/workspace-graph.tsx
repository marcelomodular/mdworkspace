import Link from "next/link";
import type {
  WorkspaceGraphEdge,
  WorkspaceGraphRecord,
} from "@/server/services/document-service";

function formatEdgeLabel(edge: WorkspaceGraphEdge) {
  return edge.targetTitle ?? edge.displayText ?? edge.rawTarget;
}

export function WorkspaceGraph({
  workspaceSlug,
  graph,
}: {
  workspaceSlug: string;
  graph: WorkspaceGraphRecord;
}) {
  if (graph.nodes.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-gray-800 p-6 text-sm text-gray-500">
        <div className="font-medium text-gray-300">Graph vazio.</div>
        <div className="mt-1">Crie notes com wikilinks [[note]] para começar.</div>
      </section>
    );
  }

  const outgoingBySource = new Map<string, WorkspaceGraphEdge[]>();
  const incomingByTarget = new Map<string, WorkspaceGraphEdge[]>();

  for (const edge of graph.edges) {
    const outgoing = outgoingBySource.get(edge.sourceDocumentId) ?? [];
    outgoing.push(edge);
    outgoingBySource.set(edge.sourceDocumentId, outgoing);

    if (edge.targetDocumentId) {
      const incoming = incomingByTarget.get(edge.targetDocumentId) ?? [];
      incoming.push(edge);
      incomingByTarget.set(edge.targetDocumentId, incoming);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-100">Graph</h1>
        <p className="mt-1 text-sm text-gray-500">
          {graph.nodes.length} nodes · {graph.edges.length} conexões.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        {[
          { label: "Nodes", value: graph.stats.totalDocuments },
          { label: "Conexões", value: graph.stats.totalConnections },
          { label: "Pendentes", value: graph.stats.unresolvedConnections },
          { label: "Isoladas", value: graph.stats.isolatedDocuments },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <div className="text-[11px] uppercase tracking-widest text-gray-600">{item.label}</div>
            <div className="mt-2 text-2xl font-semibold text-gray-100">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Nodes */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-gray-300">Nodes</h2>
        <div className="grid gap-3 xl:grid-cols-2">
          {graph.nodes.map((node) => {
            const outgoing = outgoingBySource.get(node.id) ?? [];
            const incoming = incomingByTarget.get(node.id) ?? [];

            return (
              <article key={node.id} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/w/${workspaceSlug}/notes/${node.slug}`}
                      className="text-sm font-medium text-gray-100 hover:underline"
                    >
                      {node.title}
                    </Link>
                    <div className="mt-0.5 text-xs text-gray-500">/{node.slug}</div>
                  </div>

                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] uppercase tracking-wider ${
                      node.isIsolated
                        ? "border-gray-700 bg-gray-800 text-gray-500"
                        : "border-gray-700 bg-gray-800 text-gray-400"
                    }`}
                  >
                    {node.isIsolated ? "Isolada" : "Conectada"}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-gray-500">
                  <span className="rounded-md bg-gray-800 px-2 py-0.5">{node.outgoingCount} saídas</span>
                  <span className="rounded-md bg-gray-800 px-2 py-0.5">{node.incomingCount} entradas</span>
                  {node.unresolvedOutgoingCount > 0 && (
                    <span className="rounded-md bg-gray-800 px-2 py-0.5">{node.unresolvedOutgoingCount} pendentes</span>
                  )}
                </div>

                {outgoing.length > 0 ? (
                  <div className="mt-3">
                    <div className="text-[11px] uppercase tracking-widest text-gray-600">aponta para</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {outgoing.map((edge) =>
                        edge.targetSlug ? (
                          <Link
                            key={edge.id}
                            href={`/w/${workspaceSlug}/notes/${edge.targetSlug}`}
                            className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400 hover:text-gray-100"
                          >
                            {formatEdgeLabel(edge)}
                          </Link>
                        ) : (
                          <span
                            key={edge.id}
                            className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-500"
                          >
                            [[{edge.rawTarget}]]
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                ) : null}

                {incoming.length > 0 ? (
                  <div className="mt-2">
                    <div className="text-[11px] uppercase tracking-widest text-gray-600">recebe de</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {incoming.map((edge) => (
                        <Link
                          key={edge.id}
                          href={`/w/${workspaceSlug}/notes/${edge.sourceSlug}`}
                          className="rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400 hover:text-gray-100"
                        >
                          {edge.sourceTitle}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>

      {/* Edges */}
      {graph.edges.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-gray-300">Conexões</h2>
          <div className="space-y-2">
            {graph.edges.map((edge) => (
              <div key={edge.id} className="flex items-center gap-2 rounded-xl border border-gray-800 bg-gray-900 px-4 py-2 text-sm">
                <span className="text-xs text-gray-400">{edge.sourceTitle}</span>
                <span className="text-gray-700">→</span>
                {edge.targetSlug ? (
                  <Link
                    href={`/w/${workspaceSlug}/notes/${edge.targetSlug}`}
                    className="text-xs text-gray-400 hover:text-gray-100"
                  >
                    {formatEdgeLabel(edge)}
                  </Link>
                ) : (
                  <span className="text-xs text-gray-500">[[{edge.rawTarget}]]</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
