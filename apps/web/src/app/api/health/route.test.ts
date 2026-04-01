import { beforeEach, describe, expect, it, vi } from "vitest";

const { createDbMock, getEnvMock } = vi.hoisted(() => ({
  createDbMock: vi.fn(),
  getEnvMock: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  createDb: createDbMock,
}));

vi.mock("@/lib/env", () => ({
  getEnv: getEnvMock,
}));

import { GET } from "./route";

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 200 quando env e banco estão saudáveis", async () => {
    const executeMock = vi.fn(async () => [{ ok: 1 }]);
    getEnvMock.mockReturnValue({
      DATABASE_URL: "postgres://workspace-md",
      AUTH_SECRET: "secret",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    createDbMock.mockReturnValue({
      execute: executeMock,
    });

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      service: "web",
      status: {
        env: "ok",
        db: "ok",
      },
    });
    expect(getEnvMock).toHaveBeenCalledTimes(1);
    expect(createDbMock).toHaveBeenCalledTimes(1);
    expect(executeMock).toHaveBeenCalledTimes(1);
  });

  it("retorna 503 sem tocar no banco quando o env está inválido", async () => {
    getEnvMock.mockImplementation(() => {
      throw new Error("invalid env");
    });

    const response = await GET();

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      service: "web",
      status: {
        env: "error",
        db: "skipped",
      },
    });
    expect(createDbMock).not.toHaveBeenCalled();
  });

  it("retorna 503 quando o ping no banco falha sem vazar detalhe interno", async () => {
    getEnvMock.mockReturnValue({
      DATABASE_URL: "postgres://workspace-md",
      AUTH_SECRET: "secret",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    createDbMock.mockReturnValue({
      execute: vi.fn(async () => {
        throw new Error("connect ECONNREFUSED postgres://secret-host");
      }),
    });

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(503);
    expect(payload).toEqual({
      ok: false,
      service: "web",
      status: {
        env: "ok",
        db: "error",
      },
    });
    expect(JSON.stringify(payload)).not.toContain("ECONNREFUSED");
    expect(JSON.stringify(payload)).not.toContain("postgres://secret-host");
  });
});
