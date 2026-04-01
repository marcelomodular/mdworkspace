import matter from "gray-matter";
import type { FrontmatterRecord } from "../types";

function shouldRemoveFrontmatterValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

export function mergeFrontmatter(source: string, updates: FrontmatterRecord): string {
  const parsed = matter(source);
  const nextFrontmatter: FrontmatterRecord = { ...((parsed.data ?? {}) as FrontmatterRecord) };

  for (const [key, value] of Object.entries(updates)) {
    if (shouldRemoveFrontmatterValue(value)) {
      delete nextFrontmatter[key];
      continue;
    }

    nextFrontmatter[key] = value;
  }

  return matter.stringify(parsed.content, nextFrontmatter);
}
