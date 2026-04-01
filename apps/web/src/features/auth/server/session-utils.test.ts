import { describe, expect, it } from "vitest";
import { AuthenticationError } from "../../../server/lib/app-error";
import { normalizeAppSession, requireAppSession } from "./session-utils";

describe("normalizeAppSession", () => {
  it("converte o payload do Better Auth para o formato AppSession usado pelo app", () => {
    expect(
      normalizeAppSession({
        session: {
          id: "session_1",
          userId: "user_1",
        },
        user: {
          id: "user_1",
          name: "Ana",
          email: "ana@workspace-md.local",
        },
      }),
    ).toEqual({
      user: {
        id: "user_1",
        name: "Ana",
        email: "ana@workspace-md.local",
      },
    });
  });

  it("retorna null quando o payload não contém um usuário autenticado", () => {
    expect(normalizeAppSession(null)).toBeNull();
    expect(normalizeAppSession({ user: null })).toBeNull();
    expect(normalizeAppSession({})).toBeNull();
  });
});

describe("requireAppSession", () => {
  it("devolve a sessão quando o usuário está autenticado", () => {
    const session = {
      user: {
        id: "user_1",
        name: "Ana",
        email: "ana@workspace-md.local",
      },
    };

    expect(requireAppSession(session)).toEqual(session);
  });

  it("lança AuthenticationError quando a autenticação é obrigatória", () => {
    let receivedError: unknown;

    try {
      requireAppSession(null);
    } catch (error) {
      receivedError = error;
    }

    expect(receivedError).toBeInstanceOf(AuthenticationError);
    expect(receivedError).toBeInstanceOf(Error);
    expect((receivedError as Error).message).toBe("Authentication required.");
  });
});
