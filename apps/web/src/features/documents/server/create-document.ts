import { getRequiredSession } from "@/features/auth/server/get-session";
import { createDb } from "@/server/db";
import { createDocumentRepository } from "@/server/repositories/document-repository";
import { createDocument } from "@/server/services/document-service";
import { parseCreateDocumentInput } from "./document-input";

export async function createDocumentForCurrentUser(input: {
  workspaceSlug: string;
  title: string;
  contentMd?: string;
}) {
  const parsedInput = parseCreateDocumentInput(input);
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createDocumentRepository(db);

  return createDocument(repository, {
    ...parsedInput,
    userId: session.user.id,
  });
}
