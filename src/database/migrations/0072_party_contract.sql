ALTER TABLE "contract" ADD COLUMN "file_id" text;--> statement-breakpoint
ALTER TABLE "contract" ADD COLUMN "provided_by" text;--> statement-breakpoint
ALTER TABLE "contract" ADD CONSTRAINT "contract_file_id_file_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."file"("id") ON DELETE set null ON UPDATE no action;