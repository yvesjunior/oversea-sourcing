import { createFileRoute } from "@tanstack/react-router";

// An invoice as a PDF (2026-12-28) — GET ?id=<invoice id>.
//
// /api/* bypasses the root guard, so this handler reads its own session: a
// member of the workspace the invoice was issued to, or OSI's staff. An
// external account (a supplier, a partner) is answered as anyone who is not
// signed in to a workspace — it never reads what OSI charges its client.
// Somebody else's invoice and one that does not exist are the same 404.

export const Route = createFileRoute("/api/invoice-pdf")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ auth, ExternalAccountError }, { feeReader, invoiceFor }, { invoicePdf }] =
          await Promise.all([
            import("@/server/auth"),
            import("@/server/commission"),
            import("@/server/invoice-pdf"),
          ]);
        // The getter refuses an external account by throwing: answered as any
        // caller who is not signed in to a workspace.
        let session;
        try {
          session = await auth.api.getSession({ headers: request.headers });
        } catch (error) {
          if (!(error instanceof ExternalAccountError)) throw error;
          session = null;
        }
        const reader = session ? await feeReader(request.headers) : null;
        if (!reader) return Response.json({ error: "unauthorized" }, { status: 401 });

        const url = new URL(request.url);
        const id = url.searchParams.get("id") ?? "";
        const row = id.length > 0 && id.length <= 100 ? await invoiceFor(reader, id) : null;
        if (!row) return Response.json({ error: "not_found" }, { status: 404 });

        const bytes = await invoicePdf(
          {
            number: row.number,
            issuedAt: row.issuedAt,
            currency: row.currency,
            amountCents: row.amountCents,
            status: row.status,
            voidReason: row.voidReason,
            snapshot: row.snapshot,
          },
          url.searchParams.get("lang") === "en" ? "en" : "fr",
        );
        return new Response(bytes as BodyInit, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="${row.number}.pdf"`,
            "Cache-Control": "private, no-store",
          },
        });
      },
    },
  },
});
