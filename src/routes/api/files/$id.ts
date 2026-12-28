import { createFileRoute } from "@tanstack/react-router";

// Attachment download (E3). Own auth + tenancy: own workspace, or an employee
// with cross-workspace read (canSeeAllRequests) — mirrors the dossier rules.

export const Route = createFileRoute("/api/files/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const [
          { auth, ExternalAccountError },
          { db },
          { eq },
          schema,
          storage,
          { canSeeAllRequests },
        ] = await Promise.all([
          import("@/server/auth"),
          import("@/database"),
          import("drizzle-orm"),
          import("@/database/schema"),
          import("@/server/storage"),
          import("@/lib/roles"),
        ]);
        // An external account has its own download routes (/api/portal,
        // /api/partner). The getter refuses it by throwing: answered here as
        // "not found" — the same as any file that is not the caller's.
        let session;
        try {
          session = await auth.api.getSession({ headers: request.headers });
        } catch (error) {
          if (error instanceof ExternalAccountError) {
            return Response.json({ error: "not found" }, { status: 404 });
          }
          throw error;
        }
        const workspaceId = session?.session.activeOrganizationId;
        if (!session || !workspaceId) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }

        const row = await db.query.file.findFirst({
          where: eq(schema.file.id, params.id),
        });
        if (!row) return Response.json({ error: "not found" }, { status: 404 });

        const isOwn = row.organizationId === workspaceId;
        if (!isOwn) {
          // Cross-tenant read: staff powers only from the internal workspace.
          const { effectiveHasPermission } = await import("@/server/workspace-guard");
          if (!(await effectiveHasPermission(session, "requests.all"))) {
            return Response.json({ error: "not found" }, { status: 404 });
          }
        } else {
          // A dossier's documents sit in the buyer's workspace, and the buyer
          // reads only those shared with it (V25): the same rule the
          // Transaction Room applies, for someone holding the file's address.
          const { buyerMayReadFile } = await import("@/server/dossier");
          if (!(await buyerMayReadFile(row.id))) {
            return Response.json({ error: "not found" }, { status: 404 });
          }
          // The owning workspace reads no supplier on the pack flow before the
          // Decision Pack (owner, 2026-11-14) — and a supplier's quotation IS
          // the supplier, by name, with its price. The Documents list already
          // leaves these out (document-fns.ts); this is the same rule for
          // someone holding the file's address. Only documents attached to a
          // QUOTE: the buyer's own attachments stay theirs on either flow.
          const quoted = await db
            .select({ quoteId: schema.quote.id, requestId: schema.quote.requestId })
            .from(schema.document)
            .innerJoin(schema.quote, eq(schema.quote.id, schema.document.quoteId))
            .where(eq(schema.document.fileId, row.id));
          if (quoted.length > 0) {
            const [{ packFlowRequestIds }, { disclosedQuoteIds }] = await Promise.all([
              import("@/server/request-flow"),
              import("@/server/decision-pack"),
            ]);
            const packFlow = await packFlowRequestIds(quoted.map((q) => q.requestId));
            // …until the offer is one the buyer HAS been shown: an item of a
            // released pack, not withheld (V12). Its quotation is then part
            // of what they are deciding on.
            const disclosed = await disclosedQuoteIds(quoted.map((q) => q.quoteId));
            if (quoted.some((q) => packFlow.has(q.requestId) && !disclosed.has(q.quoteId))) {
              return Response.json({ error: "not found" }, { status: 404 });
            }
            // …and, on either flow, not before the supplier is revealed to
            // this workspace (2026-12-28): a quotation carries the company's
            // name and letterhead, so it is the name by another door. The
            // buyer is told a file exists; it opens once the mandate is signed.
            const { hiddenQuoteIds } = await import("@/server/supplier-identity");
            const hidden = await hiddenQuoteIds(
              workspaceId,
              quoted.map((q) => q.quoteId),
            );
            if (quoted.some((q) => hidden.has(q.quoteId))) {
              return Response.json({ error: "not found" }, { status: 404 });
            }
          }
        }

        // The row can outlive its bytes; the adapter says so (and logs the key)
        // BEFORE a response exists, so this is still a 404 and not a connection
        // dropped halfway through the headers.
        const bytes = await storage.openFileStream(row.storageKey);
        if (!bytes) return Response.json({ error: "not found" }, { status: 404 });

        const { Readable } = await import("node:stream");
        const stream = Readable.toWeb(bytes) as ReadableStream;
        const encodedName = encodeURIComponent(row.filename);
        return new Response(stream, {
          headers: {
            "content-type": row.mime,
            "content-length": String(row.size),
            "content-disposition": `attachment; filename*=UTF-8''${encodedName}`,
            "cache-control": "private, no-store",
          },
        });
      },
    },
  },
});
