import { sql } from "drizzle-orm";
import { companyStatuses } from "../lib/company";
import { quoteStatuses } from "../lib/quote";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const products = pgTable(
  "products",
  {
    sku: text().primaryKey(),
    name: text().notNull(),
    shortName: text("short_name").notNull(),
    category: text().notNull(),
    material: text().notNull(),
    neck: text().notNull(),
    capacity: text().notNull(),
    moq: integer().notNull(),
    caseQty: integer("case_qty").notNull(),
    palletCases: integer("pallet_cases").notNull(),
    leadTime: text("lead_time").notNull(),
    featured: boolean().notNull().default(false),
    badge: text().notNull().default(""),
    description: text().notNull().default(""),
    /** File name in public/products, without .svg */
    image: text().notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    /** Set to false to hide an item without deleting it. */
    active: boolean().notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check("products_moq_positive", sql`${table.moq} > 0`),
    check("products_case_qty_positive", sql`${table.caseQty} > 0`),
    check("products_pallet_cases_positive", sql`${table.palletCases} > 0`),
  ],
);

export const priceTiers = pgTable(
  "price_tiers",
  {
    sku: text()
      .notNull()
      .references(() => products.sku, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    /** The tier applies from this quantity up to the next tier. */
    minQty: integer("min_qty").notNull(),
    /** Whole thousandths of a US dollar: 145 means $0.145. */
    unitPriceMills: integer("unit_price_mills").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.sku, table.minQty] }),
    check("price_tiers_min_qty_positive", sql`${table.minQty} > 0`),
    check("price_tiers_price_positive", sql`${table.unitPriceMills} > 0`),
  ],
);

export const companyStatus = pgEnum("company_status", companyStatuses);

export const companies = pgTable("companies", {
  id: uuid().primaryKey().defaultRandom(),
  /** Not unique: two buyers may type the same name. Check before approving. */
  name: text().notNull(),
  phone: text().notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  status: companyStatus().notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** Buyers. Auth0 holds their passwords; we never see them. */
export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  auth0Id: text("auth0_id").notNull().unique(),
  email: text().notNull(),
  name: text().notNull(),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const quoteStatus = pgEnum("quote_status", quoteStatuses);

export const quotes = pgTable(
  "quotes",
  {
    id: uuid().primaryKey(),
    /** The number people see, such as Q-1001. */
    number: integer()
      .notNull()
      .unique()
      .generatedAlwaysAsIdentity({ startWith: 1001 }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    status: quoteStatus().notNull().default("requested"),
    /** Marks everyone who asked for a free sample kit. */
    includesSample: boolean("includes_sample").notNull().default(false),
    deliveryAddress: text("delivery_address").notNull(),
    notes: text().notNull().default(""),
    /** Which KorPack company sells, so Korean sales can be added later. */
    sellingCompany: text("selling_company").notNull().default("US"),
    currency: text().notNull().default("USD"),
    freightCents: bigint("freight_cents", { mode: "number" }),
    totalCents: bigint("total_cents", { mode: "number" }),
    /** KorPack's message to the buyer. */
    message: text().notNull().default(""),
    quotedAt: timestamp("quoted_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("quotes_company_id").on(table.companyId),
    check(
      "quotes_priced_when_sent",
      sql`${table.status} not in ('quoted', 'accepted') or (${table.totalCents} is not null and ${table.freightCents} is not null)`,
    ),
  ],
);

/** A copy of each item as requested, so later catalog edits change nothing. */
export const quoteItems = pgTable(
  "quote_items",
  {
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => quotes.id, { onDelete: "cascade" }),
    sku: text().notNull(),
    name: text().notNull(),
    quantity: integer().notNull(),
    estimateMills: integer("estimate_mills").notNull(),
    finalMills: integer("final_mills"),
    position: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.quoteId, table.sku] }),
    check("quote_items_quantity_positive", sql`${table.quantity} > 0`),
  ],
);

/** Private messages to KorPack from signed-in buyers. */
export const messages = pgTable(
  "messages",
  {
    id: uuid().primaryKey().defaultRandom(),
    company: text().notNull(),
    email: text().notNull(),
    message: text().notNull(),
    /** The sender's Auth0 ID. They may not have a company or user record yet. */
    sender: text().notNull(),
    /** Null while the message is waiting for KorPack. */
    doneAt: timestamp("done_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("messages_created_at").on(table.createdAt)],
);

/** Recent "Resend email" clicks, kept for an hour to limit repeats. */
export const verificationEmails = pgTable(
  "verification_emails",
  {
    id: uuid().primaryKey().defaultRandom(),
    auth0Id: text("auth0_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("verification_emails_auth0_id").on(table.auth0Id)],
);
