import matter from "gray-matter";
import type { FrontmatterRecord } from "../types";

export function parseFrontmatter(source: string): {
  frontmatter: FrontmatterRecord;
  content: string;
} {
  const parsed = matter(source);

  return {
    frontmatter: (parsed.data ?? {}) as FrontmatterRecord,
    content: parsed.content.trim(),
  };
}
