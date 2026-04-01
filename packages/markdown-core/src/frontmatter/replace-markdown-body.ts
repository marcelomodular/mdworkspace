import matter from "gray-matter";
import type { FrontmatterRecord } from "../types";

function normalizeEditableBody(content: string): string {
  return content.replace(/^\r?\n/, "");
}

export function getMarkdownBody(source: string): string {
  const parsed = matter(source);
  return parsed.matter ? normalizeEditableBody(parsed.content) : parsed.content;
}

export function replaceMarkdownBody(source: string, content: string): string {
  const parsed = matter(source);
  const frontmatter = (parsed.data ?? {}) as FrontmatterRecord;

  if (!parsed.matter) {
    return content;
  }

  return matter.stringify(content, frontmatter);
}
