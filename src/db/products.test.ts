import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import sampleProducts from "@/data/products.json";
import { addMissingProducts, listActiveProducts } from "./products";
import { priceTiers, products } from "./schema";

// A real Postgres running in memory, built from the committed migrations.
const client = new PGlite();
const db = drizzle(client);
before(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
  assert.equal(
    await addMissingProducts(db, sampleProducts),
    sampleProducts.length,
  );
});
after(() => client.close());

test("products survive the round trip with order and exact prices intact", async () => {
  const expected = sampleProducts.map((product) => ({
    ...product,
    tiers: product.tiers.map(({ min, price }) => ({ min, price })),
  }));
  assert.deepEqual(await listActiveProducts(db), expected);
});
test("seeding again keeps edited prices", async () => {
  const [first] = sampleProducts;
  await db
    .update(priceTiers)
    .set({ unitPriceMills: 199 })
    .where(eq(priceTiers.sku, first.id));
  assert.equal(await addMissingProducts(db, sampleProducts), 0);
  const [product] = await listActiveProducts(db);
  assert.ok(product.tiers.every((tier) => tier.price === 0.199));
});
test("inactive and unpriced products are hidden", async () => {
  const [, second, third] = sampleProducts;
  await db
    .update(products)
    .set({ active: false })
    .where(eq(products.sku, second.id));
  await db.delete(priceTiers).where(eq(priceTiers.sku, third.id));
  const skus = (await listActiveProducts(db)).map((product) => product.id);
  assert.equal(skus.length, sampleProducts.length - 2);
  assert.ok(!skus.includes(second.id) && !skus.includes(third.id));
});
test("the database rejects impossible quantities and prices", async () => {
  const sku = sampleProducts[0].id;
  await assert.rejects(
    db.update(products).set({ moq: 0 }).where(eq(products.sku, sku)),
  );
  await assert.rejects(
    db.insert(priceTiers).values({ sku, minQty: 1, unitPriceMills: -1 }),
  );
});
