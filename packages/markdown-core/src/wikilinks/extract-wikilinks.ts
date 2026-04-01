import type { ExtractedWikiLink } from "../types";

const WIKILINK_REGEX = /\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]/g;

export function extractWikilinks(content: string): ExtractedWikiLink[] {
  const links: ExtractedWikiLink[] = [];

  for (const match of content.matchAll(WIKILINK_REGEX)) {
    const raw = match[0];
    const rawTarget = (match[1] ?? "").trim();
    const displayText = match[2]?.trim() || null;
    const positionStart = match.index ?? 0;
    const positionEnd = positionStart + raw.length;

    links.push({
      raw,
      rawTarget,
      displayText,
      positionStart,
      positionEnd,
    });
  }

  return links;
}
