"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getUserFacingErrorMessage } from "@/server/lib/app-error";
import { createWorkspaceForCurrentUser } from "./create-workspace";
import { parseCreateWorkspaceInput } from "./workspace-input";

export type CreateWorkspaceActionState = {
  error: string | null;
};

export async function createWorkspaceAction(
  _previousState: CreateWorkspaceActionState,
  formData: FormData,
): Promise<CreateWorkspaceActionState> {
  try {
    const parsedInput = parseCreateWorkspaceInput({
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
    });

    const workspace = await createWorkspaceForCurrentUser(parsedInput);

    redirect(`/w/${workspace.slug}`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return {
      error: getUserFacingErrorMessage(error, "Não foi possível criar a workspace agora."),
    };
  }
}
