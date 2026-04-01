import { getRequiredSession } from "@/features/auth/server/get-session";
import { createDb } from "@/server/db";
import { createDocumentRepository } from "@/server/repositories/document-repository";
import { getWorkspaceDocument } from "@/server/services/document-service";

export async function getDocument(workspaceSlug: string, docSlug: string) {
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createDocumentRepository(db);

  return getWorkspaceDocument(repository, {
    workspaceSlug,
    docSlug,
    userId: session.user.id,
  });
}
