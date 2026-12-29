// OSI's commission (owner's list of 2026-12-07, priority 7; built 2026-12-28).
//
// Pure and client-safe: no database, no clock. The impure side — reading the
// grid, the dossier and the pack — is src/server/commission.ts.
//
// ── What the owner decided (2026-12-28) ─────────────────────────────────────
//
//  • The buyer and OSI's staff both read the commission on the dossier. The
//    supplier and the partners never do.
//  • The grid is a list of brackets by transaction amount, edited by staff.
//  • HOW a bracket applies is a switch in the platform settings, because
//    management has not decided: the rate of the bracket the amount falls in
//    applied to all of it (`whole`), or each slice at its own rate
//    (`progressive`).
//  • ON WHICH AMOUNT is a switch too ("will be define, if possible define for
//    multiple option to be choose, switching in parameter"): the goods alone,
//    or the goods plus what partners quoted (`landed`).
//  • A fee statement on the dossier, and a numbered invoice.
//
// ── What the platform did not have ──────────────────────────────────────────
//
// A dossier holds a UNIT price and a free-text quantity ("5 000 unités"):
// there was no transaction amount to apply a rate to. So a dossier now
// carries the number of units ordered, confirmed by staff, and
//
//     base = unit price × units ordered            (goods)
//     base = landed unit cost × units ordered      (landed)
//
// Until the units are confirmed there is no commission — and the page says
// so, rather than guessing a number out of a sentence.
//
// ── What is never done ──────────────────────────────────────────────────────
//
//  • No float money. Amounts are integer cents; a rate is basis points.
//  • No currency conversion. The brackets' thresholds are read in the
//    dossier's own currency, number for number.
//  • No tax. The commission is an amount before taxes.

export const FEE_METHODS = ["whole", "progressive"] as const;
export type FeeMethod = (typeof FEE_METHODS)[number];

export const FEE_BASES = ["goods", "landed"] as const;
export type FeeBase = (typeof FEE_BASES)[number];

/** One bracket: from this amount up (to the next bracket's start), this rate. */
export type CommissionBracket = {
  /** Lower bound, inclusive, in cents. The first bracket starts at 0. */
  fromCents: number;
  /** Basis points: 300 = 3 %. */
  rateBps: number;
};

export const MAX_BRACKETS = 12;
/** 20 % — the ceiling the single rate had. */
export const MAX_RATE_BPS = 2000;
export const DEFAULT_RATE_BPS = 300;
/** What applies while the table is empty: one bracket at the old single rate. */
export const DEFAULT_GRID: CommissionBracket[] = [{ fromCents: 0, rateBps: DEFAULT_RATE_BPS }];

export type GridProblem =
  "empty" | "too_many" | "first_not_zero" | "bad_amount" | "bad_rate" | "duplicate_threshold";

/** Sorted by threshold. Does not repair anything. */
export function sortGrid(grid: readonly CommissionBracket[]): CommissionBracket[] {
  return [...grid].sort((a, b) => a.fromCents - b.fromCents);
}

/** Why this grid cannot be stored — or null when it can. */
export function gridProblem(grid: readonly CommissionBracket[]): GridProblem | null {
  if (grid.length === 0) return "empty";
  if (grid.length > MAX_BRACKETS) return "too_many";
  const sorted = sortGrid(grid);
  for (const bracket of sorted) {
    if (!Number.isSafeInteger(bracket.fromCents) || bracket.fromCents < 0) return "bad_amount";
    if (
      !Number.isInteger(bracket.rateBps) ||
      bracket.rateBps < 0 ||
      bracket.rateBps > MAX_RATE_BPS
    ) {
      return "bad_rate";
    }
  }
  if (sorted[0]!.fromCents !== 0) return "first_not_zero";
  for (let index = 1; index < sorted.length; index++) {
    if (sorted[index]!.fromCents === sorted[index - 1]!.fromCents) return "duplicate_threshold";
  }
  return null;
}

/** The grid to compute with: the stored one when it is sound, else the
 *  default. A commission must always have an answer. */
export function effectiveGrid(stored: readonly CommissionBracket[]): CommissionBracket[] {
  return gridProblem(stored) === null ? sortGrid(stored) : DEFAULT_GRID;
}

/** One line of the calculation: this part of the base, at this rate. */
export type CommissionLine = {
  fromCents: number;
  /** Upper bound of the bracket, exclusive — null for the last one. */
  toCents: number | null;
  rateBps: number;
  /** The part of the base this line charges. */
  onCents: number;
  feeCents: number;
};

export type Commission = {
  method: FeeMethod;
  baseCents: number;
  feeCents: number;
  /** `whole`: one line. `progressive`: one per bracket the base reaches. */
  lines: CommissionLine[];
};

const feeOn = (cents: number, rateBps: number) => Math.round((cents * rateBps) / 10_000);

/**
 * The commission on `baseCents` under this grid.
 *
 * `whole` — the bracket the base falls in gives its rate to the whole base.
 * `progressive` — each bracket charges only the slice of the base inside it.
 * Each line is rounded to the cent, and the total is the sum of the lines:
 * what the statement prints adds up.
 */
export function computeCommission(
  baseCents: number,
  grid: readonly CommissionBracket[],
  method: FeeMethod,
): Commission {
  const brackets = effectiveGrid(grid);
  const base = Math.max(0, Math.round(baseCents));
  const upper = (index: number) =>
    index + 1 < brackets.length ? brackets[index + 1]!.fromCents : null;

  if (method === "whole") {
    let index = 0;
    for (let i = 0; i < brackets.length; i++) if (base >= brackets[i]!.fromCents) index = i;
    const bracket = brackets[index]!;
    const line: CommissionLine = {
      fromCents: bracket.fromCents,
      toCents: upper(index),
      rateBps: bracket.rateBps,
      onCents: base,
      feeCents: feeOn(base, bracket.rateBps),
    };
    return { method, baseCents: base, feeCents: line.feeCents, lines: [line] };
  }

  const lines: CommissionLine[] = [];
  for (let index = 0; index < brackets.length; index++) {
    const bracket = brackets[index]!;
    if (base <= bracket.fromCents && index > 0) break;
    const to = upper(index);
    const onCents = Math.min(base, to ?? base) - bracket.fromCents;
    lines.push({
      fromCents: bracket.fromCents,
      toCents: to,
      rateBps: bracket.rateBps,
      onCents,
      feeCents: feeOn(onCents, bracket.rateBps),
    });
  }
  return {
    method,
    baseCents: base,
    feeCents: lines.reduce((sum, line) => sum + line.feeCents, 0),
    lines,
  };
}

// ── The base ────────────────────────────────────────────────────────────────

export const MAX_UNITS = 1_000_000_000;

/** A number of units staff may confirm: positive, finite, at most three
 *  decimals (12.5 tonnes is an order; 0.0001 of one is a typo). */
export function validUnits(units: unknown): units is number {
  return (
    typeof units === "number" &&
    Number.isFinite(units) &&
    units > 0 &&
    units <= MAX_UNITS &&
    Math.abs(units * 1000 - Math.round(units * 1000)) < 1e-6
  );
}

/**
 * The number a quantity sentence STARTS with — "5 000 unités" → 5000,
 * "12,5 tonnes" → 12.5, "1,200 pcs" → 1200. A suggestion for the person who
 * confirms the units, never a value the platform computes with by itself:
 * "2 conteneurs de 500 unités" starts with 2.
 */
export function suggestUnits(quantity: string | null | undefined): number | null {
  const match = /^\s*(\d[\d\s\u00a0\u202f.,']*)/.exec(quantity ?? "");
  if (!match) return null;
  let digits = match[1]!.replace(/[\s\u00a0\u202f']/g, "").replace(/[.,]+$/, "");
  // A separator followed by exactly three digits groups thousands; any other
  // single separator is a decimal point.
  if (/^\d{1,3}([.,]\d{3})+$/.test(digits)) digits = digits.replace(/[.,]/g, "");
  else if (/^\d+[.,]\d+$/.test(digits)) digits = digits.replace(",", ".");
  else if (!/^\d+$/.test(digits)) return null;
  const value = Number(digits);
  return validUnits(value) ? value : null;
}

/** What the landed base adds to the goods, line by line — named by the
 *  partner line it comes from (`EnrichmentKind`: main_carriage, insurance, …). */
export type LandedPart = {
  /** Cents per unit, as the pack computed it (may carry fractions of a cent). */
  unitCents: number;
  added: string[];
  included: string[];
  missing: string[];
};

export type CommissionBase = {
  /** The base the settings ask for. */
  asked: FeeBase;
  /** The base actually used: `goods` when `landed` was asked and no partner
   *  figure exists for this offer — said on the statement, not hidden. */
  used: FeeBase;
  unitCents: number;
  units: number;
  baseCents: number;
  landed: LandedPart | null;
};

/**
 * The amount the commission is calculated on.
 *
 * `landed` needs a landed unit cost — the supplier's price plus the partner
 * figures brought to one unit, as the Decision Pack froze them. Without one
 * (no pack, no partner figure) the goods are all there is, and `used` says so.
 */
export function commissionBase(input: {
  asked: FeeBase;
  unitPriceCents: number;
  units: number;
  landed: LandedPart | null;
}): CommissionBase {
  const useLanded = input.asked === "landed" && input.landed !== null;
  const unitCents = useLanded ? input.landed!.unitCents : input.unitPriceCents;
  return {
    asked: input.asked,
    used: useLanded ? "landed" : "goods",
    unitCents,
    units: input.units,
    baseCents: Math.round(unitCents * input.units),
    landed: useLanded ? input.landed : null,
  };
}

// ── The statement ───────────────────────────────────────────────────────────

/** Why there is no figure yet. */
export type StatementBlocker =
  /** The offer states no unit price, or no currency. */
  | "no_price"
  /** Staff have not confirmed how many units are ordered. */
  | "no_units";

export type FeeInvoiceRef = {
  id: string;
  number: string;
  issuedAt: string;
  /** Issued while OSI's own company details were incomplete: the document
   *  says so on its face. */
  draft: boolean;
};

/** What the buyer and staff read on a dossier. */
export type FeeStatement = {
  currency: string | null;
  /** The grid and the switches in force — shown even when nothing can be
   *  calculated yet, so the buyer knows the rule before the number. */
  grid: CommissionBracket[];
  method: FeeMethod;
  /** Null while `blocker` stands. */
  base: CommissionBase | null;
  commission: Commission | null;
  blocker: StatementBlocker | null;
  /** The figures are those of the invoice, frozen when it was issued — the
   *  settings may have moved since. */
  frozen: boolean;
  invoice: FeeInvoiceRef | null;
  /** STAFF ONLY, null for the buyer. */
  staff: {
    units: number | null;
    /** Read from the offer's quantity sentence; a hint for the form. */
    suggestedUnits: number | null;
    quantityText: string | null;
    canSetUnits: boolean;
    canInvoice: boolean;
  } | null;
};

export function buildStatement(input: {
  currency: string | null;
  unitPriceCents: number | null;
  units: number | null;
  grid: readonly CommissionBracket[];
  method: FeeMethod;
  asked: FeeBase;
  landed: LandedPart | null;
}): Pick<FeeStatement, "currency" | "grid" | "method" | "base" | "commission" | "blocker"> {
  const grid = effectiveGrid(input.grid);
  const common = { currency: input.currency, grid, method: input.method };
  if (input.unitPriceCents === null || !(input.unitPriceCents > 0) || !input.currency) {
    return { ...common, base: null, commission: null, blocker: "no_price" };
  }
  if (input.units === null || !validUnits(input.units)) {
    return { ...common, base: null, commission: null, blocker: "no_units" };
  }
  const base = commissionBase({
    asked: input.asked,
    unitPriceCents: input.unitPriceCents,
    units: input.units,
    landed: input.landed,
  });
  return {
    ...common,
    base,
    commission: computeCommission(base.baseCents, grid, input.method),
    blocker: null,
  };
}

// ── The invoice ─────────────────────────────────────────────────────────────

/** `OSI-F-2026-0007`. The F tells it from a contract's `OSI-2026-0007`. */
export function invoiceNumber(year: number, sequence: number): string {
  return `OSI-F-${year}-${String(sequence).padStart(4, "0")}`;
}

/** A company as an invoice prints it — OSI at the top, the client below. */
export type InvoiceParty = {
  name: string;
  legalName: string;
  registrationNumber: string;
  taxId: string;
  addressLine: string;
  postalCode: string;
  city: string;
  countryCode: string;
  phone: string;
};

/** What an invoice must be able to print about a company. No signatory and
 *  no phone: those are a contract's business, not an invoice's. */
export const REQUIRED_INVOICE_PARTY = [
  "legalName",
  "registrationNumber",
  "taxId",
  "addressLine",
  "city",
  "countryCode",
] as const satisfies readonly (keyof InvoiceParty)[];

export function missingInvoiceParty(party: InvoiceParty): (keyof InvoiceParty)[] {
  return REQUIRED_INVOICE_PARTY.filter((field) => party[field].trim() === "");
}

/** Everything an invoice says, frozen the moment it is issued. The PDF is
 *  drawn from this and from nothing else: an invoice does not change because
 *  a setting, a company profile or a dossier did. */
export type InvoiceSnapshot = {
  issuer: InvoiceParty;
  /** OSI's own details were incomplete at issue: the document is a draft. */
  issuerComplete: boolean;
  client: InvoiceParty;
  /** The dossier's title. NOT the supplier's name: a buyer may hold an
   *  invoice before the supplier's identity is revealed to them. */
  dossierTitle: string;
  base: CommissionBase;
  commission: Commission;
  grid: CommissionBracket[];
};

/** 300 → "3", 250 → "2,5" (fr) / "2.5" (en). */
export function formatRate(rateBps: number, lang: string): string {
  return (rateBps / 100).toLocaleString(lang === "en" ? "en-CA" : "fr-CA", {
    maximumFractionDigits: 2,
  });
}

/** Cents → "12 345,67 $ CA"-style text in the reader's language. */
export function formatMoney(cents: number, currency: string, lang: string): string {
  try {
    return new Intl.NumberFormat(lang === "en" ? "en-CA" : "fr-CA", {
      style: "currency",
      currency,
      currencyDisplay: "code",
    }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
}

/** 5000 → "5 000", 12.5 → "12,5". */
export function formatUnits(units: number, lang: string): string {
  return units.toLocaleString(lang === "en" ? "en-CA" : "fr-CA", { maximumFractionDigits: 3 });
}

/** Where an invoice's PDF is served, in the reader's language. */
export function invoiceHref(id: string, lang: string): string {
  return `/api/invoice-pdf?id=${encodeURIComponent(id)}&lang=${lang.startsWith("en") ? "en" : "fr"}`;
}
