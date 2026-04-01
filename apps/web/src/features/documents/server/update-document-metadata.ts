import { getRequiredSession } from "@/features/auth/server/get-session";
import { createDocumentRepository } from "@/server/repositories/document-repository";
import { createDb } from "@/server/db";
import { updateWorkspaceDocumentMetadata } from "@/server/services/document-service";
import { parseUpdateDocumentMetadataInput } from "./document-input";

export async function updateDocumentMetadataForCurrentUser(input: {
  workspaceSlug: string;
  docSlug: string;
  title: string;
  slug: string;
}) {
  const parsedInput = parseUpdateDocumentMetadataInput(input);
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createDocumentRepository(db);

  return updateWorkspaceDocumentMetadata(repository, {
    ...parsedInput,
    userId: session.user.id,
  });
}
