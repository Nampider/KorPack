import { and, asc, count, desc, eq, gt, inArray, ne } from "drizzle-orm";
import { lineCents, type Offer, type Quote, type QuoteItem } from "@/lib/quote";
import type { Database } from "./products";
import { companies, quoteItems, quotes, users } from "./schema";

const MAX_OPEN_REQUESTS = 20;

const quoteColumns = {
  id: quotes.id,
  number: quotes.number,
  status: quotes.status,
  includesSample: quotes.includesSample,
  deliveryAddress: quotes.deliveryAddress,
  notes: quotes.notes,
  freightCents: quotes.freightCents,
  totalCents: quotes.totalCents,
  message: quotes.message,
  createdAt: quotes.createdAt,
  quotedAt: quotes.quotedAt,
  expiresAt: quotes.expiresAt,
};

async function withItems<T extends { id: string }>(db: Database, rows: T[]) {
  const items = rows.length
    ? await db
        .select()
        .from(quoteItems)
        .where(
          inArray(
            quoteItems.quoteId,
            rows.map((row) => row.id),
          ),
        )
        .orderBy(asc(quoteItems.position))
    : [];
  return rows.map((row) => ({
    ...row,
    items: items
      .filter((item) => item.quoteId === row.id)
      .map(({ sku, name, quantity, estimateMills, finalMills }): QuoteItem => ({
        sku,
        name,
        quantity,
        estimateMills,
        finalMills,
      })),
  }));
}

/**
 * Saves a request and returns its number, or null if the company has too many
 * waiting. The browser picks the ID, so sending twice saves one request.
 */
export async function createQuote(
  db: Database,
  request: {
    id: string;
    companyId: string;
    userId: string;
    deliveryAddress: string;
    notes: string;
    includesSample: boolean;
    items: Omit<QuoteItem, "finalMills">[];
  },
): Promise<{ number: number; isNew: boolean } | null> {
  const { items, ...details } = request;
  return db.transaction(async (tx) => {
    // Lock the company so simultaneous requests are counted one at a time.
    await tx
      .select({ id: companies.id })
      .from(companies)
      .where(eq(companies.id, request.companyId))
      .for("update");
    const [existing] = await tx
      .select({ number: quotes.number })
      .from(quotes)
      .where(
        and(eq(quotes.id, request.id), eq(quotes.companyId, request.companyId)),
      );
    if (existing) return { ...existing, isNew: false };
    const [open] = await tx
      .select({ total: count() })
      .from(quotes)
      .where(
        and(
          eq(quotes.companyId, request.companyId),
          eq(quotes.status, "requested"),
        ),
      );
    if (open.total >= MAX_OPEN_REQUESTS) return null;
    const [quote] = await tx
      .insert(quotes)
      .values(details)
      .returning({ number: quotes.number });
    if (items.length)
      await tx.insert(quoteItems).values(
        items.map((item, position) => ({
          ...item,
          quoteId: request.id,
          position,
        })),
      );
    return { ...quote, isNew: true };
  });
}

/** A buyer's own quotes. Always pass the company from their session. */
export async function listCompanyQuotes(
  db: Database,
  companyId: string,
): Promise<Quote[]> {
  const rows = await db
    .select(quoteColumns)
    .from(quotes)
    .where(eq(quotes.companyId, companyId))
    .orderBy(desc(quotes.number))
    .limit(100);
  return withItems(db, rows);
}

/** The buyer's answer. Fails if the quote expired or changed since they saw it. */
export async function answerQuote(
  db: Database,
  answer: {
    id: string;
    companyId: string;
    quotedAt: Date;
    accept: boolean;
  },
): Promise<{ number: number } | null> {
  const now = new Date();
  const [quote] = await db
    .update(quotes)
    .set({
      status: answer.accept ? "accepted" : "declined",
      answeredAt: now,
    })
    .where(
      and(
        eq(quotes.id, answer.id),
        eq(quotes.companyId, answer.companyId),
        eq(quotes.status, "quoted"),
        eq(quotes.quotedAt, answer.quotedAt),
        gt(quotes.expiresAt, now),
      ),
    )
    .returning({ number: quotes.number });
  return quote ?? null;
}

// Everything below is for KorPack staff only. Check isAdmin before calling.

export type QuoteFilter = "all" | "open" | "samples";

export async function listAllQuotes(db: Database, filter: QuoteFilter) {
  const rows = await db
    .select({ ...quoteColumns, company: companies.name })
    .from(quotes)
    .innerJoin(companies, eq(companies.id, quotes.companyId))
    .where(
      filter === "open"
        ? eq(quotes.status, "requested")
        : filter === "samples"
          ? eq(quotes.includesSample, true)
          : undefined,
    )
    .orderBy(desc(quotes.number))
    .limit(200);
  return withItems(db, rows);
}

export async function getQuoteForAdmin(db: Database, id: string) {
  const rows = await db
    .select({
      ...quoteColumns,
      company: {
        id: companies.id,
        name: companies.name,
        phone: companies.phone,
        status: companies.status,
      },
      buyer: { name: users.name, email: users.email },
    })
    .from(quotes)
    .innerJoin(companies, eq(companies.id, quotes.companyId))
    .innerJoin(users, eq(users.id, quotes.userId))
    .where(eq(quotes.id, id));
  const [quote] = await withItems(db, rows);
  if (!quote) return null;
  const otherSamples = await db
    .select({ number: quotes.number, createdAt: quotes.createdAt })
    .from(quotes)
    .where(
      and(
        eq(quotes.companyId, quote.company.id),
        eq(quotes.includesSample, true),
        ne(quotes.id, id),
      ),
    )
    .orderBy(desc(quotes.number));
  return { ...quote, otherSamples };
}

/**
 * Sends KorPack's price, or replaces one the buyer has not answered. A request
 * for only a free sample kit has nothing to accept, so it is approved at once.
 */
export async function sendQuote(
  db: Database,
  id: string,
  offer: Offer,
): Promise<{ error: string } | null> {
  return db.transaction(async (tx) => {
    const [quote] = await tx
      .select({ status: quotes.status, companyId: quotes.companyId })
      .from(quotes)
      .where(eq(quotes.id, id))
      .for("update");
    if (quote?.status !== "requested" && quote?.status !== "quoted")
      return { error: "This quote has already been answered or closed." };
    const [company] = await tx
      .select({ status: companies.status })
      .from(companies)
      .where(eq(companies.id, quote.companyId));
    if (company.status !== "approved")
      return { error: "Approve the company before sending a quote." };
    const items = await tx
      .select()
      .from(quoteItems)
      .where(eq(quoteItems.quoteId, id));
    const unpriced = items.find((item) => !offer.prices.get(item.sku));
    if (unpriced) return { error: `Enter a price for ${unpriced.name}.` };
    let totalCents = offer.freightCents;
    for (const item of items) {
      const finalMills = offer.prices.get(item.sku)!;
      totalCents += lineCents(finalMills, item.quantity);
      await tx
        .update(quoteItems)
        .set({ finalMills })
        .where(and(eq(quoteItems.quoteId, id), eq(quoteItems.sku, item.sku)));
    }
    const now = new Date();
    const sampleOnly = !items.length;
    await tx
      .update(quotes)
      .set({
        status: sampleOnly ? "accepted" : "quoted",
        freightCents: offer.freightCents,
        totalCents,
        message: offer.message,
        quotedAt: now,
        expiresAt: sampleOnly ? null : offer.expiresAt,
        answeredAt: sampleOnly ? now : null,
      })
      .where(eq(quotes.id, id));
    return null;
  });
}

export async function closeQuote(db: Database, id: string) {
  await db
    .update(quotes)
    .set({ status: "closed" })
    .where(
      and(eq(quotes.id, id), inArray(quotes.status, ["requested", "quoted"])),
    );
}

export async function approveCompany(db: Database, id: string) {
  await db
    .update(companies)
    .set({ status: "approved" })
    .where(eq(companies.id, id));
}

/**
 * Rejects a company and closes its unanswered requests with a message. Returns
 * false if it was already rejected, so the buyer is only told once.
 */
export async function rejectCompany(
  db: Database,
  id: string,
  message: string,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const changed = await tx
      .update(companies)
      .set({ status: "rejected" })
      .where(and(eq(companies.id, id), ne(companies.status, "rejected")))
      .returning({ id: companies.id });
    if (!changed.length) return false;
    await tx
      .update(quotes)
      .set({ status: "closed", message })
      .where(
        and(
          eq(quotes.companyId, id),
          inArray(quotes.status, ["requested", "quoted"]),
        ),
      );
    return true;
  });
}
