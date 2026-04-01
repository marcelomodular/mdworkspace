import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { workspaces } from "./workspaces";

export const documentTypeEnum = pgEnum("document_type", [
  "note",
  "task",
  "project",
  "meeting",
  "event",
  "reference",
  "person",
]);

export const documentStatusEnum = pgEnum("document_status", [
  "backlog",
  "todo",
  "doing",
  "blocked",
  "done",
  "cancelled",
]);

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    contentMd: text("content_md").notNull().default(""),
    excerpt: text("excerpt").notNull().default(""),
    icon: text("icon"),
    coverImageUrl: text("cover_image_url"),
    type: documentTypeEnum("type").notNull().default("note"),
    status: documentStatusEnum("status"),
    frontmatter: jsonb("frontmatter").notNull().default(sql`'{}'::jsonb`),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    assigneeId: text("assignee_id").references(() => users.id, { onDelete: "set null" }),
    startAt: timestamp("start_at", { withTimezone: true }),
    dueAt: timestamp("due_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    updatedBy: text("updated_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    lastEditedAt: timestamp("last_edited_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    parentFk: foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "documents_parent_id_fk",
    }).onDelete("set null"),
    workspaceSlugUnique: uniqueIndex("documents_workspace_slug_unique").on(
      table.workspaceId,
      table.slug,
    ),
    workspaceIdx: index("documents_workspace_idx").on(table.workspaceId),
    parentIdx: index("documents_parent_idx").on(table.parentId),
    workspaceParentSortIdx: index("documents_workspace_parent_sort_idx").on(
      table.workspaceId,
      table.parentId,
      table.sortOrder,
    ),
    workspaceTypeIdx: index("documents_workspace_type_idx").on(
      table.workspaceId,
      table.type,
    ),
    workspaceStatusIdx: index("documents_workspace_status_idx").on(
      table.workspaceId,
      table.status,
    ),
    workspaceDueIdx: index("documents_workspace_due_idx").on(
      table.workspaceId,
      table.dueAt,
    ),
    workspaceStartIdx: index("documents_workspace_start_idx").on(
      table.workspaceId,
      table.startAt,
    ),
    workspaceUpdatedIdx: index("documents_workspace_updated_idx").on(
      table.workspaceId,
      table.updatedAt,
    ),
    assigneeIdx: index("documents_assignee_idx").on(table.assigneeId),
  }),
);

export const documentLinks = pgTable(
  "document_links",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    sourceDocumentId: uuid("source_document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    targetDocumentId: uuid("target_document_id").references(() => documents.id, {
      onDelete: "set null",
    }),
    rawTarget: text("raw_target").notNull(),
    displayText: text("display_text"),
    positionStart: integer("position_start"),
    positionEnd: integer("position_end"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdx: index("document_links_workspace_idx").on(table.workspaceId),
    sourceIdx: index("document_links_source_idx").on(table.sourceDocumentId),
    targetIdx: index("document_links_target_idx").on(table.targetDocumentId),
    rawTargetIdx: index("document_links_raw_target_idx").on(
      table.workspaceId,
      table.rawTarget,
    ),
  }),
);

export const documentRevisions = pgTable(
  "document_revisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    snapshotTitle: text("snapshot_title").notNull(),
    snapshotContentMd: text("snapshot_content_md").notNull(),
    snapshotFrontmatter: jsonb("snapshot_frontmatter")
      .notNull()
      .default(sql`'{}'::jsonb`),
    editedBy: text("edited_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    documentVersionUnique: uniqueIndex("document_revisions_document_version_unique").on(
      table.documentId,
      table.version,
    ),
    documentIdx: index("document_revisions_document_idx").on(table.documentId),
    documentCreatedIdx: index("document_revisions_document_created_idx").on(
      table.documentId,
      table.createdAt,
    ),
  }),
);
