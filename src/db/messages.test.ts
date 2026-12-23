import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import {
  countWaitingMessages,
  listMessages,
  MAX_PER_HOUR,
  saveMessage,
  setMessageDone,
} from "./messages";
import { messages } from "./schema";

const client = new PGlite();
const db = drizzle(client);
before(() => migrate(db, { migrationsFolder: "./drizzle" }));
beforeEach(() => db.delete(messages));
after(() => client.close());

const from = (sender: string, company = "Acme") => ({
  company,
  email: "buyer@example.com",
  message: "Hello",
  sender,
});
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

test("messages are listed newest first, and can be marked done and reopened", async () => {
  await db
    .insert(messages)
    .values({ ...from("a", "Old"), createdAt: hoursAgo(2) });
  assert.equal(await saveMessage(db, from("a", "New")), true);
  const names = async (filter: "waiting" | "all") =>
    (await listMessages(db, filter)).map((message) => message.company);
  assert.deepEqual(await names("waiting"), ["New", "Old"]);

  const [newest] = await listMessages(db, "all");
  assert.ok(!("sender" in newest));
  await setMessageDone(db, newest.id, true);
  assert.deepEqual(await names("waiting"), ["Old"]);
  assert.deepEqual(await names("all"), ["New", "Old"]);
  assert.equal(await countWaitingMessages(db), 1);
  await setMessageDone(db, newest.id, false);
  assert.equal(await countWaitingMessages(db), 2);
});
test("one sender is limited each hour without blocking others", async () => {
  for (let sent = 0; sent < MAX_PER_HOUR; sent++)
    assert.equal(await saveMessage(db, from("a")), true);
  assert.equal(await saveMessage(db, from("a")), false);
  assert.equal(await saveMessage(db, from("b")), true);
  await db.update(messages).set({ createdAt: hoursAgo(1.1) });
  assert.equal(await saveMessage(db, from("a")), true);
});
