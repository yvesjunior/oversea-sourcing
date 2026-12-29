CREATE TABLE "supplier_profile" (
	"id" text PRIMARY KEY NOT NULL,
	"supplier_id" text NOT NULL,
	"legal_name" text,
	"website" text,
	"phone" text,
	"address_line" text,
	"city" text,
	"postal_code" text,
	"country_code" text,
	"registration_number" text,
	"tax_id" text,
	"signatory_name" text,
	"signatory_title" text,
	"updated_by" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "organization_profile" ADD COLUMN "signatory_name" text;--> statement-breakpoint
ALTER TABLE "organization_profile" ADD COLUMN "signatory_title" text;--> statement-breakpoint
ALTER TABLE "supplier_profile" ADD CONSTRAINT "supplier_profile_supplier_id_supplier_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."supplier"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_profile" ADD CONSTRAINT "supplier_profile_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "supplier_profile_supplier_uq" ON "supplier_profile" USING btree ("supplier_id");