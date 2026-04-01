import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { WorkspaceGraphRecord } from "@/server/services/document-service";
import { WorkspaceGraph } from "./workspace-graph";

const graph: WorkspaceGraphRecord = {
  nodes: [
    {
      id: "doc_2",
      title: "Decisions Log",
      slug: "decisions-log",
      excerpt: "Registro de decisões",
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      outgoingCount: 1,
      incomingCount: 1,
      unresolvedOutgoingCount: 1,
      isIsolated: false,
    },
    {
      id: "doc_3",
      title: "Ideias Soltas",
      slug: "ideias-soltas",
      excerpt: "Inbox de ideias",
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      outgoingCount: 0,
      incomingCount: 0,
      unresolvedOutgoingCount: 0,
      isIsolated: true,
    },
    {
      id: "doc_1",
      title: "Roadmap",
      slug: "roadmap",
      excerpt: "Plano do MVP",
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      outgoingCount: 1,
      incomingCount: 0,
      unresolvedOutgoingCount: 0,
      isIsolated: false,
    },
  ],
  edges: [
    {
      id: "link_1",
      sourceDocumentId: "doc_1",
      sourceSlug: "roadmap",
      sourceTitle: "Roadmap",
      targetDocumentId: "doc_2",
      targetSlug: "decisions-log",
      targetTitle: "Decisions Log",
      rawTarget: "decisions-log",
      displayText: "Decisões",
    },
    {
      id: "link_2",
      sourceDocumentId: "doc_2",
      sourceSlug: "decisions-log",
      sourceTitle: "Decisions Log",
      targetDocumentId: null,
      targetSlug: null,
      targetTitle: null,
      rawTarget: "retro-notes",
      displayText: "Retro",
    },
  ],
  stats: {
    totalDocuments: 3,
    totalConnections: 2,
    resolvedConnections: 1,
    unresolvedConnections: 1,
    isolatedDocuments: 1,
  },
};

describe("WorkspaceGraph", () => {
  it("renderiza resumo, nodes conectados e links pendentes do grafo", () => {
    const html = renderToStaticMarkup(
      <WorkspaceGraph workspaceSlug="produto-core" graph={graph} />,
    );

    expect(html).toContain("Graph real da workspace");
    expect(html).toContain("Documents");
    expect(html).toContain("Conexões");
    expect(html).toContain("Pendentes");
    expect(html).toContain("Isoladas");
    expect(html).toContain("Roadmap");
    expect(html).toContain("/w/produto-core/notes/roadmap");
    expect(html).toContain("Decisions Log");
    expect(html).toContain("retro-notes");
    expect(html).toContain("Pendente");
    expect(html).toContain("Ideias Soltas");
    expect(html).toContain("Isolada");
  });

  it("mostra estado vazio quando a workspace ainda não tem notes conectáveis", () => {
    const html = renderToStaticMarkup(
      <WorkspaceGraph
        workspaceSlug="produto-core"
        graph={{
          nodes: [],
          edges: [],
          stats: {
            totalDocuments: 0,
            totalConnections: 0,
            resolvedConnections: 0,
            unresolvedConnections: 0,
            isolatedDocuments: 0,
          },
        }}
      />,
    );

    expect(html).toContain("Ainda não existem notes suficientes para montar o graph.");
    expect(html).toContain("Crie notes e salve wikilinks como [[outra-note]]");
  });
});
