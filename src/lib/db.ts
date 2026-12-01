import { createClient, type Client, type InArgs, type Row } from "@libsql/client";
import { migrate } from "./schema";

// DATABASE_URL:
//   file:./data/blog.db               -> local SQLite file (default)
//   libsql://your-db.turso.io         -> Turso (works on Vercel / serverless)
const globalForDb = globalThis as unknown as { __db?: Client; __dbReady?: Promise<void> };

function getClient(): Client {
  if (!globalForDb.__db) {
    globalForDb.__db = createClient({
      url: process.env.DATABASE_URL || "file:./data/blog.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });
  }
  return globalForDb.__db;
}

async function ensureSchema(client: Client) {
  if (!globalForDb.__dbReady) {
    globalForDb.__dbReady = (async () => {
      await migrate(client);
    })().catch((err) => {
      globalForDb.__dbReady = undefined;
      throw err;
    });
  }
  return globalForDb.__dbReady;
}

export async function db(): Promise<Client> {
  const client = getClient();
  await ensureSchema(client);
  return client;
}

export async function query<T = Row>(sql: string, args: InArgs = []): Promise<T[]> {
  const c = await db();
  const res = await c.execute({ sql, args });
  return res.rows as unknown as T[];
}

export async function queryOne<T = Row>(sql: string, args: InArgs = []): Promise<T | undefined> {
  const rows = await query<T>(sql, args);
  return rows[0];
}

export async function run(sql: string, args: InArgs = []) {
  const c = await db();
  const res = await c.execute({ sql, args });
  return { lastId: Number(res.lastInsertRowid ?? 0), changes: res.rowsAffected };
}
