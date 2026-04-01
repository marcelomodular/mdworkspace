import {
  buildDocumentProjection,
  getMarkdownBody,
  mergeFrontmatter,
  parseFrontmatter,
  replaceMarkdownBody,
} from "@workspace-md/markdown-core";
import {
  documentStatusValues,
  documentTypeValues,
  type DocumentStatus,
  type DocumentType,
} from "@workspace-md/shared";

export type DocumentMetadataFormValues = {
  type: DocumentType;
  status: DocumentStatus | "";
  tags: string;
  assignee: string;
  start: string;
  due: string;
};

export type DocumentMetadataSummaryItem = {
  label: string;
  value: string;
};

export const defaultDocumentMetadataFormValues: DocumentMetadataFormValues = {
  type: "note",
  status: "",
  tags: "",
  assignee: "",
  start: "",
  due: "",
};

export type DocumentMetadataPreset = "task" | "project" | "meeting" | "event";

export const documentMetadataPresets: Array<{
  id: DocumentMetadataPreset;
  title: string;
  description: string;
}> = [
  {
    id: "task",
    title: "Task pronta pro board",
    description: "type task + status todo",
  },
  {
    id: "project",
    title: "Project em backlog",
    description: "type project + status backlog",
  },
  {
    id: "meeting",
    title: "Meeting fora do board",
    description: "type meeting + sem status",
  },
  {
    id: "event",
    title: "Event fora do board",
    description: "type event + sem status",
  },
];

const documentTypeSet = new Set<string>(documentTypeValues);
const documentStatusSet = new Set<string>(documentStatusValues);

function coerceTextInputValue(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeStringValue(value: string): string | null {
  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

function normalizeTagsInput(tags: string): string[] {
  return Array.from(
    new Set(
      tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  );
}

export function getDocumentMetadataTagList(tags: string): string[] {
  return normalizeTagsInput(tags);
}

export function coerceDocumentMetadataFormValues(input: {
  type?: string | null;
  status?: string | null;
  tags?: string | null;
  assignee?: string | null;
  start?: string | null;
  due?: string | null;
}): DocumentMetadataFormValues {
  const type = coerceTextInputValue(input.type);
  const status = coerceTextInputValue(input.status);

  return {
    ...defaultDocumentMetadataFormValues,
    type: documentTypeSet.has(type) ? (type as DocumentType) : defaultDocumentMetadataFormValues.type,
    status:
      status && documentStatusSet.has(status)
        ? (status as DocumentStatus)
        : defaultDocumentMetadataFormValues.status,
    tags: coerceTextInputValue(input.tags),
    assignee: coerceTextInputValue(input.assignee),
    start: coerceTextInputValue(input.start),
    due: coerceTextInputValue(input.due),
  };
}

export function hasActiveDocumentMetadata(values: DocumentMetadataFormValues): boolean {
  return Boolean(
    values.type !== "note" ||
      values.status ||
      values.assignee.trim() ||
      values.start.trim() ||
      values.due.trim() ||
      getDocumentMetadataTagList(values.tags).length > 0,
  );
}

export function getDocumentMetadataSummary(
  values: DocumentMetadataFormValues,
): DocumentMetadataSummaryItem[] {
  return [
    ...(values.type !== "note" ? [{ label: "tipo", value: values.type }] : []),
    ...(values.status ? [{ label: "status", value: values.status }] : []),
    ...(values.assignee.trim() ? [{ label: "responsável", value: values.assignee.trim() }] : []),
    ...(values.start.trim() ? [{ label: "início", value: values.start.trim() }] : []),
    ...(values.due.trim() ? [{ label: "entrega", value: values.due.trim() }] : []),
    ...getDocumentMetadataTagList(values.tags).map((tag) => ({ label: "tag", value: tag })),
  ];
}

export function applyDocumentMetadataPreset(
  values: DocumentMetadataFormValues,
  preset: DocumentMetadataPreset,
): DocumentMetadataFormValues {
  switch (preset) {
    case "task":
      return {
        ...values,
        type: "task",
        status: values.status || "todo",
      };
    case "project":
      return {
        ...values,
        type: "project",
        status: values.status || "backlog",
      };
    case "meeting":
      return {
        ...values,
        type: "meeting",
        status: "",
      };
    case "event":
      return {
        ...values,
        type: "event",
        status: "",
      };
  }

  const exhaustivePreset: never = preset;
  return exhaustivePreset;
}

export function getDocumentBodyMarkdown(source: string): string {
  return getMarkdownBody(source);
}

export function applyDocumentBodyMarkdown(source: string, body: string): string {
  return replaceMarkdownBody(source, body);
}

export function buildDocumentCreationMarkdown(
  title: string,
  values: DocumentMetadataFormValues,
): string {
  return applyDocumentMetadataFormValues(`# ${title.trim()}\n\n`, values);
}

export function getDocumentMetadataFormValues(source: string): DocumentMetadataFormValues {
  const { frontmatter } = parseFrontmatter(source);
  const projection = buildDocumentProjection(frontmatter);
  const type = documentTypeSet.has(projection.type)
    ? (projection.type as DocumentType)
    : defaultDocumentMetadataFormValues.type;
  const status =
    projection.status && documentStatusSet.has(projection.status)
      ? (projection.status as DocumentStatus)
      : defaultDocumentMetadataFormValues.status;

  return {
    ...defaultDocumentMetadataFormValues,
    type,
    status,
    tags: projection.tags.join(", "),
    assignee: projection.assignee ?? defaultDocumentMetadataFormValues.assignee,
    start: projection.start ?? defaultDocumentMetadataFormValues.start,
    due: projection.due ?? defaultDocumentMetadataFormValues.due,
  };
}

export function applyDocumentMetadataFormValues(
  source: string,
  values: DocumentMetadataFormValues,
): string {
  return mergeFrontmatter(source, {
    type: values.type === "note" ? null : values.type,
    status: normalizeStringValue(values.status),
    tags: normalizeTagsInput(values.tags),
    assignee: normalizeStringValue(values.assignee),
    start: normalizeStringValue(values.start),
    due: normalizeStringValue(values.due),
  });
}
