// A party's own contract (2026-12-28) — the writes.
//
// The buyer, or the supplier's person, uploads THEIR contract as a PDF on a
// dossier. It becomes a contract like any other — a number, two party lines,
// the permanent trail in `contract_event` — except that its document is the
// file, and that it is `sent` the moment it is uploaded: nobody at OSI drafts
// it, and nobody at OSI stands between the two parties' document and the
// other party. From there the existing signature paths apply unchanged:
// the buyer signs in the app (`signContractFn`), the supplier in the portal
// (`signAsSupplier`) or on paper recorded by staff.
//
// The rules — when, what file — are pure and live in src/lib/party-contract.ts.
// This file is the only writer, called by two routes with two guards:
// /api/party-contract (a workspace session) and /api/portal/party-contract
// (`requireSupplierSession`).

import { eq, sql } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import { onOwnSide } from "@/lib/account-types";
import { formatContractNumber } from "@/lib/contract-types";
import {
  checkPartyContractUpload,
  partyContractGate,
  partyContractTitle,
  PARTY_CONTRACT_MIME,
  type PartyContractGate,
  type PartyContractUploadRefusal,
} from "@/lib/party-contract";
import { logAudit } from "@/server/audit";

/** Who is bringing the document — what each route's guard established. */
export type ContractProvider =
  | {
      kind: "buyer";
      userId: string;
      userName: string;
      /** The workspace the caller stands in, and their role there. */
      workspaceId: string;
      workspaceRole: string;
    }
  | {
      kind: "supplier";
      userId: string;
      userName: string;
      supplierIds: readonly string[];
      ownWorkspaceIds: readonly string[];
    };

type DealRow = typeof schema.deal.$inferSelect;

/**
 * The dossier, if it is the provider's own: the buyer's workspace's, or one
 * where the supplier is one of those the account answers for. Anything else
 * reads as a dossier that does not exist.
 */
async function ownDeal(provider: ContractProvider, dealId: string): Promise<DealRow | null> {
  const deal = await db.query.deal.findFirst({ where: eq(schema.deal.id, dealId) });
  if (!deal) return null;
  if (provider.kind === "buyer") {
    return deal.organizationId === provider.workspaceId ? deal : null;
  }
  // One person, one side: on their own workspace's dossier they are the buyer.
  if (onOwnSide(provider.ownWorkspaceIds, deal.organizationId)) return null;
  return deal.supplierId !== null && provider.supplierIds.includes(deal.supplierId) ? deal : null;
}

export type PartyContractState =
  /** May the caller bring a contract now — and if not, why. */
  PartyContractGate | "not_found" | "forbidden";

/** What the dossier page shows: the form, or the reason there is none. */
export async function partyContractState(
  provider: ContractProvider,
  dealId: string,
): Promise<PartyContractState> {
  const deal = await ownDeal(provider, dealId);
  if (!deal) return "not_found";
  // A read-only seat reads the dossier and commits its workspace to nothing.
  if (provider.kind === "buyer" && provider.workspaceRole === "viewer") return "forbidden";
  return partyContractGate(deal);
}

export type SubmitPartyContractResult =
  | { ok: true; contractId: string; number: string }
  | {
      ok: false;
      reason: Exclude<PartyContractState, "ok"> | PartyContractUploadRefusal;
    };

/**
 * Take a party's PDF and make it a contract awaiting both signatures.
 *
 * The file belongs to the BUYER's workspace whoever uploaded it — every
 * contract of a dossier does, and it is what lets the buyer and staff open it
 * through /api/files; the supplier reads it through the portal's own route
 * (`contractFileForSupplier`, src/server/signatures.ts).
 */
export async function submitPartyContract(
  provider: ContractProvider,
  input: { dealId: string; title: unknown; upload: File | null },
): Promise<SubmitPartyContractResult> {
  const deal = await ownDeal(provider, input.dealId);
  if (!deal) return { ok: false, reason: "not_found" };
  if (provider.kind === "buyer" && provider.workspaceRole === "viewer") {
    return { ok: false, reason: "forbidden" };
  }
  const gate = partyContractGate(deal);
  if (gate !== "ok") return { ok: false, reason: gate };

  const upload = input.upload;
  if (!upload) return { ok: false, reason: "no_file" };
  const bytes = Buffer.from(await upload.arrayBuffer());
  const verdict = checkPartyContractUpload(upload, bytes);
  if (verdict !== "ok") return { ok: false, reason: verdict };

  const workspace = await db.query.organization.findFirst({
    where: eq(schema.organization.id, deal.organizationId),
    columns: { name: true },
  });
  const storage = await import("@/server/storage");
  const storageKey = await storage.putFile(bytes, upload.name);
  const title = partyContractTitle(input.title, upload.name, deal.title);
  const now = new Date();

  const created = await db.transaction(async (tx) => {
    const fileId = crypto.randomUUID();
    await tx.insert(schema.file).values({
      id: fileId,
      organizationId: deal.organizationId,
      storageKey,
      filename: upload.name,
      mime: PARTY_CONTRACT_MIME,
      size: upload.size,
      uploadedBy: provider.userId,
    });
    const sequence = await tx.execute<{ n: string }>(
      sql`select nextval('contract_number_seq')::text as n`,
    );
    const number = formatContractNumber(
      Number((sequence.rows as { n: string }[])[0]?.n ?? 0),
      now.getFullYear(),
    );
    const contractId = crypto.randomUUID();
    await tx.insert(schema.contract).values({
      id: contractId,
      number,
      dealId: deal.id,
      organizationId: deal.organizationId,
      type: "party_contract",
      title,
      // Never a draft: a draft is OSI's working copy, and this is not OSI's.
      status: "sent",
      sentAt: now,
      fileId,
      providedBy: provider.kind,
      createdBy: provider.userId,
      createdByName: provider.userName,
    });
    await tx.insert(schema.contractParty).values([
      {
        id: crypto.randomUUID(),
        contractId,
        role: "buyer",
        required: true,
        position: 0,
        organizationId: deal.organizationId,
        name: workspace?.name ?? "Client",
      },
      {
        id: crypto.randomUUID(),
        contractId,
        role: "supplier",
        required: true,
        position: 1,
        supplierId: deal.supplierId,
        name: deal.supplierName,
      },
    ]);
    // The permanent trail: who brought which file, and that it went out.
    await tx.insert(schema.contractEvent).values([
      {
        id: crypto.randomUUID(),
        contractId,
        type: "contract.created",
        actorId: provider.userId,
        actorName: provider.userName,
        detail: {
          type: "party_contract",
          providedBy: provider.kind,
          fileId,
          filename: upload.name,
          size: upload.size,
        },
        at: now,
      },
      {
        id: crypto.randomUUID(),
        contractId,
        type: "contract.sent",
        actorId: provider.userId,
        actorName: provider.userName,
        detail: { parties: 2, providedBy: provider.kind },
        // A millisecond later, so the two lines read in order.
        at: new Date(now.getTime() + 1),
      },
    ]);
    return { contractId, number };
  });

  const { recordDealEvent, transitionDeal } = await import("@/server/deals");
  // The dossier is in its contracting phase — unless it has already moved on.
  if (deal.status === "open") {
    await transitionDeal(deal.id, deal.organizationId, "open", "contracting");
  }
  await recordDealEvent(deal.id, deal.organizationId, "contract.provided", {
    number: created.number,
    by: provider.kind,
  });
  await logAudit({
    actorId: provider.userId,
    actorName: provider.userName,
    organizationId: deal.organizationId,
    action: "contract.provided",
    target: created.number,
    detail: { by: provider.kind, filename: upload.name },
  });
  await tellTheOthers(provider, deal, created);
  return { ok: true, ...created };
}

/**
 * The other party has something to sign; OSI has something to know about.
 * Best effort, like every notification: `notifyUser` never throws.
 */
async function tellTheOthers(
  provider: ContractProvider,
  deal: DealRow,
  contract: { contractId: string; number: string },
): Promise<void> {
  const { notifyUser, notifyStaff } = await import("@/server/notify");
  const email = {
    subjectFr: `Un contrat attend votre signature — ${contract.number}`,
    subjectEn: `A contract awaits your signature — ${contract.number}`,
    bodyFr: `Le contrat ${contract.number} a été déposé sur votre dossier OSI et attend votre signature.`,
    bodyEn: `Contract ${contract.number} was added to your OSI dossier and awaits your signature.`,
  };

  if (provider.kind === "supplier") {
    // The buyer's side: whoever made the request, as for OSI's own contracts.
    const request = deal.requestId
      ? await db.query.request.findFirst({
          where: eq(schema.request.id, deal.requestId),
          columns: { createdBy: true },
        })
      : undefined;
    if (request?.createdBy) {
      await notifyUser({
        userId: request.createdBy,
        organizationId: deal.organizationId,
        type: "contract_to_sign",
        params: { number: contract.number },
        link: `/contrats/${contract.contractId}`,
        email,
      });
    }
  } else if (deal.supplierId) {
    // The supplier's side: every person who answers for it. One with no
    // account is reached on paper, by staff — who are told just below.
    // Not the buyer's own people, should one of them also be linked to this
    // supplier: there they are the buyer, and the link below would refuse them.
    const { supplierPeopleFor } = await import("@/server/signatures");
    const people = await supplierPeopleFor(deal.supplierId, deal.organizationId);
    for (const person of people) {
      await notifyUser({
        userId: person.userId,
        type: "contract_to_sign",
        params: { number: contract.number },
        link: `/portail/contrat/${contract.contractId}`,
        email,
      });
    }
  }

  await notifyStaff("contracts", {
    type: "contract_provided",
    params: { number: contract.number },
    link: `/contrats/${contract.contractId}`,
    exceptUserId: provider.userId,
  });
}
