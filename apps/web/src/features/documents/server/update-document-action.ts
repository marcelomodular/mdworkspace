"use server";

import { revalidatePath } from "next/cache";
import { getUserFacingErrorMessage } from "@/server/lib/app-error";
import { parseUpdateDocumentInput } from "./document-input";
import { updateDocumentForCurrentUser } from "./update-document";

export type UpdateDocumentActionState = {
  error: string | null;
  successMessage: string | null;
};

export async function updateDocumentAction(
  _previousState: UpdateDocumentActionState,
  formData: FormData,
): Promise<UpdateDocumentActionState> {
  try {
    const parsedInput = parseUpdateDocumentInput({
      workspaceSlug: String(formData.get("workspaceSlug") ?? ""),
      docSlug: String(formData.get("docSlug") ?? ""),
      contentMd: String(formData.get("contentMd") ?? ""),
    });

    await updateDocumentForCurrentUser(parsedInput);

    revalidatePath(`/w/${parsedInput.workspaceSlug}/notes`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/notes/${parsedInput.docSlug}`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/board`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/calendar`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/graph`);

    return {
      error: null,
      successMessage: "Note salva.",
    };
  } catch (error) {
    return {
      error: getUserFacingErrorMessage(error, "Não foi possível salvar a note agora."),
      successMessage: null,
    };
  }
}
