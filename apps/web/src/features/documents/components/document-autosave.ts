export const AUTOSAVE_DELAY_MS = 1200;

export type AutosaveStatus = "saved" | "dirty" | "saving" | "error";

export function getAutosaveStatus(input: {
  draftValue: string;
  lastSavedValue: string;
  isPending: boolean;
  error: string | null;
}): AutosaveStatus {
  const hasUnsavedChanges = input.draftValue !== input.lastSavedValue;

  if (input.isPending) {
    return "saving";
  }

  if (input.error && hasUnsavedChanges) {
    return "error";
  }

  if (hasUnsavedChanges) {
    return "dirty";
  }

  return "saved";
}

export function getAutosaveMessage(status: AutosaveStatus): string {
  switch (status) {
    case "dirty":
      return "Alterações não salvas";
    case "saving":
      return "Salvando...";
    case "error":
      return "Erro ao salvar. Continue editando ou use o botão Salvar note.";
    case "saved":
    default:
      return "Todas as alterações salvas";
  }
}

export function shouldAutosave(input: {
  draftValue: string;
  lastSavedValue: string;
  submittedValue?: string | null;
  isPending: boolean;
}): boolean {
  const hasUnsavedChanges = input.draftValue !== input.lastSavedValue;
  const alreadySubmittedCurrentDraft =
    input.submittedValue !== null && input.submittedValue !== undefined
      ? input.draftValue === input.submittedValue
      : false;

  return !input.isPending && hasUnsavedChanges && !alreadySubmittedCurrentDraft;
}

export function confirmAutosaveSnapshot(input: {
  lastSavedValue: string;
  submittedValue: string | null;
  successMessage: string | null;
}): string {
  if (input.successMessage && input.submittedValue !== null) {
    return input.submittedValue;
  }

  return input.lastSavedValue;
}
