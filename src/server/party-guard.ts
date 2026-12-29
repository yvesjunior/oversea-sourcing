// The guards of the EXTERNAL accounts (Phase V · V03).
//
// A supplier's or a partner's person is not a workspace member. Everything
// else in the product asks "which workspace is this session in?"; these
// sessions answer "none", and `auth.api.getSession` therefore refuses them
// outright (src/server/auth.ts). The functions written FOR them come through
// here instead.
//
// What a guard here returns is the caller's whole authority. For a supplier:
// the ids of the suppliers they answer for (`supplier_user`). Every portal
// query must be filtered by those ids — there is no workspace to fall back on,
// and no "staff" exception: staff act for suppliers through their own tools.

import { eq } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import { canAnswerForSupplier, externalKind } from "@/lib/account-types";
import { getAnySession } from "@/server/auth";

export type SupplierSession = {
  userId: string;
  userName: string;
  email: string;
  /** Preferred language of the account ("fr" | "en"). */
  locale: string;
  /** The suppliers this account answers for. Never empty: an account linked
   *  to no supplier has no session here at all. */
  supplierIds: string[];
  /** The workspaces this account is a member of — none for a pure supplier
   *  account. What belongs to one of them is NOT this session's to touch:
   *  there the account is the buyer (`onOwnSide`, one person, one side). */
  ownWorkspaceIds: string[];
};

/**
 * The account behind this request, as a supplier's person — or null.
 *
 * Since 2026-12-28 that is a supplier account OR a buyer's account that holds
 * a supplier link (one address, both sides — `canAnswerForSupplier`). What
 * this returns is the same for both, and is all either of them has here: the
 * suppliers they answer for. A buyer in this seat brings nothing of their
 * workspace with them.
 *
 * Null — never a throw, never an empty `supplierIds` — for anyone else: an
 * anonymous caller, an account linked to no supplier (every buyer until an
 * RFQ link says otherwise), a staff member, a partner, and an account whose
 * link was removed. Callers refuse on null; a guard that returned "a supplier with no
 * suppliers" would invite a query filtered by an empty list, and an empty
 * `IN ()` is exactly the kind of filter that gets "optimised" into no filter.
 */
export async function requireSupplierSession(headers: Headers): Promise<SupplierSession | null> {
  const session = await getAnySession(headers);
  if (!session) return null;
  const account = session.user as {
    accountType?: string;
    platformRole?: string | null;
    locale?: string;
  };
  if (!canAnswerForSupplier(account)) return null;

  const links = await db
    .select({ supplierId: schema.supplierUser.supplierId })
    .from(schema.supplierUser)
    .where(eq(schema.supplierUser.userId, session.user.id));
  if (links.length === 0) return null;

  const memberships = await db
    .select({ workspaceId: schema.member.organizationId })
    .from(schema.member)
    .where(eq(schema.member.userId, session.user.id));

  return {
    userId: session.user.id,
    userName: session.user.name,
    email: session.user.email,
    locale: account.locale ?? "fr",
    supplierIds: links.map((link) => link.supplierId),
    ownWorkspaceIds: memberships.map((row) => row.workspaceId),
  };
}

export type PartnerSession = {
  userId: string;
  userName: string;
  locale: string;
  /** The partners this account answers for. Never empty. */
  partnerIds: string[];
};

/**
 * The partner account behind this request, or null.
 *
 * The supplier guard's counterpart, and deliberately a SEPARATE function
 * rather than one guard with a flag: a partner's need-to-know is not a
 * supplier's (V23), and a guard that answered for both would invite code
 * that treats them alike. Null for anyone who is not a partner account
 * linked to at least one partner (`partner_user`, V21) — never an empty
 * `partnerIds`, for the reason given above.
 */
export async function requirePartnerSession(headers: Headers): Promise<PartnerSession | null> {
  const session = await getAnySession(headers);
  if (!session) return null;
  const account = session.user as { accountType?: string; locale?: string };
  if (externalKind(account.accountType) !== "partner") return null;

  const links = await db
    .select({ partnerId: schema.partnerUser.partnerId })
    .from(schema.partnerUser)
    .where(eq(schema.partnerUser.userId, session.user.id));
  if (links.length === 0) return null;

  return {
    userId: session.user.id,
    userName: session.user.name,
    locale: account.locale ?? "en",
    partnerIds: links.map((link) => link.partnerId),
  };
}
