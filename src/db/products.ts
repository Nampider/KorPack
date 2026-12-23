import { asc, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type { Product } from "@/lib/catalog";
import { priceTiers, products } from "./schema";

/** Any Drizzle Postgres connection: the app's pool, or a test database. */
export type Database = PgDatabase<PgQueryResultHKT>;

export async function listActiveProducts(db: Database): Promise<Product[]> {
  const rows = await db
    .select({ product: products, tier: priceTiers })
    .from(products)
    // An item without a price cannot be sold, so the inner join hides it.
    .innerJoin(priceTiers, eq(priceTiers.sku, products.sku))
    .where(eq(products.active, true))
    .orderBy(
      asc(products.sortOrder),
      asc(products.sku),
      asc(priceTiers.minQty),
    );
  const bySku = new Map<string, Product>();
  for (const { product: row, tier } of rows) {
    let product = bySku.get(row.sku);
    if (!product) {
      product = {
        id: row.sku,
        name: row.name,
        shortName: row.shortName,
        category: row.category,
        material: row.material,
        neck: row.neck,
        capacity: row.capacity,
        moq: row.moq,
        caseQty: row.caseQty,
        palletCases: row.palletCases,
        leadTime: row.leadTime,
        featured: row.featured,
        badge: row.badge,
        description: row.description,
        svgType: row.image,
        tiers: [],
      };
      bySku.set(row.sku, product);
    }
    product.tiers.push({ min: tier.minQty, price: tier.unitPriceMills / 1000 });
  }
  return [...bySku.values()];
}

/**
 * Adds products that are not in the database yet. Existing products and their
 * prices are left alone, so running it again never undoes later edits.
 */
export async function addMissingProducts(
  db: Database,
  items: Product[],
): Promise<number> {
  return db.transaction(async (tx) => {
    let added = 0;
    for (const [sortOrder, item] of items.entries()) {
      const { id: sku, svgType: image, tiers, ...details } = item;
      const inserted = await tx
        .insert(products)
        .values({ ...details, sku, image, sortOrder })
        .onConflictDoNothing()
        .returning({ sku: products.sku });
      if (!inserted.length) continue;
      await tx.insert(priceTiers).values(
        tiers.map((tier) => ({
          sku,
          minQty: tier.min,
          unitPriceMills: Math.round(tier.price * 1000),
        })),
      );
      added++;
    }
    return added;
  });
}
