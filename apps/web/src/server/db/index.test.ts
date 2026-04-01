import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type WorkspaceDbCache = {
  pools?: Map<string, { end?: () => Promise<void> | void }>;
};

type GlobalWithDbCache = typeof globalThis & {
  __workspaceMdDbCache?: WorkspaceDbCache;
};

async function closeCachedPools() {
  const cache = (globalThis as GlobalWithDbCache).__workspaceMdDbCache;

  if (!cache?.pools) {
    return;
  }

  for (const pool of cache.pools.values()) {
    await pool.end?.();
  }
}

function resetDbCache() {
  delete (globalThis as GlobalWithDbCache).__workspaceMdDbCache;
}

describe("@workspace-md/db singleton lifecycle", () => {
  const connectionString = "postgresql://postgres:postgres@localhost:5432/workspace_md";

  beforeEach(() => {
    vi.resetModules();
    resetDbCache();
  });

  afterEach(async () => {
    await closeCachedPools();
    resetDbCache();
  });

  it("reutiliza o mesmo Pool quando createPool é chamado repetidamente com a mesma connection string", async () => {
    const { createPool } = await import("@workspace-md/db");

    const first = createPool(connectionString);
    const second = createPool(connectionString);

    expect(second).toBe(first);
  });

  it("reutiliza a mesma instância de db quando createDb é chamado repetidamente com a mesma connection string", async () => {
    const { createDb } = await import("@workspace-md/db");

    const first = createDb(connectionString);
    const second = createDb(connectionString);

    expect(second).toBe(first);
  });
});
