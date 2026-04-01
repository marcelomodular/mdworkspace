"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getUserFacingErrorMessage } from "@/server/lib/app-error";
import {
  buildDocumentCreationMarkdown,
  coerceDocumentMetadataFormValues,
} from "@/features/documents/lib/document-metadata-form";
import { createDocumentForCurrentUser } from "./create-document";
import { parseCreateDocumentInput } from "./document-input";

export type CreateDocumentActionState = {
  error: string | null;
};

export async function createDocumentAction(
  _previousState: CreateDocumentActionState,
  formData: FormData,
): Promise<CreateDocumentActionState> {
  try {
    const parsedInput = parseCreateDocumentInput({
      workspaceSlug: String(formData.get("workspaceSlug") ?? ""),
      title: String(formData.get("title") ?? ""),
    });
    const metadataValues = coerceDocumentMetadataFormValues({
      type: formData.get("type")?.toString() ?? null,
      status: formData.get("status")?.toString() ?? null,
      tags: formData.get("tags")?.toString() ?? null,
      assignee: formData.get("assignee")?.toString() ?? null,
      start: formData.get("start")?.toString() ?? null,
      due: formData.get("due")?.toString() ?? null,
    });
    const contentMd = buildDocumentCreationMarkdown(parsedInput.title, metadataValues);

    const document = await createDocumentForCurrentUser({
      workspaceSlug: parsedInput.workspaceSlug,
      title: parsedInput.title,
      contentMd,
    });

    redirect(`/w/${parsedInput.workspaceSlug}/notes/${document.slug}`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return {
      error: getUserFacingErrorMessage(error, "Não foi possível criar a note agora."),
    };
  }
}
