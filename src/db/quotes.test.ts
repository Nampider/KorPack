import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { findCompany, registerCompany, type Company } from "./accounts";
import {
  answerQuote,
  approveCompany,
  closeQuote,
  createQuote,
  getQuoteForAdmin,
  listAllQuotes,
  listCompanyQuotes,
  rejectCompany,
  sendQuote,
} from "./quotes";
import { quotes } from "./schema";

const client = new PGlite();
const db = drizzle(client);
let acme: Company;
let other: Company;
const address = "1 Main St, Los Angeles, CA 90001, USA";
async function addCompany(id: string) {
  const auth0Id = `auth0|${id}`;
  await registerCompany(
    db,
    { auth0Id, email: `${id}@example.com`, name: id },
    { name: id, phone: "+1 213 555 0100", deliveryAddress: address },
  );
  return (await findCompany(db, auth0Id))!;
}
before(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
  acme = await addCompany("acme");
  other = await addCompany("other");
});
after(() => client.close());

const bottle = {
  sku: "KP-BT101",
  name: "Bottle",
  quantity: 25000,
  estimateMills: 112,
};
const request = (company: Company, sampleOnly = false) => ({
  id: randomUUID(),
  companyId: company.id,
  userId: company.userId,
  deliveryAddress: address,
  notes: "",
  includesSample: sampleOnly,
  items: sampleOnly ? [] : [bottle],
});
const offer = (mills = 110) => ({
  prices: new Map([[bottle.sku, mills]]),
  freightCents: 38000,
  expiresAt: new Date(Date.now() + 86_400_000),
  message: "Ships in 5 days",
});

test("the full flow: request once, approve, quote, revise, accept", async () => {
  const input = request(acme);
  assert.deepEqual(await createQuote(db, input), { number: 1001, isNew: true });
  assert.deepEqual(await createQuote(db, input), {
    number: 1001,
    isNew: false,
  });
  assert.match(
    (await sendQuote(db, input.id, offer()))!.error,
    /Approve the company/,
  );
  await approveCompany(db, acme.id);
  assert.equal(await sendQuote(db, input.id, offer()), null);
  const [first] = await listCompanyQuotes(db, acme.id);
  assert.equal(first.totalCents, 275000 + 38000);
  assert.equal(first.items[0].finalMills, 110);
  assert.equal(first.items[0].estimateMills, 112);

  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(await sendQuote(db, input.id, offer(100)), null);
  const answer = { id: input.id, companyId: acme.id, accept: true };
  // The buyer was still looking at the first price.
  assert.equal(
    await answerQuote(db, { ...answer, quotedAt: first.quotedAt! }),
    null,
  );
  const [revised] = await listCompanyQuotes(db, acme.id);
  const latest = { ...answer, quotedAt: revised.quotedAt! };
  assert.equal(
    await answerQuote(db, { ...latest, companyId: other.id }),
    null,
    "another company cannot answer",
  );
  assert.deepEqual(await answerQuote(db, latest), { number: 1001 });
  assert.equal(await answerQuote(db, { ...latest, accept: false }), null);
  assert.ok(await sendQuote(db, input.id, offer()), "accepted price is final");
  await closeQuote(db, input.id);
  assert.equal((await listCompanyQuotes(db, acme.id))[0].status, "accepted");
});
test("companies only see their own quotes", async () => {
  assert.deepEqual(await listCompanyQuotes(db, other.id), []);
});
test("expired quotes cannot be accepted", async () => {
  const input = request(acme);
  await createQuote(db, input);
  await sendQuote(db, input.id, {
    ...offer(),
    expiresAt: new Date(Date.now() - 1000),
  });
  const quote = (await getQuoteForAdmin(db, input.id))!;
  assert.equal(
    await answerQuote(db, {
      id: input.id,
      companyId: acme.id,
      quotedAt: quote.quotedAt!,
      accept: true,
    }),
    null,
  );
});
test("sample requests are marked, free, approved at once, and remembered", async () => {
  const first = request(acme, true);
  await createQuote(db, first);
  assert.equal(
    await sendQuote(db, first.id, { ...offer(), freightCents: 0 }),
    null,
  );
  const [saved] = await listAllQuotes(db, "samples");
  assert.equal(saved.status, "accepted");
  assert.equal(saved.totalCents, 0);
  assert.equal((await listAllQuotes(db, "samples")).length, 1);
  const second = request(acme, true);
  await createQuote(db, second);
  const { otherSamples } = (await getQuoteForAdmin(db, second.id))!;
  assert.deepEqual(
    otherSamples.map((sample) => sample.number),
    [saved.number],
  );
});
test("a company can have at most 20 requests waiting", async () => {
  for (let i = 0; i < 20; i++) assert.ok(await createQuote(db, request(other)));
  assert.equal(await createQuote(db, request(other)), null);
  assert.equal((await listAllQuotes(db, "open")).length, 21);
});
test("a quote cannot be marked sent without a price", async () => {
  await assert.rejects(
    db
      .update(quotes)
      .set({ status: "quoted" })
      .where(eq(quotes.companyId, other.id)),
  );
});
test("rejecting a company closes its open requests once and nothing else", async () => {
  const buyer = await addCompany("rejected");
  await approveCompany(db, buyer.id);
  const [accepted, priced, waiting] = [0, 1, 2].map(() => request(buyer));
  for (const input of [accepted, priced, waiting]) await createQuote(db, input);
  await sendQuote(db, accepted.id, offer());
  await sendQuote(db, priced.id, offer());
  const { quotedAt } = (await getQuoteForAdmin(db, accepted.id))!;
  const answer = { companyId: buyer.id, accept: true };
  await answerQuote(db, { ...answer, id: accepted.id, quotedAt: quotedAt! });
  const otherOpen = (await listCompanyQuotes(db, other.id)).length;

  assert.equal(await rejectCompany(db, buyer.id, "Sorry"), true);
  assert.equal(await rejectCompany(db, buyer.id, "Again"), false);
  const saved = await listCompanyQuotes(db, buyer.id);
  assert.deepEqual(
    saved.map(({ status, message }) => [status, message]),
    [
      ["closed", "Sorry"],
      ["closed", "Sorry"],
      ["accepted", "Ships in 5 days"],
    ],
  );
  const untouched = await listCompanyQuotes(db, other.id);
  assert.equal(
    untouched.filter((quote) => quote.status === "requested").length,
    otherOpen,
  );
});
