import { getRequiredSession } from "@/features/auth/server/get-session";
import { createDb } from "@/server/db";
import { createDocumentRepository } from "@/server/repositories/document-repository";
import { getWorkspaceCalendar } from "@/server/services/document-service";

export async function getWorkspaceCalendarData(workspaceSlug: string) {
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createDocumentRepository(db);

  return getWorkspaceCalendar(repository, {
    workspaceSlug,
    userId: session.user.id,
  });
}
