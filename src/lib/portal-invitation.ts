// The RFQ invitation link (Phase V · V15) — the pure half.
//
// What an invitation is worth at a given instant, and where its link points.
// The rows and the token live in `src/server/portal-invitations.ts`.

import { canAnswerForSupplier } from "@/lib/account-types";

/** How long a link registers someone. An RFQ window is days; the link
 *  outlives it on purpose — a supplier who answers by email first may still
 *  come back to open an account and see what became of their offer. */
export const INVITATION_TTL_DAYS = 30;

export function invitationExpiry(sentAt: Date): Date {
  return new Date(sentAt.getTime() + INVITATION_TTL_DAYS * 24 * 3_600_000);
}

/** Where the link in the email leads. The token is the last path segment and
 *  nothing else is in the URL — no supplier, no request, no email address. */
export function registrationPath(token: string): string {
  return `/portail/inscription/${token}`;
}

export type InvitationState =
  /** No row has this token. Said the same way as "expired" to the reader: a
   *  link that does not work, and the way to sign in. */
  | "unknown"
  | "expired"
  /** It already made, or was attached to, an account. */
  | "used"
  | "valid";

/**
 * `used` wins over `expired`: someone who registered through the link and
 * comes back to it a year later should be told they have an account, not
 * that a deadline passed.
 */
export function invitationState(
  invitation: { expiresAt: Date; registeredUserId: string | null } | null,
  now: Date,
): InvitationState {
  if (!invitation) return "unknown";
  if (invitation.registeredUserId) return "used";
  return invitation.expiresAt.getTime() <= now.getTime() ? "expired" : "valid";
}

/**
 * What a VALID link offers, given who already holds its email address.
 *
 *   register   nobody does: the form creates an account of the link's kind.
 *   attach     an account that may hold this link does — no second account
 *              ("linked, not duplicated"). For an RFQ link that is a supplier
 *              account, invited again or by another request, AND a buyer's
 *              account (2026-12-28): one address serves both sides, and the
 *              buyer finds the supplier's space beside their own.
 *   conflict   an account that may not: the other external kind's, or OSI's
 *              staff. A Partner Hub link stays strict — a buyer's address
 *              invited as a partner is a conflict. OSI has to write to
 *              another address.
 *
 * `kind` is the kind of account the link makes: `supplier` for an RFQ link
 * (V15), `partner` for a Partner Hub link (V23).
 */
export type InvitationOffer = "register" | "attach" | "conflict";

/** Whoever already holds the address a link was sent to. */
export type AddressHolder = {
  accountType: string | null | undefined;
  platformRole?: string | null | undefined;
};

export function invitationOffer(
  holder: AddressHolder | null | undefined,
  kind: "supplier" | "partner" = "supplier",
): InvitationOffer {
  if (!holder) return "register";
  if (holder.accountType === kind) return "attach";
  if (kind === "supplier" && canAnswerForSupplier(holder)) return "attach";
  return "conflict";
}

/** Is the holder a BUYER's account being given a supplier's seat? Such an
 *  account has never accepted the supplier terms: the form asks. */
export function attachesBuyer(holder: AddressHolder | null | undefined): boolean {
  return !!holder && holder.accountType !== "supplier" && invitationOffer(holder) === "attach";
}

/** Where a Partner Hub invitation leads (V23) — the token and nothing else. */
export function partnerRegistrationPath(token: string): string {
  return `/partenaires/inscription/${token}`;
}
