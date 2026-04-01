export const documentTypeValues = [
  "note",
  "task",
  "project",
  "meeting",
  "event",
  "reference",
  "person",
] as const;

export const documentStatusValues = [
  "backlog",
  "todo",
  "doing",
  "blocked",
  "done",
  "cancelled",
] as const;

export type DocumentType = (typeof documentTypeValues)[number];
export type DocumentStatus = (typeof documentStatusValues)[number];
