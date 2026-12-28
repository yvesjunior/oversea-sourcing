CREATE TABLE "request_supplier_alias" (
	"request_id" text NOT NULL,
	"supplier_id" text NOT NULL,
	"number" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "request_supplier_alias_request_id_supplier_id_pk" PRIMARY KEY("request_id","supplier_id")
);
--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "supplier_revealed_at" timestamp;--> statement-breakpoint
ALTER TABLE "request_supplier_alias" ADD CONSTRAINT "request_supplier_alias_request_id_request_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "request_supplier_alias_number_uq" ON "request_supplier_alias" USING btree ("request_id","number");--> statement-breakpoint
-- A dossier whose buyer had already signed the OSI mandate: the supplier's
-- name is known to them, and stays known. Every other dossier starts hidden.
UPDATE "deal" d SET "supplier_revealed_at" = s."signed_at" FROM (
	SELECT c."deal_id", min(p."signed_at") AS "signed_at"
	FROM "contract" c JOIN "contract_party" p ON p."contract_id" = c."id"
	WHERE c."type" = 'mandate_osi_client' AND p."role" = 'buyer' AND p."signature_status" = 'signed'
	GROUP BY c."deal_id"
) s WHERE s."deal_id" = d."id";
