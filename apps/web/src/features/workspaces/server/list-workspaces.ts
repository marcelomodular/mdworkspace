import { createDb } from "@/server/db";
import { createWorkspaceRepository } from "@/server/repositories/workspace-repository";
import { listUserWorkspaces } from "@/server/services/workspace-service";
import { getSession } from "@/features/auth/server/get-session";

export async function listWorkspaces() {
  const session = await getSession();

  if (!session) {
    return [];
  }

  const db = createDb();
  const repository = createWorkspaceRepository(db);

  return listUserWorkspaces(repository, session.user.id);
}
