import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set — copy .env.example to .env and fill it in");
}

const globalForDb = globalThis as unknown as {
  pricehawkPool?: Pool;
  pricehawkDb?: ReturnType<typeof drizzle<typeof schema>>;
};

const pool = (globalForDb.pricehawkPool ??= new Pool({ connectionString: process.env.DATABASE_URL }));

export const db = (globalForDb.pricehawkDb ??= drizzle(pool, { schema }));
