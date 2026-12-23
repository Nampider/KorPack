import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { connection } from "next/server";
import { Pool } from "pg";
import { listActiveProducts } from "./products";

// Reuse one pool across hot reloads in development.
const globals = globalThis as unknown as { korpackPool?: Pool };

export function getDb() {
  if (!globals.korpackPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString)
      throw new Error(
        "DATABASE_URL is not set. Copy .env.example to .env and add your Postgres connection string.",
      );
    const pool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 10_000,
    });
    // Without a listener, a dropped idle connection would crash the server.
    pool.on("error", (error) => console.error("Database pool error:", error));
    globals.korpackPool = pool;
  }
  return drizzle(globals.korpackPool);
}

export async function getProducts() {
  // Read at request time, so builds need no database and prices stay current.
  await connection();
  return listActiveProducts(getDb());
}
