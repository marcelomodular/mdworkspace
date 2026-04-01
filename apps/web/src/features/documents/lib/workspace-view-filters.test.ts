import { describe, expect, it } from "vitest";
import type { WorkspaceBoardRecord, WorkspaceCalendarRecord } from "@/server/services/document-service";
import {
  filterWorkspaceBoard,
  filterWorkspaceCalendar,
  hasActiveWorkspaceViewFilters,
  parseWorkspaceViewFilters,
} from "./workspace-view-filters";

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
      tags: ["inbox"],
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

describe("parseWorkspaceViewFilters", () => {
  it("sanitiza valores inválidos e normaliza tag", () => {
    expect(
      parseWorkspaceViewFilters({
        type: "task",
        status: "nao-existe",
        tag: "  Product  ",
      }),
    ).toEqual({
      type: "task",
      status: null,
      tag: "product",
    });
  });

  it("detecta quando existem filtros ativos", () => {
    expect(hasActiveWorkspaceViewFilters({ type: null, status: null, tag: null })).toBe(false);
    expect(hasActiveWorkspaceViewFilters({ type: "task", status: null, tag: null })).toBe(true);
  });
});

describe("filterWorkspaceBoard", () => {
  it("filtra board por tipo, status e tag recalculando estatísticas", () => {
    const filtered = filterWorkspaceBoard(board, {
      type: "task",
      status: "doing",
      tag: "ops",
    });

    expect(filtered.columns.find((column) => column.status === "doing")?.items.map((item) => item.title)).toEqual([
      "Bug crítico",
    ]);
    expect(filtered.columns.find((column) => column.status === "todo")?.items).toEqual([]);
    expect(filtered.unassigned).toEqual([]);
    expect(filtered.stats).toEqual({
      totalDocuments: 1,
      withStatus: 1,
      withoutStatus: 0,
      overdueDocuments: 1,
      scheduledDocuments: 1,
    });
  });
});

describe("filterWorkspaceCalendar", () => {
  it("filtra calendar e remove grupos vazios", () => {
    const filtered = filterWorkspaceCalendar(calendar, {
      type: "meeting",
      status: "done",
      tag: "ritual",
    });

    expect(filtered.groups).toHaveLength(1);
    expect(filtered.groups[0]?.dateKey).toBe("2026-03-10");
    expect(filtered.groups[0]?.items.map((item) => item.title)).toEqual(["Kickoff"]);
    expect(filtered.stats).toEqual({
      scheduledDocuments: 1,
      totalEvents: 1,
      startEvents: 1,
      dueEvents: 0,
      overdueEvents: 0,
    });
  });
});
