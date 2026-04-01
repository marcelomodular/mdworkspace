import { documentStatusValues, documentTypeValues } from "@workspace-md/shared";
import type { DocumentProjection, FrontmatterRecord } from "../types";

const documentTypeSet = new Set<string>(documentTypeValues);
const documentStatusSet = new Set<string>(documentStatusValues);

function formatDateValue(value: Date): string | null {
  if (Number.isNaN(value.getTime())) {
    return null;
  }

  const iso = value.toISOString();
  return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
}

function asString(value: unknown): string | null {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }

  if (value instanceof Date) {
    return formatDateValue(value);
  }

  return null;
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim().length > 0) {
    return value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  return [];
}

export function buildDocumentProjection(frontmatter: FrontmatterRecord): DocumentProjection {
  const rawType = asString(frontmatter.type);
  const rawStatus = asString(frontmatter.status);

  return {
    type: rawType && documentTypeSet.has(rawType) ? rawType : "note",
    status: rawStatus && documentStatusSet.has(rawStatus) ? rawStatus : null,
    tags: asStringArray(frontmatter.tags),
    assignee: asString(frontmatter.assignee),
    start: asString(frontmatter.start),
    due: asString(frontmatter.due),
    frontmatter,
  };
}
