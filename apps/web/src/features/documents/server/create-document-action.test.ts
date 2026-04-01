import { buildDocumentProjection, parseFrontmatter } from "@workspace-md/markdown-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthorizationError } from "@/server/lib/app-error";

const { redirectMock, createDocumentForCurrentUserMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
  createDocumentForCurrentUserMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("./create-document", () => ({
  createDocumentForCurrentUser: createDocumentForCurrentUserMock,
}));

import { createDocumentAction } from "./create-document-action";

function createRedirectError(path: string) {
  const error = new Error("NEXT_REDIRECT") as Error & { digest: string };
  error.digest = `NEXT_REDIRECT;replace;${path};307;`;
  return error;
}

describe("createDocumentAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("gera markdown inicial com metadata estruturada antes de criar a note", async () => {
    createDocumentForCurrentUserMock.mockResolvedValueOnce({
      slug: "roadmap-do-mvp",
    });

    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("title", "Roadmap do MVP");
    formData.set("type", "task");
    formData.set("status", "todo");
    formData.set("tags", "product, roadmap");
    formData.set("assignee", "Ana");
    formData.set("start", "2026-03-10");
    formData.set("due", "2026-03-15");

    await createDocumentAction({ error: null }, formData);

    expect(createDocumentForCurrentUserMock).toHaveBeenCalledTimes(1);
    expect(createDocumentForCurrentUserMock).toHaveBeenCalledWith({
      workspaceSlug: "produto-core",
      title: "Roadmap do MVP",
      contentMd: expect.stringContaining("type: task"),
    });

    const firstCall = createDocumentForCurrentUserMock.mock.calls[0];
    expect(firstCall).toBeDefined();

    const [{ contentMd }] = firstCall!;
    const parsed = parseFrontmatter(contentMd);
    const projection = buildDocumentProjection(parsed.frontmatter);

    expect(parsed.content).toBe("# Roadmap do MVP");
    expect(projection).toMatchObject({
      type: "task",
      status: "todo",
      tags: ["product", "roadmap"],
      assignee: "Ana",
      start: "2026-03-10",
      due: "2026-03-15",
    });
    expect(redirectMock).toHaveBeenCalledWith("/w/produto-core/notes/roadmap-do-mvp");
  });

  it("retorna mensagem genérica quando a criação falha por erro interno", async () => {
    createDocumentForCurrentUserMock.mockRejectedValueOnce(new Error("boom"));

    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("title", "Roadmap do MVP");

    await expect(createDocumentAction({ error: null }, formData)).resolves.toEqual({
      error: "Não foi possível criar a note agora.",
    });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("propaga o redirect do Next quando a criação conclui com sucesso", async () => {
    createDocumentForCurrentUserMock.mockResolvedValueOnce({
      slug: "roadmap-do-mvp",
    });
    redirectMock.mockImplementationOnce(() => {
      throw createRedirectError("/w/produto-core/notes/roadmap-do-mvp");
    });

    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("title", "Roadmap do MVP");

    await expect(createDocumentAction({ error: null }, formData)).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/w/produto-core/notes/roadmap-do-mvp;307;",
    });
  });

  it("retorna mensagem segura quando a camada de domínio lança AuthorizationError", async () => {
    createDocumentForCurrentUserMock.mockRejectedValueOnce(
      new AuthorizationError("Workspace not found or access denied.", "Você não tem acesso a essa workspace."),
    );

    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("title", "Roadmap do MVP");

    await expect(createDocumentAction({ error: null }, formData)).resolves.toEqual({
      error: "Você não tem acesso a essa workspace.",
    });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("falha cedo quando o título é inválido e não chama a camada de criação", async () => {
    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("title", "   ");

    await expect(createDocumentAction({ error: null }, formData)).resolves.toEqual({
      error: "Informe um título entre 1 e 160 caracteres.",
    });
    expect(createDocumentForCurrentUserMock).not.toHaveBeenCalled();
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
