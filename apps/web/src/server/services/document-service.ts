import { buildDocumentProjection, parseDocument, type ExtractedWikiLink } from "@workspace-md/markdown-core";
import { documentStatusValues, type DocumentStatus, type DocumentType } from "@workspace-md/shared";
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../lib/app-error";

export type AccessibleWorkspace = {
  id: string;
  slug: string;
  name: string;
};

export type DocumentSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  createdAt: Date;
  updatedAt: Date;
};

export type DocumentBaseRecord = DocumentSummary & {
  workspaceId: string;
  contentMd: string;
};

export type DocumentViewRecord = DocumentSummary & {
  type: DocumentType;
  status: DocumentStatus | null;
  tags: string[];
  startAt: Date | null;
  dueAt: Date | null;
};

export type WorkspaceBoardItem = DocumentViewRecord & {
  isOverdue: boolean;
};

export type WorkspaceBoardColumn = {
  status: DocumentStatus;
  label: string;
  items: WorkspaceBoardItem[];
};

export type WorkspaceBoardRecord = {
  columns: WorkspaceBoardColumn[];
  unassigned: WorkspaceBoardItem[];
  stats: {
    totalDocuments: number;
    withStatus: number;
    withoutStatus: number;
    overdueDocuments: number;
    scheduledDocuments: number;
  };
};

export type WorkspaceCalendarItem = Pick<
  DocumentViewRecord,
  "id" | "title" | "slug" | "excerpt" | "type" | "status" | "tags"
> & {
  kind: "start" | "due";
  date: Date;
  isOverdue: boolean;
};

export type WorkspaceCalendarGroup = {
  dateKey: string;
  dateLabel: string;
  items: WorkspaceCalendarItem[];
};

export type WorkspaceCalendarRecord = {
  groups: WorkspaceCalendarGroup[];
  stats: {
    scheduledDocuments: number;
    totalEvents: number;
    startEvents: number;
    dueEvents: number;
    overdueEvents: number;
  };
};

export type DocumentOutgoingLink = {
  id: string;
  rawTarget: string;
  displayText: string | null;
  positionStart: number | null;
  positionEnd: number | null;
  targetDocumentId: string | null;
  targetSlug: string | null;
  targetTitle: string | null;
};

export type DocumentBacklink = {
  id: string;
  sourceDocumentId: string;
  sourceSlug: string;
  sourceTitle: string;
  rawTarget: string;
  displayText: string | null;
  positionStart: number | null;
  positionEnd: number | null;
};

export type DocumentRecord = DocumentBaseRecord & {
  outgoingLinks: DocumentOutgoingLink[];
  backlinks: DocumentBacklink[];
};

export type WorkspaceGraphEdge = {
  id: string;
  sourceDocumentId: string;
  sourceSlug: string;
  sourceTitle: string;
  targetDocumentId: string | null;
  targetSlug: string | null;
  targetTitle: string | null;
  rawTarget: string;
  displayText: string | null;
};

export type WorkspaceGraphNode = DocumentSummary & {
  outgoingCount: number;
  incomingCount: number;
  unresolvedOutgoingCount: number;
  isIsolated: boolean;
};

export type WorkspaceGraphRecord = {
  nodes: WorkspaceGraphNode[];
  edges: WorkspaceGraphEdge[];
  stats: {
    totalDocuments: number;
    totalConnections: number;
    resolvedConnections: number;
    unresolvedConnections: number;
    isolatedDocuments: number;
  };
};

export type CreateDocumentRecord = DocumentBaseRecord;

export type DocumentRepository = {
  findAccessibleWorkspaceBySlug(input: {
    workspaceSlug: string;
    userId: string;
  }): Promise<AccessibleWorkspace | null>;
  listByWorkspaceId(workspaceId: string): Promise<DocumentSummary[]>;
  listViewDocuments(workspaceId: string): Promise<DocumentViewRecord[]>;
  listGraphNodes(workspaceId: string): Promise<DocumentSummary[]>;
  listGraphEdges(workspaceId: string): Promise<WorkspaceGraphEdge[]>;
  findBySlug(input: {
    workspaceId: string;
    slug: string;
  }): Promise<{ id: string; slug: string } | null>;
  getByWorkspaceAndSlug(input: {
    workspaceId: string;
    slug: string;
  }): Promise<DocumentBaseRecord | null>;
  listOutgoingLinks(input: {
    workspaceId: string;
    sourceDocumentId: string;
  }): Promise<DocumentOutgoingLink[]>;
  listBacklinks(input: {
    workspaceId: string;
    targetDocumentId: string;
  }): Promise<DocumentBacklink[]>;
  create(input: {
    workspaceId: string;
    title: string;
    slug: string;
    contentMd: string;
    excerpt: string;
    createdBy: string;
    updatedBy: string;
  }): Promise<CreateDocumentRecord>;
  updateContent(input: {
    workspaceId: string;
    slug: string;
    contentMd: string;
    excerpt: string;
    type: DocumentType;
    status: DocumentStatus | null;
    frontmatter: Record<string, unknown>;
    tags: string[];
    startAt: Date | null;
    dueAt: Date | null;
    links: ExtractedWikiLink[];
    updatedBy: string;
  }): Promise<DocumentBaseRecord | null>;
  updateMetadata(input: {
    workspaceId: string;
    slug: string;
    title: string;
    nextSlug: string;
    updatedBy: string;
  }): Promise<DocumentBaseRecord | null>;
};

export type CreateDocumentInput = {
  workspaceSlug: string;
  title: string;
  contentMd?: string;
  userId: string;
};

export type WorkspaceDocumentLookup = {
  workspaceSlug: string;
  userId: string;
};

export type WorkspaceDocumentBySlugLookup = WorkspaceDocumentLookup & {
  docSlug: string;
};

export type UpdateWorkspaceDocumentContentInput = WorkspaceDocumentBySlugLookup & {
  contentMd: string;
};

export type UpdateWorkspaceDocumentMetadataInput = WorkspaceDocumentBySlugLookup & {
  title: string;
  slug: string;
};

export function slugifyDocumentTitle(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "note";
}

export function buildDocumentExcerpt(contentMd: string): string {
  const withoutFrontmatter = contentMd.replace(/^---\s*\n[\s\S]*?\n---\s*/u, "");

  const excerpt = withoutFrontmatter
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/^>+\s*/gm, "")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return excerpt.slice(0, 180);
}

const boardStatusLabels: Record<DocumentStatus, string> = {
  backlog: "Backlog",
  todo: "To do",
  doing: "Doing",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};

function isCompletedStatus(status: string | null): boolean {
  return status === "done" || status === "cancelled";
}

function parseFrontmatterDate(value: string | null): Date | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T12:00:00.000Z`);
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeFrontmatterValue(value: unknown): unknown {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    const iso = value.toISOString();
    return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => normalizeFrontmatterValue(entry));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
        key,
        normalizeFrontmatterValue(entry),
      ]),
    );
  }

  return value;
}

function normalizeFrontmatterForPersistence(
  frontmatter: Record<string, unknown>,
): Record<string, unknown> {
  return normalizeFrontmatterValue(frontmatter) as Record<string, unknown>;
}

function isOverdueDocument(input: { dueAt: Date | null; status: string | null; now?: Date }): boolean {
  const now = input.now ?? new Date();
  return Boolean(
    input.dueAt && input.dueAt.getTime() < now.getTime() && !isCompletedStatus(input.status),
  );
}

function compareNullableDateAsc(left: Date | null, right: Date | null): number {
  if (left && right) {
    return left.getTime() - right.getTime();
  }

  if (left) {
    return -1;
  }

  if (right) {
    return 1;
  }

  return 0;
}

function sortViewDocuments(left: DocumentViewRecord, right: DocumentViewRecord): number {
  return (
    compareNullableDateAsc(left.dueAt, right.dueAt) ||
    compareNullableDateAsc(left.startAt, right.startAt) ||
    right.updatedAt.getTime() - left.updatedAt.getTime() ||
    left.title.localeCompare(right.title, "pt-BR")
  );
}

async function resolveAccessibleWorkspace(
  repository: DocumentRepository,
  input: WorkspaceDocumentLookup,
): Promise<AccessibleWorkspace | null> {
  if (!input.userId.trim() || !input.workspaceSlug.trim()) {
    return null;
  }

  return repository.findAccessibleWorkspaceBySlug({
    workspaceSlug: input.workspaceSlug,
    userId: input.userId,
  });
}

async function generateUniqueDocumentSlug(
  repository: DocumentRepository,
  workspaceId: string,
  baseSlug: string,
): Promise<string> {
  let attempt = 1;

  while (true) {
    const candidate = attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;
    const existing = await repository.findBySlug({
      workspaceId,
      slug: candidate,
    });

    if (!existing) {
      return candidate;
    }

    attempt += 1;
  }
}

export async function createDocument(
  repository: DocumentRepository,
  input: CreateDocumentInput,
): Promise<CreateDocumentRecord> {
  const title = input.title.trim();

  if (!title) {
    throw new ValidationError(
      "Document title is required.",
      "Informe um título entre 1 e 160 caracteres.",
    );
  }

  if (!input.userId.trim()) {
    throw new AuthenticationError();
  }

  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    throw new AuthorizationError(
      "Workspace not found or access denied.",
      "Você não tem acesso a essa workspace.",
    );
  }

  const slug = await generateUniqueDocumentSlug(
    repository,
    workspace.id,
    slugifyDocumentTitle(title),
  );
  const contentMd = input.contentMd ?? `# ${title}\n\n`;
  const excerpt = buildDocumentExcerpt(contentMd);
  const createdDocument = await repository.create({
    workspaceId: workspace.id,
    title,
    slug,
    contentMd,
    excerpt,
    createdBy: input.userId,
    updatedBy: input.userId,
  });
  const parsed = parseDocument(contentMd);
  const projection = buildDocumentProjection(parsed.frontmatter);
  const indexedDocument = await repository.updateContent({
    workspaceId: workspace.id,
    slug,
    contentMd,
    excerpt,
    type: projection.type as DocumentType,
    status: projection.status as DocumentStatus | null,
    frontmatter: normalizeFrontmatterForPersistence(projection.frontmatter),
    tags: projection.tags,
    startAt: parseFrontmatterDate(projection.start),
    dueAt: parseFrontmatterDate(projection.due),
    links: parsed.links,
    updatedBy: input.userId,
  });

  return indexedDocument ?? createdDocument;
}

export async function listWorkspaceDocuments(
  repository: DocumentRepository,
  input: WorkspaceDocumentLookup,
): Promise<DocumentViewRecord[]> {
  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    return [];
  }

  return repository.listViewDocuments(workspace.id);
}

export async function getWorkspaceBoard(
  repository: DocumentRepository,
  input: WorkspaceDocumentLookup,
): Promise<WorkspaceBoardRecord | null> {
  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    return null;
  }

  const documents = (await repository.listViewDocuments(workspace.id)).sort(sortViewDocuments);
  const boardItems = documents.map<WorkspaceBoardItem>((document) => ({
    ...document,
    isOverdue: isOverdueDocument({ dueAt: document.dueAt, status: document.status }),
  }));
  const columns = documentStatusValues.map<WorkspaceBoardColumn>((status) => ({
    status,
    label: boardStatusLabels[status],
    items: boardItems.filter((document) => document.status === status),
  }));
  const unassigned = boardItems.filter((document) => !document.status);

  return {
    columns,
    unassigned,
    stats: {
      totalDocuments: boardItems.length,
      withStatus: boardItems.filter((document) => Boolean(document.status)).length,
      withoutStatus: unassigned.length,
      overdueDocuments: boardItems.filter((document) => document.isOverdue).length,
      scheduledDocuments: boardItems.filter((document) => Boolean(document.startAt || document.dueAt))
        .length,
    },
  };
}

export async function getWorkspaceCalendar(
  repository: DocumentRepository,
  input: WorkspaceDocumentLookup,
): Promise<WorkspaceCalendarRecord | null> {
  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    return null;
  }

  const documents = await repository.listViewDocuments(workspace.id);
  const items = documents
    .flatMap<WorkspaceCalendarItem>((document) => {
      const baseItem = {
        id: document.id,
        title: document.title,
        slug: document.slug,
        excerpt: document.excerpt,
        type: document.type,
        status: document.status,
        tags: document.tags,
      };
      const entries: WorkspaceCalendarItem[] = [];

      if (document.startAt) {
        entries.push({
          ...baseItem,
          kind: "start",
          date: document.startAt,
          isOverdue: false,
        });
      }

      if (document.dueAt) {
        entries.push({
          ...baseItem,
          kind: "due",
          date: document.dueAt,
          isOverdue: isOverdueDocument({ dueAt: document.dueAt, status: document.status }),
        });
      }

      return entries;
    })
    .sort(
      (left, right) =>
        left.date.getTime() - right.date.getTime() ||
        left.title.localeCompare(right.title, "pt-BR") ||
        left.kind.localeCompare(right.kind),
    );

  const groups = items.reduce<WorkspaceCalendarGroup[]>((accumulator, item) => {
    const dateKey = item.date.toISOString().slice(0, 10);
    const existingGroup = accumulator[accumulator.length - 1];

    if (existingGroup?.dateKey === dateKey) {
      existingGroup.items.push(item);
      return accumulator;
    }

    accumulator.push({
      dateKey,
      dateLabel: dateKey,
      items: [item],
    });
    return accumulator;
  }, []);

  return {
    groups,
    stats: {
      scheduledDocuments: documents.filter((document) => Boolean(document.startAt || document.dueAt))
        .length,
      totalEvents: items.length,
      startEvents: items.filter((item) => item.kind === "start").length,
      dueEvents: items.filter((item) => item.kind === "due").length,
      overdueEvents: items.filter((item) => item.kind === "due" && item.isOverdue).length,
    },
  };
}

export async function getWorkspaceGraph(
  repository: DocumentRepository,
  input: WorkspaceDocumentLookup,
): Promise<WorkspaceGraphRecord | null> {
  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    return null;
  }

  const [documents, edges] = await Promise.all([
    repository.listGraphNodes(workspace.id),
    repository.listGraphEdges(workspace.id),
  ]);

  const countsByDocumentId = new Map(
    documents.map((document) => [
      document.id,
      {
        outgoingCount: 0,
        incomingCount: 0,
        unresolvedOutgoingCount: 0,
      },
    ]),
  );

  for (const edge of edges) {
    const sourceCounts = countsByDocumentId.get(edge.sourceDocumentId);

    if (sourceCounts) {
      sourceCounts.outgoingCount += 1;

      if (!edge.targetDocumentId) {
        sourceCounts.unresolvedOutgoingCount += 1;
      }
    }

    if (edge.targetDocumentId) {
      const targetCounts = countsByDocumentId.get(edge.targetDocumentId);

      if (targetCounts) {
        targetCounts.incomingCount += 1;
      }
    }
  }

  const nodes = documents.map((document) => {
    const counts = countsByDocumentId.get(document.id) ?? {
      outgoingCount: 0,
      incomingCount: 0,
      unresolvedOutgoingCount: 0,
    };

    return {
      ...document,
      ...counts,
      isIsolated: counts.outgoingCount === 0 && counts.incomingCount === 0,
    };
  });

  return {
    nodes,
    edges,
    stats: {
      totalDocuments: nodes.length,
      totalConnections: edges.length,
      resolvedConnections: edges.filter((edge) => Boolean(edge.targetDocumentId)).length,
      unresolvedConnections: edges.filter((edge) => !edge.targetDocumentId).length,
      isolatedDocuments: nodes.filter((node) => node.isIsolated).length,
    },
  };
}

export async function getWorkspaceDocument(
  repository: DocumentRepository,
  input: WorkspaceDocumentBySlugLookup,
): Promise<DocumentRecord | null> {
  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace || !input.docSlug.trim()) {
    return null;
  }

  const document = await repository.getByWorkspaceAndSlug({
    workspaceId: workspace.id,
    slug: input.docSlug,
  });

  if (!document) {
    return null;
  }

  const [outgoingLinks, backlinks] = await Promise.all([
    repository.listOutgoingLinks({
      workspaceId: workspace.id,
      sourceDocumentId: document.id,
    }),
    repository.listBacklinks({
      workspaceId: workspace.id,
      targetDocumentId: document.id,
    }),
  ]);

  return {
    ...document,
    outgoingLinks,
    backlinks,
  };
}

export async function updateWorkspaceDocumentContent(
  repository: DocumentRepository,
  input: UpdateWorkspaceDocumentContentInput,
): Promise<DocumentBaseRecord> {
  if (!input.userId.trim()) {
    throw new AuthenticationError();
  }

  if (!input.docSlug.trim()) {
    throw new ValidationError("Document slug is required.", "Note inválida.");
  }

  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    throw new AuthorizationError(
      "Workspace not found or access denied.",
      "Você não tem acesso a essa workspace.",
    );
  }

  const parsed = parseDocument(input.contentMd);
  const projection = buildDocumentProjection(parsed.frontmatter);
  const document = await repository.updateContent({
    workspaceId: workspace.id,
    slug: input.docSlug,
    contentMd: input.contentMd,
    excerpt: buildDocumentExcerpt(input.contentMd),
    type: projection.type as DocumentType,
    status: projection.status as DocumentStatus | null,
    frontmatter: normalizeFrontmatterForPersistence(projection.frontmatter),
    tags: projection.tags,
    startAt: parseFrontmatterDate(projection.start),
    dueAt: parseFrontmatterDate(projection.due),
    links: parsed.links,
    updatedBy: input.userId,
  });

  if (!document) {
    throw new NotFoundError("Document not found.", "A note solicitada não foi encontrada.");
  }

  return document;
}

export async function updateWorkspaceDocumentMetadata(
  repository: DocumentRepository,
  input: UpdateWorkspaceDocumentMetadataInput,
): Promise<DocumentBaseRecord> {
  const title = input.title.trim();
  const nextSlug = slugifyDocumentTitle(input.slug);

  if (!input.userId.trim()) {
    throw new AuthenticationError();
  }

  if (!input.docSlug.trim()) {
    throw new ValidationError("Document slug is required.", "Note inválida.");
  }

  if (!title) {
    throw new ValidationError(
      "Document title is required.",
      "Informe um título entre 1 e 160 caracteres.",
    );
  }

  const workspace = await resolveAccessibleWorkspace(repository, input);

  if (!workspace) {
    throw new AuthorizationError(
      "Workspace not found or access denied.",
      "Você não tem acesso a essa workspace.",
    );
  }

  const currentDocument = await repository.findBySlug({
    workspaceId: workspace.id,
    slug: input.docSlug,
  });

  if (!currentDocument) {
    throw new NotFoundError("Document not found.", "A note solicitada não foi encontrada.");
  }

  const existingWithNextSlug = await repository.findBySlug({
    workspaceId: workspace.id,
    slug: nextSlug,
  });

  if (existingWithNextSlug && existingWithNextSlug.id !== currentDocument.id) {
    throw new ConflictError("Document slug already exists.", "Já existe uma note com esse slug.");
  }

  const document = await repository.updateMetadata({
    workspaceId: workspace.id,
    slug: input.docSlug,
    title,
    nextSlug,
    updatedBy: input.userId,
  });

  if (!document) {
    throw new NotFoundError("Document not found.", "A note solicitada não foi encontrada.");
  }

  return document;
}
