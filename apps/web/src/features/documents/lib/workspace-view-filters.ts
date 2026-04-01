import {
  documentStatusValues,
  documentTypeValues,
  type DocumentStatus,
  type DocumentType,
} from "@workspace-md/shared";
import type {
  WorkspaceBoardItem,
  WorkspaceBoardRecord,
  WorkspaceCalendarItem,
  WorkspaceCalendarRecord,
} from "@/server/services/document-service";

const documentTypeSet = new Set<string>(documentTypeValues);
const documentStatusSet = new Set<string>(documentStatusValues);

export type WorkspaceViewFilters = {
  type: DocumentType | null;
  status: DocumentStatus | null;
  tag: string | null;
};

function firstSearchParamValue(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) {
    return value[0]?.trim() || null;
  }

  return value?.trim() || null;
}

function normalizeTag(tag: string | null): string | null {
  return tag?.trim().toLowerCase() || null;
}

function matchesFilters(
  item: Pick<WorkspaceBoardItem, "type" | "status" | "tags"> | Pick<WorkspaceCalendarItem, "type" | "status" | "tags">,
  filters: WorkspaceViewFilters,
): boolean {
  if (filters.type && item.type !== filters.type) {
    return false;
  }

  if (filters.status && item.status !== filters.status) {
    return false;
  }

  if (filters.tag) {
    return item.tags.some((tag) => normalizeTag(tag) === filters.tag);
  }

  return true;
}

function extractBoardItems(board: WorkspaceBoardRecord): WorkspaceBoardItem[] {
  return [...board.columns.flatMap((column) => column.items), ...board.unassigned];
}

function extractCalendarItems(calendar: WorkspaceCalendarRecord): WorkspaceCalendarItem[] {
  return calendar.groups.flatMap((group) => group.items);
}

function sortTags(tags: Iterable<string>): string[] {
  return Array.from(new Set(tags)).sort((left, right) => left.localeCompare(right, "pt-BR"));
}

export function parseWorkspaceViewFilters(searchParams: Record<string, string | string[] | undefined>): WorkspaceViewFilters {
  const rawType = firstSearchParamValue(searchParams.type);
  const rawStatus = firstSearchParamValue(searchParams.status);

  return {
    type: rawType && documentTypeSet.has(rawType) ? (rawType as DocumentType) : null,
    status: rawStatus && documentStatusSet.has(rawStatus) ? (rawStatus as DocumentStatus) : null,
    tag: normalizeTag(firstSearchParamValue(searchParams.tag)),
  };
}

export function hasActiveWorkspaceViewFilters(filters: WorkspaceViewFilters): boolean {
  return Boolean(filters.type || filters.status || filters.tag);
}

export function getWorkspaceBoardAvailableTags(board: WorkspaceBoardRecord): string[] {
  return sortTags(extractBoardItems(board).flatMap((item) => item.tags.map((tag) => normalizeTag(tag) ?? "")).filter(Boolean));
}

export function getWorkspaceCalendarAvailableTags(calendar: WorkspaceCalendarRecord): string[] {
  return sortTags(
    extractCalendarItems(calendar)
      .flatMap((item) => item.tags.map((tag) => normalizeTag(tag) ?? ""))
      .filter(Boolean),
  );
}

export function filterWorkspaceBoard(
  board: WorkspaceBoardRecord,
  filters: WorkspaceViewFilters,
): WorkspaceBoardRecord {
  const columns = board.columns.map((column) => ({
    ...column,
    items: column.items.filter((item) => matchesFilters(item, filters)),
  }));
  const unassigned = board.unassigned.filter((item) => matchesFilters(item, filters));
  const filteredItems = [...columns.flatMap((column) => column.items), ...unassigned];

  return {
    columns,
    unassigned,
    stats: {
      totalDocuments: filteredItems.length,
      withStatus: filteredItems.filter((item) => Boolean(item.status)).length,
      withoutStatus: unassigned.length,
      overdueDocuments: filteredItems.filter((item) => item.isOverdue).length,
      scheduledDocuments: filteredItems.filter((item) => Boolean(item.startAt || item.dueAt)).length,
    },
  };
}

export function filterWorkspaceCalendar(
  calendar: WorkspaceCalendarRecord,
  filters: WorkspaceViewFilters,
): WorkspaceCalendarRecord {
  const groups = calendar.groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matchesFilters(item, filters)),
    }))
    .filter((group) => group.items.length > 0);
  const items = groups.flatMap((group) => group.items);
  const scheduledDocuments = new Set(items.map((item) => item.id)).size;

  return {
    groups,
    stats: {
      scheduledDocuments,
      totalEvents: items.length,
      startEvents: items.filter((item) => item.kind === "start").length,
      dueEvents: items.filter((item) => item.kind === "due").length,
      overdueEvents: items.filter((item) => item.kind === "due" && item.isOverdue).length,
    },
  };
}
