import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { WorkspaceCalendarRecord } from "@/server/services/document-service";
import { WorkspaceCalendar } from "./workspace-calendar";

const calendar: WorkspaceCalendarRecord = {
  groups: [
    {
      dateKey: "2026-03-10",
      dateLabel: "10 mar. 2026",
      items: [
        {
          id: "doc_2",
          title: "Kickoff",
          slug: "kickoff",
          excerpt: "Reunião de alinhamento",
          type: "meeting",
          status: "done",
          tags: ["ritual"],
          kind: "start",
          date: new Date("2026-03-10T12:00:00.000Z"),
          isOverdue: false,
        },
        {
          id: "doc_1",
          title: "Roadmap",
          slug: "roadmap",
          excerpt: "Plano do MVP",
          type: "task",
          status: "todo",
          tags: ["product"],
          kind: "start",
          date: new Date("2026-03-10T12:00:00.000Z"),
          isOverdue: false,
        },
      ],
    },
    {
      dateKey: "2026-03-15",
      dateLabel: "15 mar. 2026",
      items: [
        {
          id: "doc_1",
          title: "Roadmap",
          slug: "roadmap",
          excerpt: "Plano do MVP",
          type: "task",
          status: "todo",
          tags: ["product"],
          kind: "due",
          date: new Date("2026-03-15T12:00:00.000Z"),
          isOverdue: false,
        },
      ],
    },
  ],
  stats: {
    scheduledDocuments: 2,
    totalEvents: 3,
    startEvents: 2,
    dueEvents: 1,
    overdueEvents: 0,
  },
};

describe("WorkspaceCalendar", () => {
  it("renderiza agenda real derivada de start_at e due_at", () => {
    const html = renderToStaticMarkup(
      <WorkspaceCalendar
        workspaceSlug="produto-core"
        calendar={calendar}
        filters={{ type: null, status: null, tag: null }}
      />,
    );

    expect(html).toContain("Calendar real da workspace");
    expect(html).toContain("10 mar. 2026");
    expect(html).toContain("15 mar. 2026");
    expect(html).toContain("Kickoff");
    expect(html).toContain("Roadmap");
    expect(html).toContain("Início");
    expect(html).toContain("Entrega");
    expect(html).toContain("/w/produto-core/notes/roadmap");
    expect(html).toContain("Filtros");
  });

  it("aplica filtros por tipo, status e tag", () => {
    const html = renderToStaticMarkup(
      <WorkspaceCalendar
        workspaceSlug="produto-core"
        calendar={calendar}
        filters={{ type: "meeting", status: "done", tag: "ritual" }}
      />,
    );

    expect(html).toContain("Mostrando 1 de 3 eventos");
    expect(html).toContain("Kickoff");
    expect(html).not.toContain("Roadmap");
    expect(html).toContain("Limpar filtros");
  });

  it("mostra estado vazio específico quando os filtros não retornam resultados", () => {
    const html = renderToStaticMarkup(
      <WorkspaceCalendar
        workspaceSlug="produto-core"
        calendar={calendar}
        filters={{ type: null, status: "blocked", tag: "finance" }}
      />,
    );

    expect(html).toContain("Nenhum evento corresponde aos filtros ativos.");
    expect(html).toContain("Limpar filtros");
  });

  it("mostra estado vazio quando ainda não existem datas indexadas", () => {
    const html = renderToStaticMarkup(
      <WorkspaceCalendar
        workspaceSlug="produto-core"
        calendar={{
          groups: [],
          stats: {
            scheduledDocuments: 0,
            totalEvents: 0,
            startEvents: 0,
            dueEvents: 0,
            overdueEvents: 0,
          },
        }}
        filters={{ type: null, status: null, tag: null }}
      />,
    );

    expect(html).toContain("Ainda não existem datas suficientes para montar o calendar.");
    expect(html).toContain("Adicione `start:` ou `due:` no frontmatter");
  });
});
