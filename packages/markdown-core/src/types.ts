export type FrontmatterRecord = Record<string, unknown>;

export type ExtractedWikiLink = {
  raw: string;
  rawTarget: string;
  displayText: string | null;
  positionStart: number;
  positionEnd: number;
};

export type ParsedDocument = {
  frontmatter: FrontmatterRecord;
  content: string;
  links: ExtractedWikiLink[];
};

export type DocumentProjection = {
  type: string;
  status: string | null;
  tags: string[];
  assignee: string | null;
  start: string | null;
  due: string | null;
  frontmatter: FrontmatterRecord;
};
