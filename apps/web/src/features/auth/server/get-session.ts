import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  normalizeAppSession,
  requireAppSession,
  type AppSession,
} from "./session-utils";

export type { AppSession } from "./session-utils";

export async function getSession(): Promise<AppSession | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return normalizeAppSession(session);
}

export async function getRequiredSession(): Promise<AppSession> {
  return requireAppSession(await getSession());
}