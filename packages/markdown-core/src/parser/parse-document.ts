import { parseFrontmatter } from "../frontmatter/parse-frontmatter";
import { extractWikilinks } from "../wikilinks/extract-wikilinks";
import type { ParsedDocument } from "../types";

export function parseDocument(source: string): ParsedDocument {
  const { frontmatter, content } = parseFrontmatter(source);

  return {
    frontmatter,
    content,
    links: extractWikilinks(content),
  };
}
