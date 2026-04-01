import { sql } from "drizzle-orm";
import {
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
import { documents } from "./documents";
import { workspaces } from "./workspaces";

export const presenceStateEnum = pgEnum("presence_state", [
  "online",
  "viewing",
  "editing",
  "idle",
]);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    bodyMd: text("body_md").notNull(),
    anchor: jsonb("anchor"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolvedBy: text("resolved_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdx: index("comments_workspace_idx").on(table.workspaceId),
    documentIdx: index("comments_document_idx").on(table.documentId),
    documentResolvedIdx: index("comments_document_resolved_idx").on(
      table.documentId,
      table.resolvedAt,
    ),
    authorIdx: index("comments_author_idx").on(table.authorId),
  }),
);

export const presence = pgTable(
  "presence",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "cascade",
    }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    state: presenceStateEnum("state").notNull().default("online"),
    cursor: jsonb("cursor"),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceUserUnique: uniqueIndex("presence_workspace_user_unique").on(
      table.workspaceId,
      table.userId,
    ),
    workspaceDocumentIdx: index("presence_workspace_document_idx").on(
      table.workspaceId,
      table.documentId,
    ),
    lastSeenIdx: index("presence_last_seen_idx").on(table.lastSeenAt),
  }),
);

export const activityEvents = pgTable(
  "activity_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    actorId: text("actor_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceIdx: index("activity_events_workspace_idx").on(table.workspaceId),
    actorIdx: index("activity_events_actor_idx").on(table.actorId),
    entityIdx: index("activity_events_entity_idx").on(table.entityType, table.entityId),
    workspaceCreatedIdx: index("activity_events_workspace_created_idx").on(
      table.workspaceId,
      table.createdAt,
    ),
  }),
);

export const attachments = pgTable(
  "attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    documentId: uuid("document_id").references(() => documents.id, {
      onDelete: "set null",
    }),
    uploadedBy: text("uploaded_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    storageProvider: text("storage_provider").notNull().default("s3"),
    storageKey: text("storage_key").notNull(),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type"),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    storageKeyUnique: uniqueIndex("attachments_storage_key_unique").on(table.storageKey),
    workspaceIdx: index("attachments_workspace_idx").on(table.workspaceId),
    documentIdx: index("attachments_document_idx").on(table.documentId),
    uploadedByIdx: index("attachments_uploaded_by_idx").on(table.uploadedBy),
  }),
);
