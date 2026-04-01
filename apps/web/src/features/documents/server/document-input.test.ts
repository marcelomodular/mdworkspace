import { describe, expect, it } from "vitest";
import {
  parseCreateDocumentInput,
  parseUpdateDocumentInput,
  parseUpdateDocumentMetadataInput,
} from "./document-input";

describe("document-input", () => {
  it("normaliza os campos válidos de criação antes de chegar ao serviço", () => {
    expect(
      parseCreateDocumentInput({
        workspaceSlug: "  produto-core  ",
        title: "  Roadmap do MVP  ",
        contentMd: "# Roadmap do MVP\n",
      }),
    ).toEqual({
      workspaceSlug: "produto-core",
      title: "Roadmap do MVP",
      contentMd: "# Roadmap do MVP\n",
    });
  });

  it("rejeita título vazio com mensagem amigável", () => {
    expect(() =>
      parseCreateDocumentInput({
        workspaceSlug: "produto-core",
        title: "   ",
      }),
    ).toThrowError("Informe um título entre 1 e 160 caracteres.");
  });

  it("rejeita slug inválido antes de atualizar metadata", () => {
    expect(() =>
      parseUpdateDocumentMetadataInput({
        workspaceSlug: "produto-core",
        docSlug: "roadmap-do-mvp",
        title: "Roadmap do MVP",
        slug: "Roadmap!!!",
      }),
    ).toThrowError("Informe um slug válido com letras minúsculas, números e hífens.");
  });

  it("rejeita conteúdo exagerado antes de persistir a note", () => {
    expect(() =>
      parseUpdateDocumentInput({
        workspaceSlug: "produto-core",
        docSlug: "roadmap-do-mvp",
        contentMd: "a".repeat(200_001),
      }),
    ).toThrowError("O conteúdo da note excede o limite permitido.");
  });
});
