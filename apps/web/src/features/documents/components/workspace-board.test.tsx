import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { WorkspaceBoardRecord } from "@/server/services/document-service";
import { WorkspaceBoard } from "./workspace-board";

const board: WorkspaceBoardRecord = {
  columns: [
    { status: "backlog", label: "Backlog", items: [] },
    {
      status: "todo",
      label: "To do",
      items: [
        {
          id: "doc_1",
          title: "Roadmap",
          slug: "roadmap",
          excerpt: "Plano do MVP",
          type: "task",
          status: "todo",
          tags: ["product"],
          startAt: new Date("2026-03-10T12:00:00.000Z"),
          dueAt: new Date("2026-03-15T12:00:00.000Z"),
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
          isOverdue: false,
        },
      ],
    },
    {
      status: "doing",
      label: "Doing",
      items: [
        {
          id: "doc_2",
          title: "Bug crítico",
          slug: "bug-critico",
          excerpt: "Ajustar fluxo de login",
          type: "task",
          status: "doing",
          tags: ["ops"],
          startAt: null,
          dueAt: new Date("2020-03-11T12:00:00.000Z"),
          createdAt: new Date("2026-03-08T12:00:00.000Z"),
          updatedAt: new Date("2026-03-08T12:30:00.000Z"),
          isOverdue: true,
        },
      ],
    },
    { status: "blocked", label: "Blocked", items: [] },
    { status: "done", label: "Done", items: [] },
    { status: "cancelled", label: "Cancelled", items: [] },
  ],
  unassigned: [
    {
      id: "doc_3",
      title: "Inbox",
      slug: "inbox",
      excerpt: "Ideias sem classificar",
      type: "note",
      status: null,
      tags: [],
      startAt: null,
      dueAt: null,
      createdAt: new Date("2026-03-08T12:00:00.000Z"),
      updatedAt: new Date("2026-03-08T12:30:00.000Z"),
      isOverdue: false,
    },
  ],
  stats: {
    totalDocuments: 3,
    withStatus: 2,
    withoutStatus: 1,
    overdueDocuments: 1,
    scheduledDocuments: 2,
  },
};

describe("WorkspaceBoard", () => {
  it("renderiza colunas reais, cards e documents sem status", () => {
    const html = renderToStaticMarkup(
      <WorkspaceBoard
        workspaceSlug="produto-core"
        board={board}
        filters={{ type: null, status: null, tag: null }}
      />,
    );

    expect(html).toContain("Board real da workspace");
    expect(html).toContain("Roadmap");
    expect(html).toContain("/w/produto-core/notes/roadmap");
    expect(html).toContain("Bug crítico");
    expect(html).toContain("Atrasada");
    expect(html).toContain("Sem status");
    expect(html).toContain("Inbox");
    expect(html).toContain("To do");
    expect(html).toContain("Doing");
    expect(html).toContain("Filtros");
  });

  it("aplica filtros por tipo, status e tag", () => {
    const html = renderToStaticMarkup(
      <WorkspaceBoard
        workspaceSlug="produto-core"
        board={board}
        filters={{ type: "task", status: "doing", tag: "ops" }}
      />,
    );

    expect(html).toContain("Mostrando 1 de 3 documents");
    expect(html).toContain("Bug crítico");
    expect(html).not.toContain("Roadmap");
    expect(html).not.toContain("Inbox");
    expect(html).toContain("Limpar filtros");
  });

  it("mostra estado vazio específico quando os filtros não retornam resultados", () => {
    const html = renderToStaticMarkup(
      <WorkspaceBoard
        workspaceSlug="produto-core"
        board={board}
        filters={{ type: null, status: "blocked", tag: "finance" }}
      />,
    );

    expect(html).toContain("Nenhum document corresponde aos filtros ativos.");
    expect(html).toContain("Limpar filtros");
  });

  it("mostra estado vazio quando ainda não existem documents organizáveis", () => {
    const html = renderToStaticMarkup(
      <WorkspaceBoard
        workspaceSlug="produto-core"
        board={{
          columns: [
            { status: "backlog", label: "Backlog", items: [] },
            { status: "todo", label: "To do", items: [] },
            { status: "doing", label: "Doing", items: [] },
            { status: "blocked", label: "Blocked", items: [] },
            { status: "done", label: "Done", items: [] },
            { status: "cancelled", label: "Cancelled", items: [] },
          ],
          unassigned: [],
          stats: {
            totalDocuments: 0,
            withStatus: 0,
            withoutStatus: 0,
            overdueDocuments: 0,
            scheduledDocuments: 0,
          },
        }}
        filters={{ type: null, status: null, tag: null }}
      />,
    );

    expect(html).toContain("Ainda não existem documents suficientes para montar o board.");
    expect(html).toContain("Adicione `status:` no frontmatter");
  });
});
