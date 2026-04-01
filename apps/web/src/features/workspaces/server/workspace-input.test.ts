import { describe, expect, it } from "vitest";
import { parseCreateWorkspaceInput } from "./workspace-input";

describe("workspace-input", () => {
  it("normaliza nome e descrição antes de chamar o serviço", () => {
    expect(
      parseCreateWorkspaceInput({
        name: "  Produto Core  ",
        description: "  Base estável para o app  ",
      }),
    ).toEqual({
      name: "Produto Core",
      description: "Base estável para o app",
    });
  });

  it("converte descrição vazia para null", () => {
    expect(
      parseCreateWorkspaceInput({
        name: "Produto Core",
        description: "   ",
      }),
    ).toEqual({
      name: "Produto Core",
      description: null,
    });
  });

  it("rejeita nome vazio com mensagem amigável", () => {
    expect(() =>
      parseCreateWorkspaceInput({
        name: "   ",
      }),
    ).toThrowError("Informe um nome de workspace entre 1 e 120 caracteres.");
  });

  it("rejeita descrição exagerada", () => {
    expect(() =>
      parseCreateWorkspaceInput({
        name: "Produto Core",
        description: "a".repeat(501),
      }),
    ).toThrowError("A descrição da workspace excede o limite permitido.");
  });
});
