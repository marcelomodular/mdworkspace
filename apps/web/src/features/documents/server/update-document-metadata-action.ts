"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getUserFacingErrorMessage } from "@/server/lib/app-error";
import { parseUpdateDocumentMetadataInput } from "./document-input";
import { updateDocumentMetadataForCurrentUser } from "./update-document-metadata";

export type UpdateDocumentMetadataActionState = {
  error: string | null;
};

export async function updateDocumentMetadataAction(
  _previousState: UpdateDocumentMetadataActionState,
  formData: FormData,
): Promise<UpdateDocumentMetadataActionState> {
  try {
    const parsedInput = parseUpdateDocumentMetadataInput({
      workspaceSlug: String(formData.get("workspaceSlug") ?? ""),
      docSlug: String(formData.get("docSlug") ?? ""),
      title: String(formData.get("title") ?? ""),
      slug: String(formData.get("slug") ?? ""),
    });

    const document = await updateDocumentMetadataForCurrentUser(parsedInput);

    revalidatePath(`/w/${parsedInput.workspaceSlug}/notes`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/notes/${parsedInput.docSlug}`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/notes/${document.slug}`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/board`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/calendar`);
    revalidatePath(`/w/${parsedInput.workspaceSlug}/graph`);

    redirect(`/w/${parsedInput.workspaceSlug}/notes/${document.slug}`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return {
      error: getUserFacingErrorMessage(error, "Não foi possível atualizar título e slug da note agora."),
    };
  }
}
