import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import sampleProducts from "@/data/products.json";
import { addMissingProducts } from "./products";

async function main() {
  loadEnvConfig(process.cwd());
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString)
    throw new Error("DATABASE_URL is not set. See .env.example.");
  const pool = new Pool({ connectionString });
  try {
    const added = await addMissingProducts(drizzle(pool), sampleProducts);
    console.log(
      `Added ${added} products; ${sampleProducts.length - added} already existed.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
