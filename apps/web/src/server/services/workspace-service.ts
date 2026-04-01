import { AuthenticationError, ValidationError } from "../lib/app-error";
import type {
  WorkspaceRepository,
  WorkspaceSummary,
} from "../repositories/workspace-repository";

export type CreateWorkspaceInput = {
  name: string;
  description?: string | null;
  userId: string;
};

export function slugifyWorkspaceName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "workspace";
}

async function generateUniqueWorkspaceSlug(
  repository: WorkspaceRepository,
  baseSlug: string,
): Promise<string> {
  let attempt = 1;

  while (true) {
    const candidate = attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;
    const existing = await repository.findBySlug(candidate);

    if (!existing) {
      return candidate;
    }

    attempt += 1;
  }
}

export async function createWorkspace(
  repository: WorkspaceRepository,
  input: CreateWorkspaceInput,
): Promise<WorkspaceSummary> {
  const name = input.name.trim();

  if (!name) {
    throw new ValidationError(
      "Workspace name is required.",
      "Informe um nome de workspace entre 1 e 120 caracteres.",
    );
  }

  if (!input.userId.trim()) {
    throw new AuthenticationError();
  }

  const slug = await generateUniqueWorkspaceSlug(
    repository,
    slugifyWorkspaceName(name),
  );

  const workspace = await repository.create({
    name,
    slug,
    description: input.description?.trim() || null,
    createdBy: input.userId,
  });

  await repository.addMember({
    workspaceId: workspace.id,
    userId: input.userId,
    role: "owner",
  });

  return {
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    description: workspace.description,
    role: "owner",
    createdAt: workspace.createdAt,
    updatedAt: workspace.updatedAt,
  };
}

export async function listUserWorkspaces(
  repository: WorkspaceRepository,
  userId: string,
): Promise<WorkspaceSummary[]> {
  if (!userId.trim()) {
    return [];
  }

  return repository.listByUserId(userId);
}
