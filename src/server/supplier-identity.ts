// Who a supplier is, to a buyer — the impure side (2026-12-28). The rule and
// its vocabulary are src/lib/supplier-identity.ts.
//
// Every server function that hands a supplier to a BUYER goes through
// `buyerLens`. It answers two questions for a workspace: is this supplier
// still hidden from it, and what is it called meanwhile. There is no other
// way to get a buyer-facing name, so a new screen cannot invent its own rule.

import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import {
  assignAliasNumbers,
  identityLocale,
  signatureReveals,
  supplierAlias,
  type IdentityLocale,
} from "@/lib/supplier-identity";

/**
 * The suppliers this workspace knows by name: those of its dossiers whose
 * mandate its buyer has signed. Revealed once is revealed everywhere — the
 * same company on another request of the same workspace is named too, since
 * pretending otherwise would hide nothing.
 */
export async function revealedSupplierIds(workspaceId: string): Promise<Set<string>> {
  const rows = await db
    .select({ supplierId: schema.deal.supplierId })
    .from(schema.deal)
    .where(
      and(eq(schema.deal.organizationId, workspaceId), isNotNull(schema.deal.supplierRevealedAt)),
    );
  return new Set(rows.map((row) => row.supplierId).filter((id): id is string => id !== null));
}

/**
 * The number each of these suppliers wears on this request, assigning one to
 * any that has none — in the order given. Idempotent and safe under
 * concurrency: the request row is locked while numbers are handed out, so two
 * readers cannot give the same number to two suppliers.
 */
export async function aliasNumbers(
  requestId: string,
  supplierIds: readonly string[],
): Promise<Map<string, number>> {
  const wanted = [...new Set(supplierIds)];
  if (wanted.length === 0) return new Map();
  const read = async (executor: Pick<typeof db, "select">): Promise<Map<string, number>> => {
    const rows = await executor
      .select({
        supplierId: schema.requestSupplierAlias.supplierId,
        number: schema.requestSupplierAlias.number,
      })
      .from(schema.requestSupplierAlias)
      .where(eq(schema.requestSupplierAlias.requestId, requestId));
    return new Map(rows.map((row) => [row.supplierId, row.number]));
  };
  const known = await read(db);
  if (wanted.every((id) => known.has(id))) return known;
  return db.transaction(async (tx) => {
    const [locked] = await tx
      .select({ id: schema.request.id })
      .from(schema.request)
      .where(eq(schema.request.id, requestId))
      .for("update");
    // The request is gone: nothing to number, and nothing to show either.
    if (!locked) return known;
    const taken = await read(tx);
    const fresh = assignAliasNumbers(taken, wanted);
    if (fresh.size > 0) {
      await tx
        .insert(schema.requestSupplierAlias)
        .values([...fresh].map(([supplierId, number]) => ({ requestId, supplierId, number })));
    }
    return new Map([...taken, ...fresh]);
  });
}

/** A supplier as some row names it: on which request, which company. */
export type SupplierRef = { requestId: string | null; supplierId: string | null };

export type BuyerLens = {
  locale: IdentityLocale;
  /** Still hidden from this workspace. A row without a supplier id is hidden:
   *  nothing proves its name was ever revealed. */
  hidden(supplierId: string | null): boolean;
  /** The number it wears on that request; null when it has none (no request,
   *  or no supplier row). Only meaningful while hidden. */
  number(ref: SupplierRef): number | null;
  /** What to print: the real name once revealed, the alias before. */
  name(ref: SupplierRef, realName: string): string;
  /** Both languages — for an email. Real name twice once revealed. */
  nameBoth(ref: SupplierRef, realName: string): { fr: string; en: string };
};

/**
 * The lens a workspace reads suppliers through. `refs` are the suppliers
 * about to be shown, IN DISPLAY ORDER per request: the hidden ones among them
 * get their number here, so `name` is synchronous afterwards.
 */
export async function buyerLens(
  workspaceId: string,
  locale: string | null | undefined,
  refs: readonly SupplierRef[],
): Promise<BuyerLens> {
  const revealed = await revealedSupplierIds(workspaceId);
  const hidden = (supplierId: string | null): boolean =>
    supplierId === null || !revealed.has(supplierId);

  const byRequest = new Map<string, string[]>();
  for (const ref of refs) {
    if (!ref.requestId || !ref.supplierId || !hidden(ref.supplierId)) continue;
    const list = byRequest.get(ref.requestId) ?? [];
    list.push(ref.supplierId);
    byRequest.set(ref.requestId, list);
  }
  const numbers = new Map<string, Map<string, number>>();
  for (const [requestId, supplierIds] of byRequest) {
    numbers.set(requestId, await aliasNumbers(requestId, supplierIds));
  }
  const number = (ref: SupplierRef): number | null =>
    ref.requestId && ref.supplierId
      ? (numbers.get(ref.requestId)?.get(ref.supplierId) ?? null)
      : null;
  const lang = identityLocale(locale);
  return {
    locale: lang,
    hidden,
    number,
    name: (ref, realName) => (hidden(ref.supplierId) ? supplierAlias(number(ref), lang) : realName),
    nameBoth: (ref, realName) =>
      hidden(ref.supplierId)
        ? { fr: supplierAlias(number(ref), "fr"), en: supplierAlias(number(ref), "en") }
        : { fr: realName, en: realName },
  };
}

/**
 * REVEAL the two sides of a dossier to each other — the supplier's name to
 * the buyer, the buyer's to the supplier (decision D6, moved here from the
 * moment the dossier opens: a supplier told who the buyer is before the
 * mandate could simply write to them).
 *
 * Idempotent, and never undone. Returns whether THIS call did the revealing.
 */
export async function revealIdentities(dealId: string): Promise<boolean> {
  const [row] = await db
    .update(schema.deal)
    .set({ supplierRevealedAt: new Date() })
    .where(and(eq(schema.deal.id, dealId), isNull(schema.deal.supplierRevealedAt)))
    .returning({ organizationId: schema.deal.organizationId });
  const { discloseBuyer } = await import("@/server/dossier");
  await discloseBuyer(dealId, null);
  if (!row) return false;
  const { recordDealEvent } = await import("@/server/deals");
  await recordDealEvent(dealId, row.organizationId, "supplier.revealed");
  return true;
}

/**
 * Called after every signature, by the one function all signing paths share
 * (`syncContractStatus`): reveal when the signature that just landed is the
 * buyer's, on the mandate.
 */
export async function revealOnSignature(contractId: string): Promise<boolean> {
  const contract = await db.query.contract.findFirst({
    where: eq(schema.contract.id, contractId),
    columns: { dealId: true, type: true },
  });
  if (!contract) return false;
  const parties = await db
    .select({
      role: schema.contractParty.role,
      signatureStatus: schema.contractParty.signatureStatus,
    })
    .from(schema.contractParty)
    .where(eq(schema.contractParty.contractId, contractId));
  if (!signatureReveals(contract.type, parties)) return false;
  return revealIdentities(contract.dealId);
}

/**
 * Has the buyer of this dossier NOT signed its mandate yet? The strict,
 * per-dossier question — what gates the purchase order leaving, which names
 * the buyer to the supplier as much as the reverse.
 */
export async function dealIsHidden(dealId: string): Promise<boolean> {
  const deal = await db.query.deal.findFirst({
    where: eq(schema.deal.id, dealId),
    columns: { supplierRevealedAt: true },
  });
  return !deal || deal.supplierRevealedAt === null;
}

/**
 * Is this dossier's supplier hidden from its buyer's SCREENS? The same
 * question the lens answers for a list, for one dossier by id: hidden unless
 * revealed here, or already known to the workspace from another dossier.
 */
export async function dealIsHiddenFromBuyer(dealId: string): Promise<boolean> {
  const deal = await db.query.deal.findFirst({
    where: eq(schema.deal.id, dealId),
    columns: { supplierRevealedAt: true, supplierId: true, organizationId: true },
  });
  if (!deal) return true;
  if (deal.supplierRevealedAt !== null) return false;
  return !deal.supplierId || !(await revealedSupplierIds(deal.organizationId)).has(deal.supplierId);
}

/**
 * The offers of this workspace whose files a buyer may not open yet: those of
 * suppliers still hidden. Used by the file route and the documents list.
 */
export async function hiddenQuoteIds(
  workspaceId: string,
  quoteIds: readonly string[],
): Promise<Set<string>> {
  if (quoteIds.length === 0) return new Set();
  const revealed = await revealedSupplierIds(workspaceId);
  const rows = await db
    .select({ id: schema.quote.id, supplierId: schema.quote.supplierId })
    .from(schema.quote)
    .where(inArray(schema.quote.id, [...quoteIds]));
  return new Set(
    rows.filter((row) => row.supplierId === null || !revealed.has(row.supplierId)).map((r) => r.id),
  );
}

type DealRef = {
  requestId: string | null;
  supplierId: string | null;
  supplierName: string;
  supplierRevealedAt: Date | null;
};

/** Is this dossier's supplier hidden from the workspace reading through
 *  `lens`? Revealed on the dossier itself, or anywhere else in the workspace. */
export function dealHiddenFrom(lens: BuyerLens, deal: DealRef): boolean {
  return deal.supplierRevealedAt === null && lens.hidden(deal.supplierId);
}

/** A dossier's supplier, as its buyer may read it. */
export function dealSupplierName(lens: BuyerLens, deal: DealRef): string {
  return dealHiddenFrom(lens, deal)
    ? lens.name({ requestId: deal.requestId, supplierId: deal.supplierId }, deal.supplierName)
    : deal.supplierName;
}

/**
 * How a contract TEXT names the supplier. The mandate is signed before the
 * reveal, so while the dossier is hidden it carries the number — in the
 * contract's own language, since a contract is written once. Every other
 * contract, and a mandate drafted after the reveal, carries the name.
 */
export async function supplierForContract(
  type: string,
  locale: IdentityLocale,
  deal: DealRef & { organizationId: string },
): Promise<{ supplierName: string; supplierHidden: boolean }> {
  const named = { supplierName: deal.supplierName, supplierHidden: false };
  if (type !== "mandate_osi_client" || deal.supplierRevealedAt !== null) return named;
  // Already known to this workspace from an earlier dossier: a number would
  // hide nothing, and the buyer's screens name it.
  if (deal.supplierId && (await revealedSupplierIds(deal.organizationId)).has(deal.supplierId)) {
    return named;
  }
  const numbers =
    deal.requestId && deal.supplierId
      ? await aliasNumbers(deal.requestId, [deal.supplierId])
      : new Map<string, number>();
  const number = deal.supplierId ? (numbers.get(deal.supplierId) ?? null) : null;
  return { supplierName: supplierAlias(number, locale), supplierHidden: true };
}

// ── text already stored: events, notifications ──────────────────────────
//
// An event is written ONCE and read by staff and by the buyer alike, so it is
// stored with the real name and masked when a buyer reads it. The param that
// carries a supplier's name is called `supplier` (or `supplierName`) in every
// writer; whichever company it names is found among the workspace's own
// offers, dossiers and shortlists. A name found nowhere is hidden without a
// number: the safe reading of "I do not know who this is" is "hide it".

const NAME_KEYS = ["supplier", "supplierName"] as const;

export type StoredText = {
  /** The request the text is about, when known — it decides the number. */
  requestId: string | null;
  params: Record<string, unknown> | null;
};

/** The same params, with every supplier name a buyer may not read replaced by
 *  its alias. Order and length preserved; a row without params stays null. */
export async function maskStoredText(
  workspaceId: string,
  locale: string | null | undefined,
  rows: readonly StoredText[],
): Promise<(Record<string, unknown> | null)[]> {
  const names = new Set<string>();
  for (const row of rows) {
    for (const key of NAME_KEYS) {
      const value = row.params?.[key];
      if (typeof value === "string" && value !== "") names.add(value);
    }
  }
  if (names.size === 0) return rows.map((row) => row.params);

  const wanted = [...names];
  const [quotes, deals, matches] = await Promise.all([
    db
      .select({
        requestId: schema.quote.requestId,
        supplierId: schema.quote.supplierId,
        name: schema.quote.supplierName,
      })
      .from(schema.quote)
      .where(
        and(
          eq(schema.quote.organizationId, workspaceId),
          inArray(schema.quote.supplierName, wanted),
        ),
      ),
    db
      .select({
        requestId: schema.deal.requestId,
        supplierId: schema.deal.supplierId,
        name: schema.deal.supplierName,
      })
      .from(schema.deal)
      .where(
        and(eq(schema.deal.organizationId, workspaceId), inArray(schema.deal.supplierName, wanted)),
      ),
    db
      .select({
        requestId: schema.match.requestId,
        supplierId: schema.supplier.id,
        name: schema.supplier.name,
      })
      .from(schema.match)
      .innerJoin(schema.request, eq(schema.request.id, schema.match.requestId))
      .innerJoin(schema.supplier, eq(schema.supplier.id, schema.match.supplierId))
      .where(
        and(eq(schema.request.organizationId, workspaceId), inArray(schema.supplier.name, wanted)),
      ),
  ]);
  const onRequest = new Map<string, string>();
  const anywhere = new Map<string, string>();
  for (const row of [...quotes, ...deals, ...matches]) {
    if (!row.supplierId) continue;
    if (row.requestId) onRequest.set(`${row.requestId}\u0000${row.name}`, row.supplierId);
    if (!anywhere.has(row.name)) anywhere.set(row.name, row.supplierId);
  }
  const supplierOf = (requestId: string | null, name: string): string | null =>
    (requestId ? onRequest.get(`${requestId}\u0000${name}`) : undefined) ??
    anywhere.get(name) ??
    null;

  const refs: SupplierRef[] = [];
  for (const row of rows) {
    for (const key of NAME_KEYS) {
      const value = row.params?.[key];
      if (typeof value === "string" && value !== "") {
        refs.push({ requestId: row.requestId, supplierId: supplierOf(row.requestId, value) });
      }
    }
  }
  const lens = await buyerLens(workspaceId, locale, refs);
  return rows.map((row) => {
    if (!row.params) return row.params;
    let masked: Record<string, unknown> | null = null;
    for (const key of NAME_KEYS) {
      const value = row.params[key];
      if (typeof value !== "string" || value === "") continue;
      const ref = { requestId: row.requestId, supplierId: supplierOf(row.requestId, value) };
      masked ??= { ...row.params };
      masked[key] = lens.name(ref, value);
    }
    return masked ?? row.params;
  });
}
