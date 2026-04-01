import { beforeEach, describe, expect, it, vi } from "vitest";

const { revalidatePathMock, redirectMock, updateDocumentMetadataForCurrentUserMock } = vi.hoisted(
  () => ({
    revalidatePathMock: vi.fn(),
    redirectMock: vi.fn(),
    updateDocumentMetadataForCurrentUserMock: vi.fn(),
  }),
);

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("./update-document-metadata", () => ({
  updateDocumentMetadataForCurrentUser: updateDocumentMetadataForCurrentUserMock,
}));

import { updateDocumentMetadataAction } from "./update-document-metadata-action";

function createRedirectError(path: string) {
  const error = new Error("NEXT_REDIRECT") as Error & { digest: string };
  error.digest = `NEXT_REDIRECT;replace;${path};307;`;
  return error;
}

describe("updateDocumentMetadataAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("propaga o redirect do Next quando a atualização conclui com sucesso", async () => {
    updateDocumentMetadataForCurrentUserMock.mockResolvedValueOnce({
      slug: "novo-roadmap",
    });
    redirectMock.mockImplementationOnce(() => {
      throw createRedirectError("/w/produto-core/notes/novo-roadmap");
    });

    const formData = new FormData();
    formData.set("workspaceSlug", "produto-core");
    formData.set("docSlug", "roadmap");
    formData.set("title", "Novo Roadmap");
    formData.set("slug", "novo-roadmap");

    await expect(updateDocumentMetadataAction({ error: null }, formData)).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/w/produto-core/notes/novo-roadmap;307;",
    });

    expect(updateDocumentMetadataForCurrentUserMock).toHaveBeenCalledWith({
      workspaceSlug: "produto-core",
      docSlug: "roadmap",
      title: "Novo Roadmap",
      slug: "novo-roadmap",
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/notes");
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/notes/roadmap");
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/notes/novo-roadmap");
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/board");
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/calendar");
    expect(revalidatePathMock).toHaveBeenCalledWith("/w/produto-core/graph");
  });
});
