import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { verificationEmails } from "./schema";
import { claimResend, MAX_RESENDS, releaseResend } from "./verification";

const client = new PGlite();
const db = drizzle(client);
before(() => migrate(db, { migrationsFolder: "./drizzle" }));
after(() => client.close());

test("each account can resend a few times an hour, and failed emails don't count", async () => {
  const claims = [];
  for (let sent = 0; sent < MAX_RESENDS; sent++)
    claims.push(await claimResend(db, "auth0|a"));
  assert.ok(claims.every(Boolean));
  assert.equal(await claimResend(db, "auth0|a"), null);
  assert.ok(await claimResend(db, "auth0|b"));

  await releaseResend(db, claims[0]!);
  assert.ok(await claimResend(db, "auth0|a"));
  assert.equal(await claimResend(db, "auth0|a"), null);

  // An hour later the limit resets and old records are removed.
  await db
    .update(verificationEmails)
    .set({ createdAt: new Date(Date.now() - 3_700_000) });
  assert.ok(await claimResend(db, "auth0|a"));
  const [left] = await db.select({ total: count() }).from(verificationEmails);
  assert.equal(left.total, 2); // The new one, and the old one from "b".
});
