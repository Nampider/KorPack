CREATE TABLE "price_tiers" (
	"sku" text NOT NULL,
	"min_qty" integer NOT NULL,
	"unit_price_mills" integer NOT NULL,
	CONSTRAINT "price_tiers_sku_min_qty_pk" PRIMARY KEY("sku","min_qty"),
	CONSTRAINT "price_tiers_min_qty_positive" CHECK ("price_tiers"."min_qty" > 0),
	CONSTRAINT "price_tiers_price_positive" CHECK ("price_tiers"."unit_price_mills" > 0)
);
--> statement-breakpoint
CREATE TABLE "products" (
	"sku" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"short_name" text NOT NULL,
	"category" text NOT NULL,
	"material" text NOT NULL,
	"neck" text NOT NULL,
	"capacity" text NOT NULL,
	"moq" integer NOT NULL,
	"case_qty" integer NOT NULL,
	"pallet_cases" integer NOT NULL,
	"lead_time" text NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"badge" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_moq_positive" CHECK ("products"."moq" > 0),
	CONSTRAINT "products_case_qty_positive" CHECK ("products"."case_qty" > 0),
	CONSTRAINT "products_pallet_cases_positive" CHECK ("products"."pallet_cases" > 0)
);
--> statement-breakpoint
ALTER TABLE "price_tiers" ADD CONSTRAINT "price_tiers_sku_products_sku_fk" FOREIGN KEY ("sku") REFERENCES "public"."products"("sku") ON DELETE cascade ON UPDATE cascade;