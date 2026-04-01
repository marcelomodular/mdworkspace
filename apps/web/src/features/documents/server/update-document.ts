import { getRequiredSession } from "@/features/auth/server/get-session";
import { createDb } from "@/server/db";
import { createDocumentRepository } from "@/server/repositories/document-repository";
import { updateWorkspaceDocumentContent } from "@/server/services/document-service";
import { parseUpdateDocumentInput } from "./document-input";

export async function updateDocumentForCurrentUser(input: {
  workspaceSlug: string;
  docSlug: string;
  contentMd: string;
}) {
  const parsedInput = parseUpdateDocumentInput(input);
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createDocumentRepository(db);

  return updateWorkspaceDocumentContent(repository, {
    ...parsedInput,
    userId: session.user.id,
  });
}
