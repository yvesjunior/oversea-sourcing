import { createFileRoute } from "@tanstack/react-router";

// A SUPPLIER's person brings their own contract to a dossier (2026-12-28) —
// multipart POST with `dealId`, an optional `title`, and one `file` (a PDF).
//
// Behind the supplier's guard, like everything under /api/portal: the caller
// is the suppliers they answer for and nothing else. The same function as the
// buyer's route (/api/party-contract) decides the rest — a dossier that is
// not theirs reads as one that does not exist.

const STATUS: Record<string, number> = {
  not_found: 404,
  forbidden: 403,
  mandate_first: 409,
  closed: 409,
  no_file: 400,
  too_large: 413,
  not_pdf: 415,
};

export const Route = createFileRoute("/api/portal/party-contract")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ requireSupplierSession }, { submitPartyContract }] = await Promise.all([
          import("@/server/party-guard"),
          import("@/server/party-contracts"),
        ]);
        const session = await requireSupplierSession(request.headers);
        if (!session) return Response.json({ error: "unauthorized" }, { status: 401 });

        const form = await request.formData();
        const dealId = form.get("dealId");
        if (typeof dealId !== "string" || !dealId) {
          return Response.json({ error: "not_found" }, { status: 404 });
        }
        const upload = form.get("file");
        const result = await submitPartyContract(
          {
            kind: "supplier",
            userId: session.userId,
            userName: session.userName,
            supplierIds: session.supplierIds,
            ownWorkspaceIds: session.ownWorkspaceIds,
          },
          { dealId, title: form.get("title"), upload: upload instanceof File ? upload : null },
        );
        if (!result.ok) {
          return Response.json({ error: result.reason }, { status: STATUS[result.reason] ?? 400 });
        }
        return Response.json({ contract: { id: result.contractId, number: result.number } });
      },
    },
  },
});
