import { describe, expect, it } from "vitest";
import {
  confirmAutosaveSnapshot,
  getAutosaveMessage,
  getAutosaveStatus,
  shouldAutosave,
} from "./document-autosave";

describe("getAutosaveStatus", () => {
  it("retorna dirty quando há mudanças ainda não salvas", () => {
    expect(
      getAutosaveStatus({
        draftValue: "# Roadmap\n\nNova linha",
        lastSavedValue: "# Roadmap",
        isPending: false,
        error: null,
      }),
    ).toBe("dirty");
  });

  it("retorna saving enquanto o submit está pendente", () => {
    expect(
      getAutosaveStatus({
        draftValue: "# Roadmap\n\nNova linha",
        lastSavedValue: "# Roadmap",
        isPending: true,
        error: null,
      }),
    ).toBe("saving");
  });

  it("retorna error quando o último save falhou e ainda existem mudanças", () => {
    expect(
      getAutosaveStatus({
        draftValue: "# Roadmap\n\nNova linha",
        lastSavedValue: "# Roadmap",
        isPending: false,
        error: "Falhou",
      }),
    ).toBe("error");
  });

  it("prioriza saving quando um novo submit já está em andamento após erro anterior", () => {
    expect(
      getAutosaveStatus({
        draftValue: "# Roadmap\n\nNova linha",
        lastSavedValue: "# Roadmap",
        isPending: true,
        error: "Falhou",
      }),
    ).toBe("saving");
  });
});

describe("shouldAutosave", () => {
  it("não dispara novo autosave para o mesmo snapshot que já foi submetido", () => {
    const input = {
      draftValue: "# Roadmap\n\nNova linha",
      lastSavedValue: "# Roadmap",
      isPending: false,
      submittedValue: "# Roadmap\n\nNova linha",
    } as Parameters<typeof shouldAutosave>[0] & { submittedValue: string | null };

    expect(shouldAutosave(input)).toBe(false);
  });

  it("permite novo autosave quando o draft mudou depois da última submissão", () => {
    const input = {
      draftValue: "# Roadmap\n\nNova linha\n\nOutra mudança",
      lastSavedValue: "# Roadmap",
      isPending: false,
      submittedValue: "# Roadmap\n\nNova linha",
    } as Parameters<typeof shouldAutosave>[0] & { submittedValue: string | null };

    expect(shouldAutosave(input)).toBe(true);
  });
});

describe("confirmAutosaveSnapshot", () => {
  it("promove o snapshot submetido quando o save conclui com sucesso", () => {
    expect(
      confirmAutosaveSnapshot({
        lastSavedValue: "# Roadmap",
        submittedValue: "# Roadmap\n\nNova linha",
        successMessage: "Note salva.",
      }),
    ).toBe("# Roadmap\n\nNova linha");
  });

  it("mantém o snapshot anterior quando não houve sucesso", () => {
    expect(
      confirmAutosaveSnapshot({
        lastSavedValue: "# Roadmap",
        submittedValue: "# Roadmap\n\nNova linha",
        successMessage: null,
      }),
    ).toBe("# Roadmap");
  });
});

describe("getAutosaveMessage", () => {
  it("expõe mensagem amigável para estado de erro", () => {
    expect(getAutosaveMessage("error")).toBe(
      "Erro ao salvar. Continue editando ou use o botão Salvar note.",
    );
  });
});
