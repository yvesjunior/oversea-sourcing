// OSI's commission — the impure side (2026-12-28). The rule itself is
// src/lib/commission.ts; this file reads the grid, the dossier and the pack,
// and writes the three things staff decide: the grid, the units ordered, the
// invoice.
//
// Who reads what:
//  • the BUYER's workspace reads the statement and the invoice of its own
//    dossiers, and changes nothing;
//  • STAFF holding `deals` confirm the units; staff holding `finance` issue
//    and void invoices; the grid is `settings` (src/lib/commission-fns.ts);
//  • a supplier's or a partner's account never reaches this file: it has no
//    workspace session, and no portal function imports it.

import { and, desc, eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import {
  buildStatement,
  effectiveGrid,
  gridProblem,
  invoiceNumber,
  missingInvoiceParty,
  sortGrid,
  suggestUnits,
  validUnits,
  type CommissionBracket,
  type FeeStatement,
  type GridProblem,
  type InvoiceParty,
  type InvoiceSnapshot,
  type LandedPart,
} from "@/lib/commission";
import { toCompanyDetails } from "@/lib/company-details";
import { knownUnitCostOf } from "@/lib/pack-explain";
import { logAudit } from "@/server/audit";
import { getSetting } from "@/server/platform-settings";

// ── The grid ────────────────────────────────────────────────────────────────

/** The brackets in force, sorted. An empty or unsound table reads as the
 *  default: a commission always has an answer. */
export async function loadGrid(): Promise<CommissionBracket[]> {
  const rows = await db.select().from(schema.commissionBracket);
  return effectiveGrid(rows.map((row) => ({ fromCents: row.fromCents, rateBps: row.rateBps })));
}

export type GridView = {
  grid: CommissionBracket[];
  /** Null while the table has never been written: the default applies. */
  updatedAt: string | null;
};

export async function readGrid(): Promise<GridView> {
  const rows = await db.select().from(schema.commissionBracket);
  const latest = rows.reduce<Date | null>(
    (max, row) => (max === null || row.updatedAt > max ? row.updatedAt : max),
    null,
  );
  return {
    grid: effectiveGrid(rows.map((row) => ({ fromCents: row.fromCents, rateBps: row.rateBps }))),
    updatedAt: latest ? latest.toISOString() : null,
  };
}

export type SaveGridResult = { ok: true } | { ok: false; problem: GridProblem };

/** Replace the whole grid. Refused, not repaired, when it is unsound. */
export async function saveGrid(
  grid: readonly CommissionBracket[],
  actor: { userId: string; userName: string },
): Promise<SaveGridResult> {
  const problem = gridProblem(grid);
  if (problem) return { ok: false, problem };
  const next = sortGrid(grid);
  const previous = await loadGrid();
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.delete(schema.commissionBracket);
    await tx.insert(schema.commissionBracket).values(
      next.map((bracket) => ({
        id: crypto.randomUUID(),
        fromCents: bracket.fromCents,
        rateBps: bracket.rateBps,
        updatedAt: now,
      })),
    );
  });
  if (JSON.stringify(previous) !== JSON.stringify(next)) {
    await logAudit({
      actorId: actor.userId,
      actorName: actor.userName,
      action: "commission_grid.updated",
      target: `${next.length}`,
      detail: { from: previous, to: next },
    });
  }
  return { ok: true };
}

// ── The statement ───────────────────────────────────────────────────────────

export type FeeReader = {
  userId: string;
  userName: string;
  workspaceId: string;
  /** Holds `deals` in the internal workspace: reads every dossier, confirms units. */
  staff: boolean;
  /** Holds `finance` in the internal workspace: issues and voids invoices. */
  finance: boolean;
};

/** The caller as the commission sees them. Null = no workspace session.
 *  Staff powers count only from the internal workspace: that is what
 *  `effectiveHasPermission` checks. */
export async function feeReader(headers: Headers): Promise<FeeReader | null> {
  const [{ requireWorkspaceRole, effectiveHasPermission }, { auth }] = await Promise.all([
    import("@/server/workspace-guard"),
    import("@/server/auth"),
  ]);
  const session = await auth.api.getSession({ headers });
  const caller = await requireWorkspaceRole(headers, "viewer");
  if (!session || !caller) return null;
  const [staff, finance] = await Promise.all([
    effectiveHasPermission(session, "deals"),
    effectiveHasPermission(session, "finance"),
  ]);
  return {
    userId: caller.userId,
    userName: caller.userName,
    workspaceId: caller.workspaceId,
    staff,
    finance,
  };
}

/** The dossier, if this reader may see its commission: the buyer's own
 *  workspace, or staff. Anything else reads as "no such dossier". */
async function dealFor(reader: FeeReader, dealId: string) {
  const deal = await db.query.deal.findFirst({ where: eq(schema.deal.id, dealId) });
  if (!deal) return null;
  if (!reader.staff && !reader.finance && deal.organizationId !== reader.workspaceId) return null;
  return deal;
}

type DealRow = NonNullable<Awaited<ReturnType<typeof dealFor>>>;

/** What the Decision Pack froze for the accepted offer, brought to one unit.
 *  Null when the dossier came from no pack, or no partner added a figure. */
async function landedPartOf(deal: DealRow): Promise<LandedPart | null> {
  if (!deal.decisionPackId || !deal.quoteId) return null;
  const [pack, item] = await Promise.all([
    db.query.decisionPack.findFirst({ where: eq(schema.decisionPack.id, deal.decisionPackId) }),
    db.query.decisionPackItem.findFirst({
      where: and(
        eq(schema.decisionPackItem.packId, deal.decisionPackId),
        eq(schema.decisionPackItem.quoteId, deal.quoteId),
      ),
    }),
  ]);
  if (!pack || !item) return null;
  // Judged at the instant the pack was released: a figure valid when the
  // buyer chose is the figure the buyer chose on.
  const known = knownUnitCostOf(item.offer, pack.releasedAt ?? deal.openedAt, pack.fxRates ?? []);
  if (!known) return null;
  return {
    unitCents: known.unitCents,
    added: known.added,
    included: known.included,
    missing: known.missing,
  };
}

async function liveInvoice(dealId: string) {
  return db.query.invoice.findFirst({
    where: and(eq(schema.invoice.dealId, dealId), eq(schema.invoice.status, "issued")),
    orderBy: desc(schema.invoice.issuedAt),
  });
}

async function quantityTextOf(deal: DealRow): Promise<string | null> {
  if (!deal.quoteId) return null;
  const quote = await db.query.quote.findFirst({
    where: eq(schema.quote.id, deal.quoteId),
    columns: { quantity: true },
  });
  return quote?.quantity ?? null;
}

/** The figures as the settings stand NOW — what a statement shows before an
 *  invoice, and what an invoice freezes. */
async function liveFigures(deal: DealRow) {
  const [grid, method, asked, landed] = await Promise.all([
    loadGrid(),
    getSetting("fee.method"),
    getSetting("fee.base"),
    landedPartOf(deal),
  ]);
  return buildStatement({
    currency: deal.currency,
    unitPriceCents: deal.amountCents,
    units: deal.unitsOrdered,
    grid,
    method,
    asked,
    landed,
  });
}

/** What this reader sees of the commission on this dossier. Null = not theirs. */
export async function feeStatement(
  reader: FeeReader,
  dealId: string,
): Promise<FeeStatement | null> {
  const deal = await dealFor(reader, dealId);
  if (!deal) return null;
  const invoice = await liveInvoice(deal.id);
  const live = await liveFigures(deal);
  const quantityText = reader.staff || reader.finance ? await quantityTextOf(deal) : null;
  const open = deal.status !== "cancelled";
  const staff =
    reader.staff || reader.finance
      ? {
          units: deal.unitsOrdered,
          suggestedUnits: suggestUnits(quantityText),
          quantityText,
          // An invoice froze the units it was issued with: void it first.
          canSetUnits: reader.staff && open && !invoice,
          canInvoice: reader.finance && open,
        }
      : null;
  if (invoice) {
    return {
      currency: invoice.currency,
      grid: invoice.snapshot.grid,
      method: invoice.snapshot.commission.method,
      base: invoice.snapshot.base,
      commission: invoice.snapshot.commission,
      blocker: null,
      frozen: true,
      invoice: {
        id: invoice.id,
        number: invoice.number,
        issuedAt: invoice.issuedAt.toISOString(),
        draft: !invoice.snapshot.issuerComplete,
      },
      staff,
    };
  }
  return { ...live, frozen: false, invoice: null, staff };
}

// ── The units ───────────────────────────────────────────────────────────────

export type SetUnitsResult =
  { ok: true } | { ok: false; reason: "not_found" | "forbidden" | "invalid" | "invoiced" };

export async function setUnitsOrdered(
  reader: FeeReader,
  dealId: string,
  units: number,
): Promise<SetUnitsResult> {
  if (!reader.staff) return { ok: false, reason: "forbidden" };
  const deal = await dealFor(reader, dealId);
  if (!deal) return { ok: false, reason: "not_found" };
  if (!validUnits(units)) return { ok: false, reason: "invalid" };
  if (await liveInvoice(deal.id)) return { ok: false, reason: "invoiced" };
  await db
    .update(schema.deal)
    .set({
      unitsOrdered: units,
      unitsConfirmedAt: new Date(),
      unitsConfirmedByName: reader.userName,
      updatedAt: new Date(),
    })
    .where(eq(schema.deal.id, deal.id));
  if (deal.unitsOrdered !== units) {
    await logAudit({
      actorId: reader.userId,
      actorName: reader.userName,
      organizationId: deal.organizationId,
      action: "deal.units_confirmed",
      target: deal.title,
      detail: { from: deal.unitsOrdered, to: units },
    });
  }
  return { ok: true };
}

// ── The invoice ─────────────────────────────────────────────────────────────

const EMPTY_PARTY = (name: string): InvoiceParty => ({
  name,
  legalName: "",
  registrationNumber: "",
  taxId: "",
  addressLine: "",
  postalCode: "",
  city: "",
  countryCode: "",
  phone: "",
});

/** A workspace as an invoice prints it. */
async function partyOf(organizationId: string): Promise<InvoiceParty> {
  const [org, profile] = await Promise.all([
    db.query.organization.findFirst({ where: eq(schema.organization.id, organizationId) }),
    db.query.organizationProfile.findFirst({
      where: eq(schema.organizationProfile.organizationId, organizationId),
    }),
  ]);
  const details = toCompanyDetails(profile ?? null);
  return {
    ...EMPTY_PARTY(org?.name ?? ""),
    legalName: details.legalName,
    registrationNumber: details.registrationNumber,
    taxId: details.taxId,
    addressLine: details.addressLine,
    postalCode: details.postalCode,
    city: details.city,
    countryCode: details.countryCode,
    phone: details.phone,
  };
}

/** OSI itself: the internal workspace, and the company details its owner
 *  enters in Paramètres › Entreprise like any other company. */
export async function issuer(): Promise<InvoiceParty> {
  const internal = await db.query.organization.findFirst({
    where: eq(schema.organization.type, "internal"),
  });
  return internal ? partyOf(internal.id) : EMPTY_PARTY("OSI");
}

export type IssueInvoiceResult =
  | { ok: true; id: string; number: string; draft: boolean }
  | {
      ok: false;
      reason:
        | "not_found"
        | "forbidden"
        /** No price, or the units are not confirmed: nothing to invoice. */
        | "no_figure"
        /** A zero commission is not invoiced. */
        | "nothing_due"
        | "already_issued"
        | "cancelled";
    };

export async function issueInvoice(reader: FeeReader, dealId: string): Promise<IssueInvoiceResult> {
  if (!reader.finance) return { ok: false, reason: "forbidden" };
  const deal = await dealFor(reader, dealId);
  if (!deal) return { ok: false, reason: "not_found" };
  if (deal.status === "cancelled") return { ok: false, reason: "cancelled" };
  const live = await liveFigures(deal);
  if (!live.base || !live.commission || !live.currency) return { ok: false, reason: "no_figure" };
  if (live.commission.feeCents <= 0) return { ok: false, reason: "nothing_due" };
  const [from, to] = await Promise.all([issuer(), partyOf(deal.organizationId)]);
  const issuerComplete = missingInvoiceParty(from).length === 0;
  const snapshot: InvoiceSnapshot = {
    issuer: from,
    issuerComplete,
    client: to,
    dossierTitle: deal.title,
    base: live.base,
    commission: live.commission,
    grid: live.grid,
  };
  const id = crypto.randomUUID();
  const currency = live.currency;
  const amountCents = live.commission.feeCents;
  const number = await db.transaction(async (tx) => {
    // One live invoice per dossier — checked under the dossier's row lock, so
    // two clicks make one invoice and burn one number.
    await tx.execute(sql`select id from deal where id = ${deal.id} for update`);
    const existing = await tx.query.invoice.findFirst({
      where: and(eq(schema.invoice.dealId, deal.id), eq(schema.invoice.status, "issued")),
    });
    if (existing) return null;
    const seq = await tx.execute<{ n: string }>(
      sql`select nextval('invoice_number_seq')::text as n`,
    );
    const next = invoiceNumber(new Date().getFullYear(), Number(seq.rows[0]!.n));
    await tx.insert(schema.invoice).values({
      id,
      number: next,
      dealId: deal.id,
      organizationId: deal.organizationId,
      currency,
      amountCents,
      snapshot,
      issuedBy: reader.userId,
      issuedByName: reader.userName,
    });
    return next;
  });
  if (!number) return { ok: false, reason: "already_issued" };
  await logAudit({
    actorId: reader.userId,
    actorName: reader.userName,
    organizationId: deal.organizationId,
    action: "invoice.issued",
    target: number,
    detail: { dossier: deal.title, amountCents, currency, draft: !issuerComplete },
  });
  return { ok: true, id, number, draft: !issuerComplete };
}

export type VoidInvoiceResult =
  { ok: true } | { ok: false; reason: "not_found" | "forbidden" | "already_void" };

export async function voidInvoice(
  reader: FeeReader,
  invoiceId: string,
  reason: string,
): Promise<VoidInvoiceResult> {
  if (!reader.finance) return { ok: false, reason: "forbidden" };
  const [changed] = await db
    .update(schema.invoice)
    .set({
      status: "void",
      voidedAt: new Date(),
      voidedByName: reader.userName,
      voidReason: reason,
    })
    .where(and(eq(schema.invoice.id, invoiceId), eq(schema.invoice.status, "issued")))
    .returning();
  if (!changed) {
    const exists = await db.query.invoice.findFirst({ where: eq(schema.invoice.id, invoiceId) });
    return { ok: false, reason: exists ? "already_void" : "not_found" };
  }
  await logAudit({
    actorId: reader.userId,
    actorName: reader.userName,
    organizationId: changed.organizationId,
    action: "invoice.voided",
    target: changed.number,
    detail: { reason },
  });
  return { ok: true };
}

/** An invoice this reader may open: their workspace's, or any for staff. A
 *  void one stays readable — it is still a record. */
export async function invoiceFor(reader: FeeReader, invoiceId: string) {
  const row = await db.query.invoice.findFirst({ where: eq(schema.invoice.id, invoiceId) });
  if (!row) return null;
  if (!reader.staff && !reader.finance && row.organizationId !== reader.workspaceId) return null;
  return row;
}

// ── The finance page ────────────────────────────────────────────────────────

export type FinanceOverview = {
  /** What OSI's own details still lack for an invoice that is not a draft. */
  issuerMissing: string[];
  /** Dossiers with a commission and no invoice. */
  toInvoice: Array<{
    dealId: string;
    title: string;
    clientName: string;
    currency: string;
    baseCents: number;
    feeCents: number;
  }>;
  /** Dossiers nothing can be calculated for yet, and why. */
  waiting: Array<{ dealId: string; title: string; clientName: string; blocker: string }>;
  invoices: Array<{
    id: string;
    number: string;
    issuedAt: string;
    clientName: string;
    dossierTitle: string;
    currency: string;
    amountCents: number;
    status: schema.InvoiceStatus;
    draft: boolean;
    voidReason: string | null;
  }>;
};

/** Everything the finance page shows. Null = not finance. */
export async function financeOverview(reader: FeeReader): Promise<FinanceOverview | null> {
  if (!reader.finance) return null;
  const [deals, invoices, organizations, from] = await Promise.all([
    db.select().from(schema.deal).orderBy(desc(schema.deal.openedAt)),
    db.select().from(schema.invoice).orderBy(desc(schema.invoice.issuedAt)),
    db
      .select({ id: schema.organization.id, name: schema.organization.name })
      .from(schema.organization),
    issuer(),
  ]);
  const nameOf = new Map(organizations.map((org) => [org.id, org.name]));
  const invoiced = new Set(
    invoices.filter((row) => row.status === "issued").map((row) => row.dealId),
  );
  const overview: FinanceOverview = {
    issuerMissing: missingInvoiceParty(from),
    toInvoice: [],
    waiting: [],
    invoices: invoices.map((row) => ({
      id: row.id,
      number: row.number,
      issuedAt: row.issuedAt.toISOString(),
      clientName: row.snapshot.client.legalName || row.snapshot.client.name,
      dossierTitle: row.snapshot.dossierTitle,
      currency: row.currency,
      amountCents: row.amountCents,
      status: row.status,
      draft: !row.snapshot.issuerComplete,
      voidReason: row.voidReason,
    })),
  };
  for (const deal of deals) {
    if (deal.status === "cancelled" || invoiced.has(deal.id)) continue;
    const live = await liveFigures(deal);
    const clientName = nameOf.get(deal.organizationId) ?? "";
    if (live.blocker || !live.base || !live.commission || !live.currency) {
      overview.waiting.push({
        dealId: deal.id,
        title: deal.title,
        clientName,
        blocker: live.blocker ?? "no_price",
      });
    } else if (live.commission.feeCents > 0) {
      overview.toInvoice.push({
        dealId: deal.id,
        title: deal.title,
        clientName,
        currency: live.currency,
        baseCents: live.base.baseCents,
        feeCents: live.commission.feeCents,
      });
    }
  }
  return overview;
}
