import {
  asc,
  eq,
  workspaces,
  workspaceMembers,
  type createDb,
} from "@workspace-md/db";

export type WorkspaceRole = "owner" | "admin" | "member";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  role: WorkspaceRole;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateWorkspaceParams = {
  name: string;
  slug: string;
  description?: string | null;
  createdBy: string;
};

export type CreateWorkspaceRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
};

export type WorkspaceRepository = {
  listByUserId(userId: string): Promise<WorkspaceSummary[]>;
  findBySlug(slug: string): Promise<{ id: string; slug: string } | null>;
  create(input: CreateWorkspaceParams): Promise<CreateWorkspaceRecord>;
  addMember(input: {
    workspaceId: string;
    userId: string;
    role: WorkspaceRole;
  }): Promise<void>;
};

type Database = ReturnType<typeof createDb>;

export function createWorkspaceRepository(db: Database): WorkspaceRepository {
  return {
    async listByUserId(userId) {
      const rows = await db
        .select({
          id: workspaces.id,
          name: workspaces.name,
          slug: workspaces.slug,
          description: workspaces.description,
          role: workspaceMembers.role,
          createdAt: workspaces.createdAt,
          updatedAt: workspaces.updatedAt,
        })
        .from(workspaceMembers)
        .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
        .where(eq(workspaceMembers.userId, userId))
        .orderBy(asc(workspaces.name));

      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        role: row.role,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }));
    },

    async findBySlug(slug) {
      const [workspace] = await db
        .select({
          id: workspaces.id,
          slug: workspaces.slug,
        })
        .from(workspaces)
        .where(eq(workspaces.slug, slug))
        .limit(1);

      return workspace ?? null;
    },

    async create(input) {
      const [workspace] = await db
        .insert(workspaces)
        .values({
          name: input.name,
          slug: input.slug,
          description: input.description ?? null,
          createdBy: input.createdBy,
        })
        .returning({
          id: workspaces.id,
          name: workspaces.name,
          slug: workspaces.slug,
          description: workspaces.description,
          createdBy: workspaces.createdBy,
          createdAt: workspaces.createdAt,
          updatedAt: workspaces.updatedAt,
        });

      if (!workspace) {
        throw new Error("Failed to create workspace.");
      }

      return workspace;
    },

    async addMember(input) {
      await db.insert(workspaceMembers).values({
        workspaceId: input.workspaceId,
        userId: input.userId,
        role: input.role,
      });
    },
  };
}
