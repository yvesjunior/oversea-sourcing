import { createFileRoute } from "@tanstack/react-router";

// A BUYER brings their own contract to a dossier (2026-12-28) — multipart
// POST with `dealId`, an optional `title`, and one `file` (a PDF).
//
// /api/* bypasses the root guard and the serverFn CSRF middleware, so this
// handler reads its own session: a member of the workspace the dossier
// belongs to, with a working seat. Whether the dossier is open to this, and
// whether the file is one we keep, is `submitPartyContract`'s to say — the
// supplier's route (/api/portal/party-contract) calls the same function
// behind the supplier's guard.

const STATUS: Record<string, number> = {
  not_found: 404,
  forbidden: 403,
  mandate_first: 409,
  closed: 409,
  no_file: 400,
  too_large: 413,
  not_pdf: 415,
};

export const Route = createFileRoute("/api/party-contract")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ auth, ExternalAccountError }, { requireWorkspaceRole }, { submitPartyContract }] =
          await Promise.all([
            import("@/server/auth"),
            import("@/server/workspace-guard"),
            import("@/server/party-contracts"),
          ]);
        // An external account has its own route (/api/portal/party-contract).
        // The getter refuses it by throwing: answered as any caller who is
        // not signed in to a workspace.
        let session;
        try {
          session = await auth.api.getSession({ headers: request.headers });
        } catch (error) {
          if (!(error instanceof ExternalAccountError)) throw error;
          session = null;
        }
        const caller = session ? await requireWorkspaceRole(request.headers, "viewer") : null;
        if (!caller) return Response.json({ error: "unauthorized" }, { status: 401 });

        const form = await request.formData();
        const dealId = form.get("dealId");
        if (typeof dealId !== "string" || !dealId) {
          return Response.json({ error: "not_found" }, { status: 404 });
        }
        const upload = form.get("file");
        const result = await submitPartyContract(
          {
            kind: "buyer",
            userId: caller.userId,
            userName: caller.userName,
            workspaceId: caller.workspaceId,
            workspaceRole: caller.role,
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
