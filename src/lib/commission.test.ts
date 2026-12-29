import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fr from "@/i18n/locales/fr.json";
import en from "@/i18n/locales/en.json";
import {
  buildStatement,
  commissionBase,
  computeCommission,
  DEFAULT_GRID,
  effectiveGrid,
  FEE_BASES,
  FEE_METHODS,
  formatRate,
  gridProblem,
  invoiceNumber,
  MAX_BRACKETS,
  missingInvoiceParty,
  REQUIRED_INVOICE_PARTY,
  suggestUnits,
  validUnits,
  type CommissionBracket,
  type InvoiceParty,
} from "@/lib/commission";

const GRID: CommissionBracket[] = [
  { fromCents: 0, rateBps: 500 },
  { fromCents: 5_000_000, rateBps: 300 },
  { fromCents: 20_000_000, rateBps: 200 },
];

describe("the grid", () => {
  it("starts as it was before there was a grid: one bracket at 3 %", () => {
    expect(DEFAULT_GRID).toEqual([{ fromCents: 0, rateBps: 300 }]);
    expect(gridProblem(DEFAULT_GRID)).toBeNull();
  });

  it("accepts brackets in any order and sorts them", () => {
    const shuffled = [GRID[2]!, GRID[0]!, GRID[1]!];
    expect(gridProblem(shuffled)).toBeNull();
    expect(effectiveGrid(shuffled)).toEqual(GRID);
  });

  it("refuses what cannot be a grid, and says why", () => {
    expect(gridProblem([])).toBe("empty");
    expect(gridProblem([{ fromCents: 100, rateBps: 300 }])).toBe("first_not_zero");
    expect(
      gridProblem([
        { fromCents: 0, rateBps: 300 },
        { fromCents: 0, rateBps: 200 },
      ]),
    ).toBe("duplicate_threshold");
    expect(gridProblem([{ fromCents: 0, rateBps: 2001 }])).toBe("bad_rate");
    expect(gridProblem([{ fromCents: 0, rateBps: 2.5 }])).toBe("bad_rate");
    expect(gridProblem([{ fromCents: 0, rateBps: -1 }])).toBe("bad_rate");
    expect(
      gridProblem([
        { fromCents: 0, rateBps: 300 },
        { fromCents: -5, rateBps: 300 },
      ]),
    ).toBe("bad_amount");
    expect(
      gridProblem([
        { fromCents: 0, rateBps: 300 },
        { fromCents: Number.NaN, rateBps: 300 },
      ]),
    ).toBe("bad_amount");
    expect(
      gridProblem(
        Array.from({ length: MAX_BRACKETS + 1 }, (_, i) => ({ fromCents: i * 100, rateBps: 100 })),
      ),
    ).toBe("too_many");
  });

  it("a stored grid that makes no sense reads as the default, not as garbage", () => {
    expect(effectiveGrid([])).toEqual(DEFAULT_GRID);
    expect(effectiveGrid([{ fromCents: 500, rateBps: 300 }])).toEqual(DEFAULT_GRID);
  });
});

describe("the commission on the whole amount", () => {
  it("gives the reached bracket's rate to all of it", () => {
    // 312 500 $ is in the third bracket: 2 % of everything.
    const c = computeCommission(31_250_000, GRID, "whole");
    expect(c.lines).toHaveLength(1);
    expect(c.lines[0]).toMatchObject({ rateBps: 200, onCents: 31_250_000, toCents: null });
    expect(c.feeCents).toBe(625_000);
  });

  it("a threshold belongs to the bracket it opens", () => {
    expect(computeCommission(4_999_999, GRID, "whole").lines[0]!.rateBps).toBe(500);
    expect(computeCommission(5_000_000, GRID, "whole").lines[0]!.rateBps).toBe(300);
    expect(computeCommission(20_000_000, GRID, "whole").lines[0]!.rateBps).toBe(200);
  });

  it("says where the bracket ends", () => {
    expect(computeCommission(1_000_000, GRID, "whole").lines[0]).toMatchObject({
      fromCents: 0,
      toCents: 5_000_000,
    });
  });
});

describe("the progressive commission", () => {
  it("charges each slice at its own rate, and the lines add up", () => {
    const c = computeCommission(31_250_000, GRID, "progressive");
    expect(c.lines.map((l) => [l.onCents, l.rateBps, l.feeCents])).toEqual([
      [5_000_000, 500, 250_000],
      [15_000_000, 300, 450_000],
      [11_250_000, 200, 225_000],
    ]);
    expect(c.feeCents).toBe(925_000);
    expect(c.lines.reduce((sum, l) => sum + l.onCents, 0)).toBe(c.baseCents);
    expect(c.lines.reduce((sum, l) => sum + l.feeCents, 0)).toBe(c.feeCents);
  });

  it("stops at the bracket the amount reaches", () => {
    const c = computeCommission(6_000_000, GRID, "progressive");
    expect(c.lines).toHaveLength(2);
    expect(c.feeCents).toBe(250_000 + 30_000);
  });

  it("an amount exactly on a threshold does not open an empty line", () => {
    const c = computeCommission(5_000_000, GRID, "progressive");
    expect(c.lines).toHaveLength(1);
    expect(c.feeCents).toBe(250_000);
  });

  it("is never more than the whole-amount method when rates go down", () => {
    for (const base of [100, 4_999_999, 5_000_001, 19_999_999, 20_000_000, 987_654_321]) {
      const whole = computeCommission(base, GRID, "whole").feeCents;
      const progressive = computeCommission(base, GRID, "progressive").feeCents;
      expect(progressive, String(base)).toBeGreaterThanOrEqual(whole);
    }
  });
});

describe("both methods", () => {
  it("are the same number on a single bracket — nothing changes until a grid is entered", () => {
    for (const base of [0, 1, 33, 1_234_567, 99_999_999]) {
      expect(computeCommission(base, DEFAULT_GRID, "whole").feeCents).toBe(
        computeCommission(base, DEFAULT_GRID, "progressive").feeCents,
      );
    }
    expect(computeCommission(1_000_000, DEFAULT_GRID, "whole").feeCents).toBe(30_000);
  });

  it("round to the cent, and never return a fraction of one", () => {
    // 3 % of 0,33 $ = 0,0099 $ → 1 cent.
    expect(computeCommission(33, DEFAULT_GRID, "whole").feeCents).toBe(1);
    expect(Number.isInteger(computeCommission(1_234_567, GRID, "progressive").feeCents)).toBe(true);
  });

  it("charge nothing on nothing, and a 0 % bracket is free", () => {
    expect(computeCommission(0, GRID, "whole").feeCents).toBe(0);
    expect(computeCommission(0, GRID, "progressive").feeCents).toBe(0);
    const free = [
      { fromCents: 0, rateBps: 0 },
      { fromCents: 1_000_000, rateBps: 300 },
    ];
    expect(computeCommission(500_000, free, "whole").feeCents).toBe(0);
    expect(computeCommission(2_000_000, free, "progressive").feeCents).toBe(30_000);
  });
});

describe("the units ordered", () => {
  it("are a positive number with at most three decimals", () => {
    expect(validUnits(5000)).toBe(true);
    expect(validUnits(12.5)).toBe(true);
    expect(validUnits(0.125)).toBe(true);
    expect(validUnits(0)).toBe(false);
    expect(validUnits(-3)).toBe(false);
    expect(validUnits(0.0001)).toBe(false);
    expect(validUnits(Number.NaN)).toBe(false);
    expect(validUnits(Number.POSITIVE_INFINITY)).toBe(false);
    expect(validUnits("5000")).toBe(false);
    expect(validUnits(null)).toBe(false);
  });

  it("are suggested from the number the offer's sentence starts with", () => {
    expect(suggestUnits("5 000 unités")).toBe(5000);
    expect(suggestUnits("5\u202f000 unités")).toBe(5000);
    expect(suggestUnits("1,200 pcs")).toBe(1200);
    expect(suggestUnits("1.200.000 pièces")).toBe(1_200_000);
    expect(suggestUnits("12,5 tonnes")).toBe(12.5);
    expect(suggestUnits("12.5 t")).toBe(12.5);
    expect(suggestUnits("500")).toBe(500);
    expect(suggestUnits("500.")).toBe(500);
  });

  it("are not suggested when the sentence does not start with a number", () => {
    expect(suggestUnits("environ 5 000")).toBeNull();
    expect(suggestUnits("un conteneur")).toBeNull();
    expect(suggestUnits("")).toBeNull();
    expect(suggestUnits(null)).toBeNull();
    expect(suggestUnits("1,2,3")).toBeNull();
  });
});

describe("the base", () => {
  const landed = {
    unitCents: 1487.5,
    added: ["main_carriage"],
    included: [],
    missing: ["import_duties"],
  };

  it("goods: the unit price times the units", () => {
    const base = commissionBase({ asked: "goods", unitPriceCents: 1250, units: 25_000, landed });
    expect(base).toMatchObject({ used: "goods", unitCents: 1250, baseCents: 31_250_000 });
    expect(base.landed).toBeNull();
  });

  it("landed: the landed unit cost times the units, rounded to the cent once", () => {
    const base = commissionBase({ asked: "landed", unitPriceCents: 1250, units: 25_000, landed });
    expect(base).toMatchObject({ used: "landed", unitCents: 1487.5, baseCents: 37_187_500 });
    expect(base.landed).toEqual(landed);
  });

  it("landed with no partner figure falls back to the goods — and says so", () => {
    const base = commissionBase({
      asked: "landed",
      unitPriceCents: 1250,
      units: 25_000,
      landed: null,
    });
    expect(base).toMatchObject({ asked: "landed", used: "goods", baseCents: 31_250_000 });
  });

  it("takes fractional units", () => {
    expect(
      commissionBase({ asked: "goods", unitPriceCents: 99_999, units: 12.5, landed: null })
        .baseCents,
    ).toBe(1_249_988);
  });
});

describe("the statement", () => {
  const input = {
    currency: "USD",
    unitPriceCents: 1250,
    units: 25_000,
    grid: GRID,
    method: "progressive" as const,
    asked: "goods" as const,
    landed: null,
  };

  it("has a figure when there is a price, a currency and confirmed units", () => {
    const s = buildStatement(input);
    expect(s.blocker).toBeNull();
    expect(s.base?.baseCents).toBe(31_250_000);
    expect(s.commission?.feeCents).toBe(925_000);
  });

  it("has none — and says why — until the units are confirmed", () => {
    const s = buildStatement({ ...input, units: null });
    expect(s).toMatchObject({ blocker: "no_units", base: null, commission: null });
    // The rule is still shown: the buyer knows the grid before the number.
    expect(s.grid).toEqual(GRID);
    expect(s.method).toBe("progressive");
  });

  it("has none when the offer states no price or no currency", () => {
    expect(buildStatement({ ...input, unitPriceCents: null }).blocker).toBe("no_price");
    expect(buildStatement({ ...input, unitPriceCents: 0 }).blocker).toBe("no_price");
    expect(buildStatement({ ...input, currency: null }).blocker).toBe("no_price");
  });

  it("computes with the default when the stored grid is unsound", () => {
    const s = buildStatement({ ...input, grid: [] });
    expect(s.grid).toEqual(DEFAULT_GRID);
    expect(s.commission?.feeCents).toBe(937_500);
  });
});

describe("the invoice", () => {
  it("is numbered OSI-F-<year>-<sequence>, apart from a contract's OSI-<year>-…", () => {
    expect(invoiceNumber(2026, 7)).toBe("OSI-F-2026-0007");
    expect(invoiceNumber(2027, 12345)).toBe("OSI-F-2027-12345");
  });

  it("is a draft while the issuer lacks what an invoice must print", () => {
    const party: InvoiceParty = {
      name: "OSI",
      legalName: "OSI Solutions inc.",
      registrationNumber: "1",
      taxId: "2",
      addressLine: "3",
      postalCode: "",
      city: "Montréal",
      countryCode: "CA",
      phone: "",
    };
    // Neither the postal code nor the phone is owed.
    expect(missingInvoiceParty(party)).toEqual([]);
    expect(missingInvoiceParty({ ...party, taxId: " ", city: "" })).toEqual(["taxId", "city"]);
    // No signatory: that is a contract's business.
    expect(REQUIRED_INVOICE_PARTY).not.toContain("signatoryName");
  });

  it("prints a rate without trailing zeros", () => {
    expect(formatRate(300, "fr")).toBe("3");
    expect(formatRate(250, "fr")).toBe("2,5");
    expect(formatRate(250, "en")).toBe("2.5");
  });
});

// ── What the sources must keep true ─────────────────────────────────────────

const read = (file: string) => readFileSync(file, "utf8");

function sources(dir: string, found: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) sources(full, found);
    else if (/\.tsx?$/.test(full) && !/\.test\.tsx?$/.test(full)) found.push(full);
  }
  return found;
}

describe("who reads the commission", () => {
  it("nothing on the supplier's or the partner's side loads it", () => {
    const outside = sources("src").filter((file) =>
      /portal|portail|partenaires|partner-portal/.test(file),
    );
    expect(outside.length).toBeGreaterThan(5);
    for (const file of outside) {
      const text = read(file);
      expect(text, file).not.toMatch(/@\/(lib|server)\/commission/);
      expect(text, file).not.toMatch(/FeeStatementCard|invoice-pdf/);
    }
  });

  it("the server gates every write: units on `deals`, invoices on `finance`", () => {
    const server = read("src/server/commission.ts");
    expect(server).toMatch(
      /setUnitsOrdered[\s\S]{0,200}if \(!reader\.staff\) return \{ ok: false, reason: "forbidden" \}/,
    );
    expect(server).toMatch(
      /issueInvoice[\s\S]{0,200}if \(!reader\.finance\) return \{ ok: false, reason: "forbidden" \}/,
    );
    expect(server).toMatch(
      /voidInvoice[\s\S]{0,300}if \(!reader\.finance\) return \{ ok: false, reason: "forbidden" \}/,
    );
    expect(server).toMatch(/financeOverview[\s\S]{0,200}if \(!reader\.finance\) return null/);
    expect(server).toMatch(/effectiveHasPermission\(session, "deals"\)/);
    expect(server).toMatch(/effectiveHasPermission\(session, "finance"\)/);
    const fns = read("src/lib/commission-fns.ts");
    expect(fns).toMatch(/effectiveHasPermission\(session, "settings"\)/);
    // A file the browser loads must not import server code at its top level.
    expect(fns).not.toMatch(/^import (?!type)[^;]*"@\/server\//m);
  });

  it("the PDF route answers an external account as nobody, and another workspace's invoice as none", () => {
    const route = read("src/routes/api/invoice-pdf.ts");
    expect(route).toContain("ExternalAccountError");
    expect(route).toContain("invoiceFor(reader, id)");
    expect(read("src/server/commission.ts")).toMatch(
      /invoiceFor[\s\S]{0,300}row\.organizationId !== reader\.workspaceId\) return null/,
    );
  });

  it("the PDF is drawn from the frozen snapshot — it reads no setting and no table", () => {
    const pdf = read("src/server/invoice-pdf.ts");
    expect(pdf).not.toMatch(/@\/database|platform-settings|getSetting/);
  });
});

describe("labels", () => {
  const locales = { fr, en } as const;
  for (const [name, locale] of Object.entries(locales)) {
    it(`every code the commission can emit is labelled in ${name}`, () => {
      const text = locale as unknown as Record<string, Record<string, unknown>>;
      const options = text["platformSettings"]!["options"] as Record<string, unknown>;
      for (const option of [...FEE_METHODS, ...FEE_BASES]) {
        expect(options[option], option).toBeTypeOf("string");
      }
      const problems = (text["platformSettings"]!["grid"] as Record<string, unknown>)[
        "problem"
      ] as Record<string, unknown>;
      for (const problem of [
        "empty",
        "too_many",
        "first_not_zero",
        "bad_amount",
        "bad_rate",
        "duplicate_threshold",
        "forbidden",
      ]) {
        expect(problems[problem], problem).toBeTypeOf("string");
      }
      const refused = text["fee"]!["refused"] as Record<string, unknown>;
      for (const reason of [
        "not_found",
        "forbidden",
        "invalid",
        "invoiced",
        "no_figure",
        "nothing_due",
        "already_issued",
        "cancelled",
        "already_void",
      ]) {
        expect(refused[reason], reason).toBeTypeOf("string");
      }
      const blockers = text["fee"]!["blocker"] as Record<string, unknown>;
      const waiting = text["finance"]!["waitingReason"] as Record<string, unknown>;
      for (const blocker of ["no_units", "no_price"]) {
        expect(blockers[blocker], blocker).toBeTypeOf("string");
        expect(waiting[blocker], blocker).toBeTypeOf("string");
      }
      const fields = text["company"]!["field"] as Record<string, unknown>;
      for (const field of REQUIRED_INVOICE_PARTY) {
        expect(fields[field], field).toBeTypeOf("string");
      }
    });
  }
});
