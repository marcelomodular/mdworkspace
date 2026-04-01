import { AuthenticationError } from "../../../server/lib/app-error";

export type AppSession = {
  user: {
    id: string;
    name: string;
    email: string;
  };
};

type BetterAuthLikeSession = {
  session?: {
    id?: string | null;
    userId?: string | null;
  } | null;
  user?: {
    id?: string | null;
    name?: string | null;
    email?: string | null;
  } | null;
} | null;

export function normalizeAppSession(session: BetterAuthLikeSession): AppSession | null {
  if (!session?.user?.id || !session.user.name || !session.user.email) {
    return null;
  }

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    },
  };
}

export function requireAppSession(session: AppSession | null): AppSession {
  if (!session) {
    throw new AuthenticationError();
  }

  return session;
}
