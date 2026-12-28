CREATE TABLE "legal_acceptance" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"document_key" text NOT NULL,
	"version" integer NOT NULL,
	"locale" text NOT NULL,
	"source" text NOT NULL,
	"read_to_end" boolean DEFAULT false NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"accepted_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "legal_draft" (
	"document_key" text PRIMARY KEY NOT NULL,
	"title_fr" text NOT NULL,
	"title_en" text NOT NULL,
	"body_fr" text NOT NULL,
	"body_en" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by_id" text,
	"updated_by_name" text
);
--> statement-breakpoint
CREATE TABLE "legal_version" (
	"id" text PRIMARY KEY NOT NULL,
	"document_key" text NOT NULL,
	"version" integer NOT NULL,
	"title_fr" text NOT NULL,
	"title_en" text NOT NULL,
	"body_fr" text NOT NULL,
	"body_en" text NOT NULL,
	"acceptance_floor" integer NOT NULL,
	"note" text,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"published_by_id" text,
	"published_by_name" text
);
--> statement-breakpoint
ALTER TABLE "legal_acceptance" ADD CONSTRAINT "legal_acceptance_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "legal_acceptance_user_document_version_uq" ON "legal_acceptance" USING btree ("user_id","document_key","version");--> statement-breakpoint
CREATE UNIQUE INDEX "legal_version_document_version_uq" ON "legal_version" USING btree ("document_key","version");