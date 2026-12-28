// A party's own contract (2026-12-28) — the pure half.
//
// The owner's meeting of 2026-12-07: "allow the supplier to upload their own
// contract" and "allow the client to upload their own contract". Until now
// every contract on a dossier was OSI's text, rendered from a template. This
// is the other kind: the buyer or the supplier brings THEIR document, as a
// PDF, and the two of them sign it here — with the same signature record as
// any other contract (who, when, from where).
//
// Three rules, all decided here so they can be tested without a database:
//
//   WHEN   only once the two sides know each other. Such a contract names
//          the buyer and the supplier to each other, so it waits for the
//          step that reveals them: the buyer's signature of OSI's mandate.
//          Uploading one earlier would be the reveal by another door.
//   WHAT   one PDF. A contract is read and kept as it was signed: not an
//          image somebody can re-crop, not a text file.
//   WHO    OSI is not a party and does not review it — it goes straight to
//          the other side. OSI is told, and reads it like every contract.
//
// The writes live in src/server/party-contracts.ts.

import type { DealStatus } from "@/database/schema";

export const PARTY_CONTRACT_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const PARTY_CONTRACT_MIME = "application/pdf";
export const PARTY_CONTRACT_TITLE_MAX = 160;

/** Which side brings the document. */
export type ContractProviderSide = "buyer" | "supplier";

export type PartyContractGate =
  | "ok"
  /** The two sides are not revealed to each other yet. */
  | "mandate_first"
  /** The dossier is closed or cancelled: nothing more is signed on it. */
  | "closed";

/** May a party bring its own contract to this dossier, as things stand? */
export function partyContractGate(deal: {
  status: DealStatus;
  supplierRevealedAt: Date | string | null;
  buyerDisclosedAt: Date | string | null;
}): PartyContractGate {
  if (deal.status === "closed" || deal.status === "cancelled") return "closed";
  // BOTH directions: the supplier's name to the buyer, the buyer's to the
  // supplier. The mandate's signature sets the two together; a dossier where
  // staff disclosed only the buyer early is still not open to this.
  if (deal.supplierRevealedAt === null || deal.buyerDisclosedAt === null) return "mandate_first";
  return "ok";
}

export type PartyContractUploadRefusal = "no_file" | "too_large" | "not_pdf";

/**
 * Is this upload a PDF we keep? Decided on the bytes as well as on what the
 * browser says: a renamed file declares `application/pdf` just as well, and
 * what is stored here is what two parties will be held to.
 */
export function checkPartyContractUpload(
  file: { size: number; type: string },
  head: Uint8Array,
): "ok" | PartyContractUploadRefusal {
  if (file.size === 0) return "no_file";
  if (file.size > PARTY_CONTRACT_MAX_BYTES) return "too_large";
  if (file.type !== PARTY_CONTRACT_MIME) return "not_pdf";
  // `%PDF-`, within the first kilobyte (the format allows leading bytes).
  const text = new TextDecoder("latin1").decode(head.subarray(0, 1024));
  return text.includes("%PDF-") ? "ok" : "not_pdf";
}

/** The contract's title: what the party typed, or the file's name without
 *  its extension, or the dossier's title — never empty. */
export function partyContractTitle(raw: unknown, filename: string, dealTitle: string): string {
  const typed = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  const fromFile = filename
    .replace(/\.pdf$/i, "")
    .replace(/[_]+/g, " ")
    .trim();
  return (typed || fromFile || dealTitle).slice(0, PARTY_CONTRACT_TITLE_MAX);
}
