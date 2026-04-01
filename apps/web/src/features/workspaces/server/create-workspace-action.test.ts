import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirectMock, createWorkspaceForCurrentUserMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
  createWorkspaceForCurrentUserMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("./create-workspace", () => ({
  createWorkspaceForCurrentUser: createWorkspaceForCurrentUserMock,
}));

import { createWorkspaceAction } from "./create-workspace-action";

function createRedirectError(path: string) {
  const error = new Error("NEXT_REDIRECT") as Error & { digest: string };
  error.digest = `NEXT_REDIRECT;replace;${path};307;`;
  return error;
}

describe("createWorkspaceAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("propaga o redirect do Next quando a workspace é criada com sucesso", async () => {
    createWorkspaceForCurrentUserMock.mockResolvedValueOnce({
      slug: "produto-core",
    });
    redirectMock.mockImplementationOnce(() => {
      throw createRedirectError("/w/produto-core");
    });

    const formData = new FormData();
    formData.set("name", "Produto Core");

    await expect(createWorkspaceAction({ error: null }, formData)).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/w/produto-core;307;",
    });

    expect(createWorkspaceForCurrentUserMock).toHaveBeenCalledWith({
      name: "Produto Core",
      description: null,
    });
  });
});
