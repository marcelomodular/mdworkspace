import {
  and,
  asc,
  documentLinks,
  documents,
  eq,
  inArray,
  workspaces,
  workspaceMembers,
  type createDb,
} from "@workspace-md/db";
import {
  slugifyDocumentTitle,
  type DocumentRepository,
} from "../services/document-service";

type Database = ReturnType<typeof createDb>;

function uniqueStrings(values: Array<string | null | undefined>) {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value))));
}

export function createDocumentRepository(db: Database): DocumentRepository {
  return {
    async findAccessibleWorkspaceBySlug(input) {
      const [workspace] = await db
        .select({
          id: workspaces.id,
          slug: workspaces.slug,
          name: workspaces.name,
        })
        .from(workspaces)
        .innerJoin(workspaceMembers, eq(workspaceMembers.workspaceId, workspaces.id))
        .where(
          and(
            eq(workspaces.slug, input.workspaceSlug),
            eq(workspaceMembers.userId, input.userId),
          ),
        )
        .limit(1);

      return workspace ?? null;
    },

    async listByWorkspaceId(workspaceId) {
      return db
        .select({
          id: documents.id,
          title: documents.title,
          slug: documents.slug,
          excerpt: documents.excerpt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        })
        .from(documents)
        .where(eq(documents.workspaceId, workspaceId))
        .orderBy(asc(documents.title));
    },

    async listViewDocuments(workspaceId) {
      return db
        .select({
          id: documents.id,
          title: documents.title,
          slug: documents.slug,
          excerpt: documents.excerpt,
          type: documents.type,
          status: documents.status,
          tags: documents.tags,
          startAt: documents.startAt,
          dueAt: documents.dueAt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        })
        .from(documents)
        .where(eq(documents.workspaceId, workspaceId))
        .orderBy(asc(documents.title));
    },

    async listGraphNodes(workspaceId) {
      return db
        .select({
          id: documents.id,
          title: documents.title,
          slug: documents.slug,
          excerpt: documents.excerpt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        })
        .from(documents)
        .where(eq(documents.workspaceId, workspaceId))
        .orderBy(asc(documents.title));
    },

    async listGraphEdges(workspaceId) {
      const links = await db
        .select({
          id: documentLinks.id,
          sourceDocumentId: documentLinks.sourceDocumentId,
          targetDocumentId: documentLinks.targetDocumentId,
          rawTarget: documentLinks.rawTarget,
          displayText: documentLinks.displayText,
        })
        .from(documentLinks)
        .where(eq(documentLinks.workspaceId, workspaceId))
        .orderBy(
          asc(documentLinks.sourceDocumentId),
          asc(documentLinks.positionStart),
          asc(documentLinks.createdAt),
        );

      const relatedDocumentIds = uniqueStrings([
        ...links.map((link) => link.sourceDocumentId),
        ...links.map((link) => link.targetDocumentId),
      ]);
      const relatedDocuments =
        relatedDocumentIds.length > 0
          ? await db
              .select({
                id: documents.id,
                slug: documents.slug,
                title: documents.title,
              })
              .from(documents)
              .where(
                and(
                  eq(documents.workspaceId, workspaceId),
                  inArray(documents.id, relatedDocumentIds),
                ),
              )
          : [];
      const documentById = new Map(relatedDocuments.map((document) => [document.id, document]));

      return links.flatMap((link) => {
        const source = documentById.get(link.sourceDocumentId);

        if (!source) {
          return [];
        }

        const target = link.targetDocumentId ? documentById.get(link.targetDocumentId) : null;

        return [
          {
            ...link,
            sourceSlug: source.slug,
            sourceTitle: source.title,
            targetSlug: target?.slug ?? null,
            targetTitle: target?.title ?? null,
          },
        ];
      });
    },

    async findBySlug(input) {
      const [document] = await db
        .select({
          id: documents.id,
          slug: documents.slug,
        })
        .from(documents)
        .where(and(eq(documents.workspaceId, input.workspaceId), eq(documents.slug, input.slug)))
        .limit(1);

      return document ?? null;
    },

    async getByWorkspaceAndSlug(input) {
      const [document] = await db
        .select({
          id: documents.id,
          workspaceId: documents.workspaceId,
          title: documents.title,
          slug: documents.slug,
          contentMd: documents.contentMd,
          excerpt: documents.excerpt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        })
        .from(documents)
        .where(and(eq(documents.workspaceId, input.workspaceId), eq(documents.slug, input.slug)))
        .limit(1);

      return document ?? null;
    },

    async listOutgoingLinks(input) {
      const links = await db
        .select({
          id: documentLinks.id,
          rawTarget: documentLinks.rawTarget,
          displayText: documentLinks.displayText,
          positionStart: documentLinks.positionStart,
          positionEnd: documentLinks.positionEnd,
          targetDocumentId: documentLinks.targetDocumentId,
        })
        .from(documentLinks)
        .where(
          and(
            eq(documentLinks.workspaceId, input.workspaceId),
            eq(documentLinks.sourceDocumentId, input.sourceDocumentId),
          ),
        )
        .orderBy(asc(documentLinks.positionStart), asc(documentLinks.createdAt));

      const targetIds = uniqueStrings(links.map((link) => link.targetDocumentId));
      const targets =
        targetIds.length > 0
          ? await db
              .select({
                id: documents.id,
                slug: documents.slug,
                title: documents.title,
              })
              .from(documents)
              .where(
                and(eq(documents.workspaceId, input.workspaceId), inArray(documents.id, targetIds)),
              )
          : [];
      const targetById = new Map(targets.map((target) => [target.id, target]));

      return links.map((link) => {
        const target = link.targetDocumentId ? targetById.get(link.targetDocumentId) : null;

        return {
          ...link,
          targetSlug: target?.slug ?? null,
          targetTitle: target?.title ?? null,
        };
      });
    },

    async listBacklinks(input) {
      const links = await db
        .select({
          id: documentLinks.id,
          sourceDocumentId: documentLinks.sourceDocumentId,
          rawTarget: documentLinks.rawTarget,
          displayText: documentLinks.displayText,
          positionStart: documentLinks.positionStart,
          positionEnd: documentLinks.positionEnd,
        })
        .from(documentLinks)
        .where(
          and(
            eq(documentLinks.workspaceId, input.workspaceId),
            eq(documentLinks.targetDocumentId, input.targetDocumentId),
          ),
        )
        .orderBy(asc(documentLinks.createdAt));

      const sourceIds = uniqueStrings(links.map((link) => link.sourceDocumentId));
      const sources =
        sourceIds.length > 0
          ? await db
              .select({
                id: documents.id,
                slug: documents.slug,
                title: documents.title,
              })
              .from(documents)
              .where(
                and(eq(documents.workspaceId, input.workspaceId), inArray(documents.id, sourceIds)),
              )
          : [];
      const sourceById = new Map(sources.map((source) => [source.id, source]));

      return links.flatMap((link) => {
        const source = sourceById.get(link.sourceDocumentId);

        if (!source) {
          return [];
        }

        return [
          {
            ...link,
            sourceSlug: source.slug,
            sourceTitle: source.title,
          },
        ];
      });
    },

    async create(input) {
      const [document] = await db
        .insert(documents)
        .values({
          workspaceId: input.workspaceId,
          title: input.title,
          slug: input.slug,
          contentMd: input.contentMd,
          excerpt: input.excerpt,
          createdBy: input.createdBy,
          updatedBy: input.updatedBy,
        })
        .returning({
          id: documents.id,
          workspaceId: documents.workspaceId,
          title: documents.title,
          slug: documents.slug,
          contentMd: documents.contentMd,
          excerpt: documents.excerpt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        });

      if (!document) {
        throw new Error("Failed to create document.");
      }

      return document;
    },

    async updateContent(input) {
      const now = new Date();

      return db.transaction(async (tx) => {
        const [document] = await tx
          .update(documents)
          .set({
            contentMd: input.contentMd,
            excerpt: input.excerpt,
            type: input.type,
            status: input.status,
            frontmatter: input.frontmatter,
            tags: input.tags,
            startAt: input.startAt,
            dueAt: input.dueAt,
            updatedBy: input.updatedBy,
            updatedAt: now,
            lastEditedAt: now,
          })
          .where(and(eq(documents.workspaceId, input.workspaceId), eq(documents.slug, input.slug)))
          .returning({
            id: documents.id,
            workspaceId: documents.workspaceId,
            title: documents.title,
            slug: documents.slug,
            contentMd: documents.contentMd,
            excerpt: documents.excerpt,
            createdAt: documents.createdAt,
            updatedAt: documents.updatedAt,
          });

        if (!document) {
          return null;
        }

        await tx
          .delete(documentLinks)
          .where(
            and(
              eq(documentLinks.workspaceId, input.workspaceId),
              eq(documentLinks.sourceDocumentId, document.id),
            ),
          );

        const normalizedTargets = uniqueStrings(
          input.links.map((link) => slugifyDocumentTitle(link.rawTarget)),
        );
        const targets =
          normalizedTargets.length > 0
            ? await tx
                .select({
                  id: documents.id,
                  slug: documents.slug,
                })
                .from(documents)
                .where(
                  and(
                    eq(documents.workspaceId, input.workspaceId),
                    inArray(documents.slug, normalizedTargets),
                  ),
                )
            : [];
        const targetBySlug = new Map(targets.map((target) => [target.slug, target]));

        if (input.links.length > 0) {
          await tx.insert(documentLinks).values(
            input.links.map((link) => {
              const target = targetBySlug.get(slugifyDocumentTitle(link.rawTarget));

              return {
                workspaceId: input.workspaceId,
                sourceDocumentId: document.id,
                targetDocumentId: target?.id ?? null,
                rawTarget: link.rawTarget,
                displayText: link.displayText,
                positionStart: link.positionStart,
                positionEnd: link.positionEnd,
              };
            }),
          );
        }

        return document;
      });
    },

    async updateMetadata(input) {
      const now = new Date();
      const [document] = await db
        .update(documents)
        .set({
          title: input.title,
          slug: input.nextSlug,
          updatedBy: input.updatedBy,
          updatedAt: now,
          lastEditedAt: now,
        })
        .where(and(eq(documents.workspaceId, input.workspaceId), eq(documents.slug, input.slug)))
        .returning({
          id: documents.id,
          workspaceId: documents.workspaceId,
          title: documents.title,
          slug: documents.slug,
          contentMd: documents.contentMd,
          excerpt: documents.excerpt,
          createdAt: documents.createdAt,
          updatedAt: documents.updatedAt,
        });

      return document ?? null;
    },
  };
}
