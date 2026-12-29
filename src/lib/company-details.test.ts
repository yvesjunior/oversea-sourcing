import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COMPANY_DETAIL_FIELDS,
  EMPTY_COMPANY_DETAILS,
  REQUIRED_COMPANY_DETAILS,
  cleanCompanyDetails,
  companyDetailsComplete,
  companyDetailsGate,
  missingCompanyDetails,
  requiresCompanyDetails,
  sideView,
  toCompanyDetails,
  type CompanyDetails,
} from "@/lib/company-details";
import { CONTRACT_TYPE_SPECS } from "@/lib/contract-types";

const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const FULL: CompanyDetails = {
  legalName: "Vannes du Nord inc.",
  registrationNumber: "1161234567",
  taxId: "123456789 RT0001",
  addressLine: "12 rue des Forges",
  city: "Montréal",
  postalCode: "H2X 1Y4",
  countryCode: "CA",
  phone: "+1 514 555 0100",
  website: "https://vannesdunord.example",
  signatoryName: "Alice Acheteuse",
  signatoryTitle: "Directrice des achats",
};

describe("which contracts wait for company details", () => {
  // The owner, 2026-12-28: "only require when a contract is about to be made
  // between party for an order". OSI's mandate is between OSI and its client.
  it("the purchase order and a party's own contract do", () => {
    expect(requiresCompanyDetails("purchase_order")).toBe(true);
    expect(requiresCompanyDetails("party_contract")).toBe(true);
  });

  it("OSI's own mandate does not", () => {
    expect(requiresCompanyDetails("mandate_osi_client")).toBe(false);
  });

  it("every contract type that names buyer and supplier to each other waits", () => {
    for (const spec of CONTRACT_TYPE_SPECS) {
      const both = spec.parties.includes("buyer") && spec.parties.includes("supplier");
      expect(requiresCompanyDetails(spec.type), spec.type).toBe(both);
    }
  });
});

describe("what a company owes", () => {
  it("a full form is complete", () => {
    expect(missingCompanyDetails(FULL)).toEqual([]);
    expect(companyDetailsComplete(FULL)).toBe(true);
  });

  it("nothing given is everything missing — a company with no row yet", () => {
    expect(missingCompanyDetails(null)).toEqual([...REQUIRED_COMPANY_DETAILS]);
    expect(missingCompanyDetails(undefined)).toEqual([...REQUIRED_COMPANY_DETAILS]);
    expect(companyDetailsComplete(EMPTY_COMPANY_DETAILS)).toBe(false);
  });

  it("the website and the postal code are not owed", () => {
    expect(companyDetailsComplete({ ...FULL, website: "", postalCode: "" })).toBe(true);
  });

  it.each(REQUIRED_COMPANY_DETAILS.map((field) => [field]))("%s is owed", (field) => {
    expect(missingCompanyDetails({ ...FULL, [field]: "" })).toEqual([field]);
    // Spaces are not an answer, and neither is a stored null.
    expect(missingCompanyDetails({ ...FULL, [field]: "   " })).toEqual([field]);
    expect(missingCompanyDetails({ ...FULL, [field]: null })).toEqual([field]);
  });

  it("names what is missing in the order the form shows it", () => {
    expect(missingCompanyDetails({ ...FULL, phone: "", legalName: "", city: "" })).toEqual([
      "legalName",
      "city",
      "phone",
    ]);
  });

  it("every required field is a field of the form", () => {
    for (const field of REQUIRED_COMPANY_DETAILS) expect(COMPANY_DETAIL_FIELDS).toContain(field);
  });
});

describe("what is kept of what was typed", () => {
  it("trims, collapses spaces and cuts to length", () => {
    const kept = cleanCompanyDetails({
      ...FULL,
      legalName: "  Vannes   du Nord  inc. ",
      city: "x".repeat(500),
    });
    expect(kept.legalName).toBe("Vannes du Nord inc.");
    expect(kept.city).toHaveLength(80);
  });

  it("keeps a country only as two letters, in capitals", () => {
    expect(cleanCompanyDetails({ ...FULL, countryCode: "ca" }).countryCode).toBe("CA");
    expect(cleanCompanyDetails({ ...FULL, countryCode: "Canada" }).countryCode).toBe("");
    expect(cleanCompanyDetails({ ...FULL, countryCode: "C1" }).countryCode).toBe("");
  });

  it("anything that is not text is nothing", () => {
    const kept = cleanCompanyDetails({ legalName: 42, phone: null, city: undefined });
    expect(kept).toEqual(EMPTY_COMPANY_DETAILS);
  });

  it("a stored row reads as the eleven strings", () => {
    const row = { ...FULL, website: null, id: "x", updatedAt: new Date() };
    expect(toCompanyDetails(row)).toEqual({ ...FULL, website: "" });
  });
});

describe("may a signature be put on the contract", () => {
  const both = { buyer: true, supplier: true };

  it("yes, once both companies have given their details", () => {
    for (const side of ["buyer", "supplier", "staff"] as const) {
      expect(companyDetailsGate("purchase_order", side, both)).toBe("ok");
    }
  });

  it("the signer's own company comes first: it is what they can act on", () => {
    const none = { buyer: false, supplier: false };
    expect(companyDetailsGate("purchase_order", "buyer", none)).toBe("own_company_details");
    expect(companyDetailsGate("party_contract", "supplier", none)).toBe("own_company_details");
  });

  it("then the other company's — nobody signs before both are in", () => {
    expect(companyDetailsGate("purchase_order", "buyer", { buyer: true, supplier: false })).toBe(
      "other_company_details",
    );
    expect(companyDetailsGate("purchase_order", "supplier", { buyer: false, supplier: true })).toBe(
      "other_company_details",
    );
  });

  it("a paper signature recorded by staff waits like any other", () => {
    expect(companyDetailsGate("purchase_order", "staff", { buyer: true, supplier: false })).toBe(
      "company_details",
    );
    expect(companyDetailsGate("party_contract", "staff", { buyer: false, supplier: true })).toBe(
      "company_details",
    );
  });

  it("OSI's mandate never waits, whatever the companies have given", () => {
    const none = { buyer: false, supplier: false };
    for (const side of ["buyer", "supplier", "staff"] as const) {
      expect(companyDetailsGate("mandate_osi_client", side, none)).toBe("ok");
    }
  });
});

describe("what the contract page shows of a company", () => {
  it("its details once complete — a party reads who it contracts with", () => {
    const view = sideView("Vannes du Nord", FULL, false);
    expect(view.complete).toBe(true);
    expect(view.details).toEqual(FULL);
  });

  it("nothing of a half-filled form but what is missing", () => {
    const view = sideView("Vannes du Nord", { ...FULL, taxId: "" }, true);
    expect(view.complete).toBe(false);
    expect(view.details).toBeNull();
    expect(view.missing).toEqual(["taxId"]);
    expect(view.canEdit).toBe(true);
  });
});

// The rule holds only if EVERY way a signature is recorded asks it. These
// read the source: a fourth way that forgets fails here.
describe("every way of signing asks for the two companies' details", () => {
  it("the buyer's own signature and staff's paper record (signature-fns)", () => {
    const text = source("src/lib/signature-fns.ts");
    const writes = text.split('signatureStatus: "signed"').length - 1;
    const checks = text.split("await companyDetailsVerdict(").length - 1;
    expect(writes).toBeGreaterThan(0);
    expect(checks).toBe(writes);
  });

  it("the supplier's signature in the portal (signatures.ts)", () => {
    const text = source("src/server/signatures.ts");
    const sign = text.slice(text.indexOf("export async function signAsSupplier("));
    expect(sign.indexOf("companyDetailsVerdict(")).toBeGreaterThan(-1);
    expect(sign.indexOf("companyDetailsVerdict(")).toBeLessThan(
      sign.indexOf('signatureStatus: "signed"'),
    );
  });

  it("the page's buttons follow the same rule as the server", () => {
    const text = source("src/lib/contract-fns.ts");
    expect(text).toContain("canSignNow: detailsIn &&");
    expect(text).toMatch(/canRecordManualNow:\s+detailsIn &&/);
  });

  it("nothing is asked at sign-up", () => {
    for (const path of ["src/routes/signup.tsx", "src/server/auth.ts"]) {
      expect(source(path)).not.toContain("company-details");
    }
  });
});
