// The RFQ invitation link (Phase V · V15) — the rows and the token.
//
// An RFQ email carries a link. Whoever opens it controls a mailbox OSI holds
// for that supplier, and that is what vouches for the account it creates: no
// approval step, no queue (owner, 2026-10-25). It is also the only door —
// there is no supplier signup form, and `createExternalAccount` is called
// from here and nowhere else (`external-access.test.ts`).
//
// The pure rules are `src/lib/portal-invitation.ts`.

import { createHash, randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import {
  attachesBuyer,
  invitationExpiry,
  invitationOffer,
  invitationState,
  type InvitationOffer,
  type InvitationState,
} from "@/lib/portal-invitation";
import { logAudit } from "@/server/audit";
import { createExternalAccount } from "@/server/auth";
import { acceptanceGivenAtSignup, recordAcceptances } from "@/server/legal";
import type { Executor } from "@/server/requests";

/** What is stored. The token itself exists in the email and nowhere else. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Make an invitation for one RFQ email and return its token — once. The
 * caller puts it in the email it is about to send; it cannot be read back.
 * The id is for `withdrawInvitation`, should that email fail to leave.
 */
export async function issueInvitation(
  input: { quoteId: string; contactId: string | null; email: string; sentAt: Date },
  executor: Executor = db,
): Promise<{ id: string; token: string }> {
  // 32 random bytes: nobody guesses one, which is why opening the link needs
  // no password and no account.
  const token = randomBytes(32).toString("base64url");
  const id = crypto.randomUUID();
  await executor.insert(schema.rfqInvitation).values({
    id,
    quoteId: input.quoteId,
    contactId: input.contactId,
    email: input.email.trim().toLowerCase(),
    tokenHash: hashToken(token),
    expiresAt: invitationExpiry(input.sentAt),
  });
  return { id, token };
}

/** Take back an invitation whose email never left: an invitation counted as
 *  "invited" in the funnel must be one somebody could have received. */
export async function withdrawInvitation(id: string): Promise<void> {
  await db.delete(schema.rfqInvitation).where(eq(schema.rfqInvitation.id, id));
}

export type InvitationView = {
  state: InvitationState;
  /** Set when `state` is `valid`. */
  offer: InvitationOffer | null;
  /** The address is a BUYER's account (2026-12-28): the link gives that
   *  account the supplier's seat, and the form asks for the supplier terms
   *  it has never accepted. */
  buyerAccount: boolean;
  /** The address belongs to the very client this request is from: there
   *  they are the buyer, and the link is refused (`offer` is `conflict`) —
   *  one person, one side. */
  ownRequest: boolean;
  /** The supplier the link was sent to — shown so the reader knows what they
   *  are creating an account FOR. Null unless valid or used. */
  supplierName: string | null;
  /** The address the link was sent to; the account gets exactly this one. */
  email: string | null;
  /** The contact's name as OSI holds it, to prefill the form. */
  contactName: string | null;
  locale: "fr" | "en";
};

const NOTHING: InvitationView = {
  state: "unknown",
  offer: null,
  buyerAccount: false,
  ownRequest: false,
  supplierName: null,
  email: null,
  contactName: null,
  locale: "fr",
};

/**
 * Is this account a member of the workspace the request is from? Then the
 * RFQ reached the buyer themself, and a supplier's seat on it is refused:
 * one person, one side (`onOwnSide`).
 */
async function isTheClient(
  userId: string,
  workspaceId: string,
  executor: Executor = db,
): Promise<boolean> {
  const [row] = await executor
    .select({ id: schema.member.id })
    .from(schema.member)
    .where(and(eq(schema.member.userId, userId), eq(schema.member.organizationId, workspaceId)))
    .limit(1);
  return !!row;
}

async function find(token: string, executor: Executor = db) {
  const [row] = await executor
    .select({
      invitation: schema.rfqInvitation,
      supplierId: schema.quote.supplierId,
      supplierName: schema.quote.supplierName,
      workspaceId: schema.quote.organizationId,
    })
    .from(schema.rfqInvitation)
    .innerJoin(schema.quote, eq(schema.quote.id, schema.rfqInvitation.quoteId))
    .where(eq(schema.rfqInvitation.tokenHash, hashToken(token)));
  return row ?? null;
}

/**
 * What the registration page shows for this token. Tells an unknown token
 * and an expired one apart only by `state`; neither gets a supplier name or
 * an address — a wrong link must not confirm that a supplier exists.
 */
export async function viewInvitation(token: string): Promise<InvitationView> {
  const found = await find(token);
  const state = invitationState(found?.invitation ?? null, new Date());
  if (!found || state === "unknown" || state === "expired") return { ...NOTHING, state };

  const { invitation } = found;
  // The first step of the funnel (V17). Written once.
  if (!invitation.openedAt) {
    await db
      .update(schema.rfqInvitation)
      .set({ openedAt: new Date() })
      .where(
        and(eq(schema.rfqInvitation.id, invitation.id), isNull(schema.rfqInvitation.openedAt)),
      );
  }

  const contact = invitation.contactId
    ? await db.query.supplierContact.findFirst({
        where: eq(schema.supplierContact.id, invitation.contactId),
        columns: { name: true, locale: true },
      })
    : null;
  const holder = await db.query.user.findFirst({
    where: eq(schema.user.email, invitation.email),
    columns: { id: true, accountType: true, platformRole: true },
  });
  const ownRequest =
    state === "valid" && !!holder && (await isTheClient(holder.id, found.workspaceId));

  return {
    state,
    offer: state !== "valid" ? null : ownRequest ? "conflict" : invitationOffer(holder ?? null),
    buyerAccount: state === "valid" && !ownRequest && attachesBuyer(holder ?? null),
    ownRequest,
    supplierName: found.supplierName,
    email: invitation.email,
    contactName: contact?.name ?? null,
    locale: contact?.locale === "en" ? "en" : "fr",
  };
}

export type RedeemResult =
  /** `created` = a new account, sign in with the password just chosen;
   *  `attached` = an existing account — a supplier's, or a buyer's — now
   *  also answers for this supplier, sign in as usual. */
  | { ok: true; outcome: "created" | "attached"; email: string }
  | {
      ok: false;
      reason:
        | "unknown"
        | "expired"
        | "used"
        /** The address belongs to an account that may not answer for a
         *  supplier: a partner's, or OSI's staff (see `invitationOffer`). */
        | "conflict"
        /** The address belongs to the client this request is from. */
        | "own_request"
        /** The RFQ names no supplier record to answer for. */
        | "no_supplier"
        | "weak_password"
        | "name_required"
        /** The form did not send the acceptance of the documents owed. */
        | "terms_required";
    };

/**
 * Turn an invitation into access: a new supplier account, or an existing one
 * attached to this supplier.
 *
 * The invitation row is locked for the duration, so two submissions of the
 * same link make one account.
 */
export async function redeemInvitation(input: {
  token: string;
  name: string;
  password: string;
  /** What the form's reader read and accepted (2026-12-28) — asked of, and
   *  recorded for, a NEW account and a buyer's account taking a supplier's
   *  seat. A supplier account invited again has accepted already. */
  legalAccepted: string;
  legalRead: boolean;
  headers: Headers;
}): Promise<RedeemResult> {
  return db.transaction(async (tx): Promise<RedeemResult> => {
    const hash = hashToken(input.token);
    const [invitation] = await tx
      .select()
      .from(schema.rfqInvitation)
      .where(eq(schema.rfqInvitation.tokenHash, hash))
      .for("update");
    const state = invitationState(invitation ?? null, new Date());
    if (!invitation || state !== "valid") {
      return { ok: false, reason: state === "valid" ? "unknown" : state };
    }

    const [quote] = await tx
      .select({
        supplierId: schema.quote.supplierId,
        supplierName: schema.quote.supplierName,
        workspaceId: schema.quote.organizationId,
      })
      .from(schema.quote)
      .where(eq(schema.quote.id, invitation.quoteId));
    if (!quote?.supplierId) return { ok: false, reason: "no_supplier" };

    const [holder] = await tx
      .select({
        id: schema.user.id,
        accountType: schema.user.accountType,
        platformRole: schema.user.platformRole,
        name: schema.user.name,
        locale: schema.user.locale,
      })
      .from(schema.user)
      .where(eq(schema.user.email, invitation.email));
    const offer = invitationOffer(holder ?? null);
    if (offer === "conflict") return { ok: false, reason: "conflict" };
    if (holder && (await isTheClient(holder.id, quote.workspaceId, tx))) {
      return { ok: false, reason: "own_request" };
    }
    const buyerAccount = attachesBuyer(holder ?? null);

    let userId: string;
    let userName: string;
    if (offer === "attach") {
      // Same address, already an account: reaching this link proves the same
      // mailbox the account was made from. No second account.
      userId = holder!.id;
      userName = holder!.name;
      if (buyerAccount) {
        // A buyer's account has accepted the client terms, never the
        // supplier's. No seat without them, at the versions published now.
        const owed = await acceptanceGivenAtSignup("supplier", input.legalAccepted);
        if (!owed) return { ok: false, reason: "terms_required" };
        await recordAcceptances({
          userId,
          userName,
          refs: owed,
          locale: holder!.locale === "en" ? "en" : "fr",
          source: "signup",
          readToEnd: input.legalRead,
          headers: input.headers,
        });
      }
    } else {
      const name = input.name.trim();
      if (name.length < 2) return { ok: false, reason: "name_required" };
      const contact = invitation.contactId
        ? await tx.query.supplierContact.findFirst({
            where: eq(schema.supplierContact.id, invitation.contactId),
            columns: { locale: true },
          })
        : null;
      // Read and accept: no account without the acceptance of what a
      // supplier's person owes, at the versions published now.
      const owed = await acceptanceGivenAtSignup("supplier", input.legalAccepted);
      if (!owed) return { ok: false, reason: "terms_required" };
      const locale = contact?.locale === "en" ? "en" : "fr";
      const created = await createExternalAccount({
        email: invitation.email,
        name,
        password: input.password,
        accountType: "supplier",
        locale,
      });
      if (!created.ok) {
        // `email_taken` cannot happen under the lock unless a customer signed
        // up with this address in the same instant — which is the conflict.
        return {
          ok: false,
          reason: created.reason === "weak_password" ? "weak_password" : "conflict",
        };
      }
      userId = created.userId;
      userName = name;
      await recordAcceptances({
        userId,
        userName,
        refs: owed,
        locale,
        source: "signup",
        readToEnd: input.legalRead,
        headers: input.headers,
      });
    }

    await tx
      .insert(schema.supplierUser)
      .values({ id: crypto.randomUUID(), userId, supplierId: quote.supplierId })
      .onConflictDoNothing();
    await tx
      .update(schema.rfqInvitation)
      .set({ registeredUserId: userId, registeredAt: new Date() })
      .where(eq(schema.rfqInvitation.id, invitation.id));

    await logAudit({
      actorId: userId,
      actorName: userName,
      action: offer === "attach" ? "supplier.account_attached" : "supplier.account_created",
      target: quote.supplierName,
      detail: {
        supplierId: quote.supplierId,
        quoteId: invitation.quoteId,
        ...(buyerAccount ? { buyerAccount: true } : {}),
      },
    });
    return {
      ok: true,
      outcome: offer === "attach" ? "attached" : "created",
      email: invitation.email,
    };
  });
}
