import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { findCompany, registerCompany } from "./accounts";
import { companies, users } from "./schema";

const client = new PGlite();
const db = drizzle(client);
before(() => migrate(db, { migrationsFolder: "./drizzle" }));
after(() => client.close());

const buyer = (id: string) => ({
  auth0Id: `auth0|${id}`,
  email: `${id}@example.com`,
  name: id,
});
const details = {
  name: "Acme Beauty",
  phone: "+1 213 555 0100",
  deliveryAddress: "1 Main St, Los Angeles, CA 90001, USA",
};

test("a new company is saved as pending, and submitting twice keeps the first", async () => {
  assert.equal(await findCompany(db, "auth0|one"), null);
  await registerCompany(db, buyer("one"), details);
  await registerCompany(db, buyer("one"), { ...details, name: "Changed" });
  const company = await findCompany(db, "auth0|one");
  assert.equal(company?.name, details.name);
  assert.equal(company?.status, "pending");
  assert.equal((await db.select().from(companies)).length, 1);
});
test("typing an existing company's name never joins that company", async () => {
  await db.update(companies).set({ status: "approved" });
  await registerCompany(db, buyer("two"), details);
  assert.equal((await findCompany(db, "auth0|two"))?.status, "pending");
  const saved = await db.select().from(users);
  assert.equal(new Set(saved.map((user) => user.companyId)).size, 2);
});
