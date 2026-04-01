import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as auth from "./schema/auth";
import * as workspaces from "./schema/workspaces";
import * as documents from "./schema/documents";
import * as collaboration from "./schema/collaboration";

const schema = {
  ...auth,
  ...workspaces,
  ...documents,
  ...collaboration,
};

function buildDb(pool: Pool) {
  return drizzle(pool, { schema });
}

type WorkspaceDatabase = ReturnType<typeof buildDb>;
type WorkspaceDbCache = {
  pools: Map<string, Pool>;
  dbs: Map<string, WorkspaceDatabase>;
};

type GlobalWithDbCache = typeof globalThis & {
  __workspaceMdDbCache?: WorkspaceDbCache;
};

function getDbCache() {
  const globalWithCache = globalThis as GlobalWithDbCache;

  if (!globalWithCache.__workspaceMdDbCache) {
    globalWithCache.__workspaceMdDbCache = {
      pools: new Map(),
      dbs: new Map(),
    };
  }

  return globalWithCache.__workspaceMdDbCache;
}

function requireConnectionString(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return connectionString;
}

export function createPool(connectionString = process.env.DATABASE_URL) {
  const resolvedConnectionString = requireConnectionString(connectionString);
  const cache = getDbCache();
  const cachedPool = cache.pools.get(resolvedConnectionString);

  if (cachedPool) {
    return cachedPool;
  }

  const pool = new Pool({ connectionString: resolvedConnectionString });
  cache.pools.set(resolvedConnectionString, pool);
  return pool;
}

export function createDb(connectionString = process.env.DATABASE_URL) {
  const resolvedConnectionString = requireConnectionString(connectionString);
  const cache = getDbCache();
  const cachedDb = cache.dbs.get(resolvedConnectionString);

  if (cachedDb) {
    return cachedDb;
  }

  const db = buildDb(createPool(resolvedConnectionString));
  cache.dbs.set(resolvedConnectionString, db);
  return db;
}
