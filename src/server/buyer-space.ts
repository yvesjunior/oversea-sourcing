// A supplier's person opens a buyer space (2026-12-28).
//
// The owner's meeting of 2026-12-07: one address for both portals. The other
// direction — a buyer given a supplier's seat — is the RFQ link
// (src/server/portal-invitations.ts). This one starts in the portal: the
// account becomes a WORKSPACE account, gets the workspace and the trial plan
// every new buyer gets, and KEEPS its supplier links, so the portal stays
// open to it beside the app (`canAnswerForSupplier`).
//
// It is the one place an account's type changes. `/update-user` still refuses
// (src/server/auth.ts): nobody renames themselves a customer by posting a
// field — this asks for the client terms first, and writes the journal.

import { and, eq } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import { logAudit } from "@/server/audit";
import { secondaryStorage } from "@/server/kv";
import { acceptanceGivenAtSignup, recordAcceptances } from "@/server/legal";
import { companyNameTaken, provisionWorkspace } from "@/server/workspace-provision";

export type OpenBuyerSpaceResult =
  | { ok: true; workspaceId: string }
  | {
      ok: false;
      reason:
        /** Not a supplier account: a buyer already has a space. */
        | "not_supplier"
        | "company_name_required"
        | "company_name_taken"
        /** The form did not send the acceptance of the documents a buyer owes. */
        | "terms_required";
    };

export async function openBuyerSpace(input: {
  userId: string;
  kind: "individual" | "organization";
  companyName: string;
  legalAccepted: string;
  legalRead: boolean;
  headers: Headers;
}): Promise<OpenBuyerSpaceResult> {
  const account = await db.query.user.findFirst({ where: eq(schema.user.id, input.userId) });
  if (!account || account.accountType !== "supplier") return { ok: false, reason: "not_supplier" };

  const companyName = input.companyName.trim();
  if (input.kind === "organization") {
    if (companyName.length < 2) return { ok: false, reason: "company_name_required" };
    if (await companyNameTaken(companyName)) return { ok: false, reason: "company_name_taken" };
  }
  // Read and accept, as at sign-up: no buyer space without the documents a
  // buyer owes, at the versions published now.
  const owed = await acceptanceGivenAtSignup("buyer", input.legalAccepted);
  if (!owed) return { ok: false, reason: "terms_required" };

  // The type first, and only if it is still a supplier's: two submissions of
  // the form make one workspace.
  const [changed] = await db
    .update(schema.user)
    .set({
      accountType: input.kind,
      companyName: input.kind === "organization" ? companyName : null,
      updatedAt: new Date(),
    })
    .where(and(eq(schema.user.id, account.id), eq(schema.user.accountType, "supplier")))
    .returning({ id: schema.user.id });
  if (!changed) return { ok: false, reason: "not_supplier" };

  const workspaceId = await provisionWorkspace(account, {
    organisation: input.kind === "organization",
    companyName,
  });
  // The sessions this person has open stood in no workspace: they stand in
  // the new one from the next request on. The copies better-auth caches in
  // Redis still say "supplier account, no workspace" — purged, or the app
  // would keep refusing this person until the cache expired (the same
  // mechanics as `requireWorkspaceRole`'s self-heal).
  const sessions = await db
    .update(schema.session)
    .set({ activeOrganizationId: workspaceId })
    .where(eq(schema.session.userId, account.id))
    .returning({ token: schema.session.token });
  if (secondaryStorage) {
    for (const session of sessions) await secondaryStorage.delete(session.token);
  }

  await recordAcceptances({
    userId: account.id,
    userName: account.name,
    refs: owed,
    locale: account.locale,
    source: "signup",
    readToEnd: input.legalRead,
    headers: input.headers,
  });
  await logAudit({
    actorId: account.id,
    actorName: account.name,
    organizationId: workspaceId,
    action: "account.buyer_space_opened",
    target: account.email,
    detail: { accountType: input.kind, from: "supplier" },
  });
  return { ok: true, workspaceId };
}
