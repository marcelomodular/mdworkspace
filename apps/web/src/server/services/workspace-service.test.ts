import { describe, expect, it, vi } from "vitest";
import { AuthenticationError, ValidationError } from "../lib/app-error";
import {
  createWorkspace,
  listUserWorkspaces,
  slugifyWorkspaceName,
} from "./workspace-service";
import type {
  CreateWorkspaceRecord,
  WorkspaceRepository,
  WorkspaceSummary,
} from "../repositories/workspace-repository";

function createRepositoryStub(overrides?: Partial<WorkspaceRepository>): WorkspaceRepository {
  return {
    listByUserId: vi.fn(async () => []),
    findBySlug: vi.fn(async () => null),
    create: vi.fn(async (input) => ({
      id: "ws_1",
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      createdBy: input.createdBy,
      createdAt: new Date("2026-03-08T00:00:00.000Z"),
      updatedAt: new Date("2026-03-08T00:00:00.000Z"),
    } satisfies CreateWorkspaceRecord)),
    addMember: vi.fn(async () => undefined),
    ...overrides,
  };
}

describe("slugifyWorkspaceName", () => {
  it("normaliza acentos, espaços e símbolos para slug estável", () => {
    expect(slugifyWorkspaceName(" Time de Produto & Conteúdo ")).toBe(
      "time-de-produto-conteudo",
    );
  });

  it("faz fallback para workspace quando o nome não gera slug válido", () => {
    expect(slugifyWorkspaceName("!!!")).toBe("workspace");
  });
});

describe("createWorkspace", () => {
  it("cria workspace com slug base quando ele está livre e adiciona owner", async () => {
    const repository = createRepositoryStub();

    const workspace = await createWorkspace(repository, {
      name: "Produto Core",
      description: "Workspace principal",
      userId: "user_1",
    });

    expect(repository.findBySlug).toHaveBeenCalledWith("produto-core");
    expect(repository.create).toHaveBeenCalledWith({
      name: "Produto Core",
      slug: "produto-core",
      description: "Workspace principal",
      createdBy: "user_1",
    });
    expect(repository.addMember).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      userId: "user_1",
      role: "owner",
    });
    expect(workspace.slug).toBe("produto-core");
    expect(workspace.role).toBe("owner");
  });

  it("incrementa o slug quando já existe colisão", async () => {
    const repository = createRepositoryStub({
      findBySlug: vi
        .fn()
        .mockResolvedValueOnce({ id: "ws_existing", slug: "produto-core" })
        .mockResolvedValueOnce({ id: "ws_existing_2", slug: "produto-core-2" })
        .mockResolvedValueOnce(null),
    });

    const workspace = await createWorkspace(repository, {
      name: "Produto Core",
      userId: "user_1",
    });

    expect(repository.findBySlug).toHaveBeenNthCalledWith(1, "produto-core");
    expect(repository.findBySlug).toHaveBeenNthCalledWith(2, "produto-core-2");
    expect(repository.findBySlug).toHaveBeenNthCalledWith(3, "produto-core-3");
    expect(workspace.slug).toBe("produto-core-3");
  });

  it("rejeita nome vazio ou só com espaços com ValidationError", async () => {
    const repository = createRepositoryStub();

    await expect(
      createWorkspace(repository, {
        name: "   ",
        userId: "user_1",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejeita ausência de usuário autenticado com AuthenticationError", async () => {
    const repository = createRepositoryStub();

    await expect(
      createWorkspace(repository, {
        name: "Produto Core",
        userId: "   ",
      }),
    ).rejects.toBeInstanceOf(AuthenticationError);
  });
});

describe("listUserWorkspaces", () => {
  it("delegates listing to repository using the user id", async () => {
    const expected: WorkspaceSummary[] = [
      {
        id: "ws_1",
        name: "Produto Core",
        slug: "produto-core",
        description: null,
        role: "owner",
        createdAt: new Date("2026-03-08T00:00:00.000Z"),
        updatedAt: new Date("2026-03-08T00:00:00.000Z"),
      },
    ];

    const repository = createRepositoryStub({
      listByUserId: vi.fn(async () => expected),
    });

    const workspaces = await listUserWorkspaces(repository, "user_1");

    expect(repository.listByUserId).toHaveBeenCalledWith("user_1");
    expect(workspaces).toEqual(expected);
  });
});
