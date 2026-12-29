CREATE SEQUENCE "public"."invoice_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "commission_bracket" (
	"id" text PRIMARY KEY NOT NULL,
	"from_cents" bigint NOT NULL,
	"rate_bps" integer NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invoice" (
	"id" text PRIMARY KEY NOT NULL,
	"number" text NOT NULL,
	"deal_id" text,
	"organization_id" text,
	"status" text DEFAULT 'issued' NOT NULL,
	"currency" text NOT NULL,
	"amount_cents" bigint NOT NULL,
	"snapshot" jsonb NOT NULL,
	"issued_at" timestamp DEFAULT now() NOT NULL,
	"issued_by" text,
	"issued_by_name" text NOT NULL,
	"voided_at" timestamp,
	"voided_by_name" text,
	"void_reason" text
);
--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "units_ordered" double precision;--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "units_confirmed_at" timestamp;--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "units_confirmed_by_name" text;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_deal_id_deal_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."deal"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_issued_by_user_id_fk" FOREIGN KEY ("issued_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "commission_bracket_from_uq" ON "commission_bracket" USING btree ("from_cents");--> statement-breakpoint
CREATE UNIQUE INDEX "invoice_number_uq" ON "invoice" USING btree ("number");--> statement-breakpoint
CREATE INDEX "invoice_deal_idx" ON "invoice" USING btree ("deal_id");--> statement-breakpoint
CREATE INDEX "invoice_org_idx" ON "invoice" USING btree ("organization_id");--> statement-breakpoint
-- The single rate (`fee.rate_bps`, read by nothing) becomes the grid's first
-- bracket when someone had set it; then the key goes: the registry no longer
-- knows it. No row = the default grid, one bracket at 3 %.
INSERT INTO "commission_bracket" ("id", "from_cents", "rate_bps")
SELECT gen_random_uuid()::text, 0, ("value" #>> '{}')::integer
FROM "platform_setting"
WHERE "key" = 'fee.rate_bps'
  AND jsonb_typeof("value") = 'number'
  AND ("value" #>> '{}') ~ '^[0-9]+$'
  AND ("value" #>> '{}')::integer BETWEEN 0 AND 2000;--> statement-breakpoint
DELETE FROM "platform_setting" WHERE "key" = 'fee.rate_bps';
