import { createDb } from "@/server/db";
import { createWorkspaceRepository } from "@/server/repositories/workspace-repository";
import { createWorkspace } from "@/server/services/workspace-service";
import { getRequiredSession } from "@/features/auth/server/get-session";
import { parseCreateWorkspaceInput } from "./workspace-input";

export async function createWorkspaceForCurrentUser(input: {
  name: string;
  description?: string | null;
}) {
  const parsedInput = parseCreateWorkspaceInput(input);
  const session = await getRequiredSession();
  const db = createDb();
  const repository = createWorkspaceRepository(db);

  return createWorkspace(repository, {
    ...parsedInput,
    userId: session.user.id,
  });
}
