// Company details at contract time (2026-12-28) — the pure half.
//
// The owner, on the meeting list's "company validation": "that validation is
// only require when a contract is about to be made between party for an
// order, all parties should provide detailed information of their company,
// not needed are account creation time".
//
// So nothing is asked at sign-up and nothing is closed while a customer
// searches, compares or receives offers. The check sits on ONE step: a
// contract that binds the buyer and the supplier to each other for an order
// (the purchase order, or a contract one of them brought) is not signed —
// in the platform, in the portal, or on paper recorded by staff — until BOTH
// companies have given their details. OSI's own mandate is between OSI and
// its client and is not such a contract.
//
// Three rules, decided here so they can be tested without a database:
//
//   WHICH     the contracts that name both sides (`namesBothSides`).
//   WHAT      the fields in REQUIRED_COMPANY_DETAILS. Given once per company;
//             the next contract does not ask again.
//   NO REVIEW providing them is enough. Nobody at OSI approves them: the step
//             opens the moment the last field is in. Staff read them on the
//             contract, and may type a supplier's from its paperwork.
//
// The reads and writes live in src/server/company-details.ts.

import { z } from "zod";
import type { ContractType } from "@/database/schema";
import { namesBothSides } from "@/lib/contract-types";

/** Every field of a company's details, in the order a form shows them. */
export const COMPANY_DETAIL_FIELDS = [
  "legalName",
  "registrationNumber",
  "taxId",
  "addressLine",
  "city",
  "postalCode",
  "countryCode",
  "phone",
  "website",
  "signatoryName",
  "signatoryTitle",
] as const;

export type CompanyDetailField = (typeof COMPANY_DETAIL_FIELDS)[number];
export type CompanyDetails = Record<CompanyDetailField, string>;

/**
 * What a company owes before an order contract is signed. Not the website
 * (not every company has one) and not the postal code (not every country
 * does). No document and no bank details: decided 2026-12-28.
 */
export const REQUIRED_COMPANY_DETAILS: readonly CompanyDetailField[] = [
  "legalName",
  "registrationNumber",
  "taxId",
  "addressLine",
  "city",
  "countryCode",
  "phone",
  "signatoryName",
  "signatoryTitle",
];

/** The longest value kept per field — one table, for the form and the server. */
export const COMPANY_DETAIL_MAX: Record<CompanyDetailField, number> = {
  legalName: 160,
  registrationNumber: 60,
  taxId: 60,
  addressLine: 200,
  city: 80,
  postalCode: 20,
  countryCode: 2,
  phone: 40,
  website: 200,
  signatoryName: 120,
  signatoryTitle: 120,
};

/** What a form may send: eleven strings, generously bounded —
 *  `cleanCompanyDetails` is what trims and cuts. */
const typed = z.string().max(400);
export const companyDetailsInput = z.object({
  legalName: typed,
  registrationNumber: typed,
  taxId: typed,
  addressLine: typed,
  city: typed,
  postalCode: typed,
  countryCode: typed,
  phone: typed,
  website: typed,
  signatoryName: typed,
  signatoryTitle: typed,
});

export const EMPTY_COMPANY_DETAILS: CompanyDetails = {
  legalName: "",
  registrationNumber: "",
  taxId: "",
  addressLine: "",
  city: "",
  postalCode: "",
  countryCode: "",
  phone: "",
  website: "",
  signatoryName: "",
  signatoryTitle: "",
};

/** A stored row (nulls, extra columns) as the eleven strings. */
export function toCompanyDetails(
  row: Partial<Record<CompanyDetailField, string | null>> | null | undefined,
): CompanyDetails {
  const details = { ...EMPTY_COMPANY_DETAILS };
  if (!row) return details;
  for (const field of COMPANY_DETAIL_FIELDS) details[field] = (row[field] ?? "").trim();
  return details;
}

/** What was typed, as it is kept: trimmed, cut to length, the country as two
 *  capital letters or nothing. */
export function cleanCompanyDetails(
  raw: Partial<Record<CompanyDetailField, unknown>>,
): CompanyDetails {
  const details = { ...EMPTY_COMPANY_DETAILS };
  for (const field of COMPANY_DETAIL_FIELDS) {
    const value = raw[field];
    const typed = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
    // The country is judged whole, BEFORE any cut: "Canada" is not "CA".
    details[field] =
      field === "countryCode"
        ? /^[A-Za-z]{2}$/.test(typed)
          ? typed.toUpperCase()
          : ""
        : typed.slice(0, COMPANY_DETAIL_MAX[field]);
  }
  return details;
}

/** The required fields still empty, in form order. */
export function missingCompanyDetails(
  details: Partial<Record<CompanyDetailField, string | null>> | null | undefined,
): CompanyDetailField[] {
  const clean = toCompanyDetails(details);
  return REQUIRED_COMPANY_DETAILS.filter((field) => clean[field] === "");
}

export function companyDetailsComplete(
  details: Partial<Record<CompanyDetailField, string | null>> | null | undefined,
): boolean {
  return missingCompanyDetails(details).length === 0;
}

/** Does signing this contract wait for both companies' details? */
export function requiresCompanyDetails(type: ContractType): boolean {
  return namesBothSides(type);
}

export type CompanySide = "buyer" | "supplier";

export type CompanyDetailsRefusal =
  /** The caller's own company has not given its details. */
  | "own_company_details"
  /** The other company has not. */
  | "other_company_details"
  /** Staff, recording a paper signature: one of the two is missing. */
  | "company_details";

/**
 * May a signature be put on this contract, as far as company details go?
 *
 * `side` is who is about to sign — or `"staff"` for a paper signature staff
 * record. Their OWN company first: it is the one thing they can act on.
 */
export function companyDetailsGate(
  type: ContractType,
  side: CompanySide | "staff",
  complete: { buyer: boolean; supplier: boolean },
): "ok" | CompanyDetailsRefusal {
  if (!requiresCompanyDetails(type)) return "ok";
  if (complete.buyer && complete.supplier) return "ok";
  if (side === "staff") return "company_details";
  return complete[side] ? "other_company_details" : "own_company_details";
}

/** One company on a contract, as the contract page shows it. */
export type CompanySideView = {
  /** The name the contract already carries for this party. */
  name: string;
  complete: boolean;
  missing: CompanyDetailField[];
  /** The details, once complete — a party reads who it is contracting with.
   *  Null until then: half a form is nobody's business but its author's. */
  details: CompanyDetails | null;
  /** May the reader fill or correct this company's details? */
  canEdit: boolean;
};

/** What the contract page shows about the two companies. Null on a contract
 *  that does not wait for them (OSI's mandate). */
export type ContractCompanies = {
  buyer: CompanySideView;
  supplier: CompanySideView;
  /** Both complete: signatures are open as far as this rule goes. */
  ready: boolean;
};

export function sideView(
  name: string,
  details: CompanyDetails | null,
  canEdit: boolean,
): CompanySideView {
  const missing = missingCompanyDetails(details);
  return {
    name,
    complete: missing.length === 0,
    missing,
    details: missing.length === 0 ? toCompanyDetails(details) : null,
    canEdit,
  };
}
