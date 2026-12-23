CREATE TYPE "public"."quote_status" AS ENUM('requested', 'quoted', 'accepted', 'declined', 'closed');--> statement-breakpoint
CREATE TABLE "quote_items" (
	"quote_id" uuid NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"quantity" integer NOT NULL,
	"estimate_mills" integer NOT NULL,
	"final_mills" integer,
	"position" integer NOT NULL,
	CONSTRAINT "quote_items_quote_id_sku_pk" PRIMARY KEY("quote_id","sku"),
	CONSTRAINT "quote_items_quantity_positive" CHECK ("quote_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "quotes_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"company_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "quote_status" DEFAULT 'requested' NOT NULL,
	"includes_sample" boolean DEFAULT false NOT NULL,
	"delivery_address" text NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"selling_company" text DEFAULT 'US' NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"freight_cents" bigint,
	"total_cents" bigint,
	"message" text DEFAULT '' NOT NULL,
	"quoted_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"answered_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotes_number_unique" UNIQUE("number"),
	CONSTRAINT "quotes_priced_when_sent" CHECK ("quotes"."status" not in ('quoted', 'accepted') or ("quotes"."total_cents" is not null and "quotes"."freight_cents" is not null))
);
--> statement-breakpoint
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_quote_id_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "quotes_company_id" ON "quotes" USING btree ("company_id");