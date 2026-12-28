// Who a supplier is, to a buyer (2026-12-28) — the vocabulary, pure and
// client-safe. The reads and writes are src/server/supplier-identity.ts.
//
// THE RULE. A buyer learns a supplier's name once they have signed the OSI
// mandate of a dossier with that supplier — never before. Until then the
// supplier is a NUMBER on the request: « Fournisseur 2 ». What stays visible
// is what a buyer needs to choose: the country, whether OSI verified the
// company, the score, and the offer's own terms. What is hidden is whatever
// lets them pick up the phone without OSI: the name, the website, the page the
// search read it from, the description the search wrote (it names the company
// more often than not), and the files attached to an offer (letterhead).
//
// Staff always read real names. A staff member standing in their own
// workspace is a buyer there, and reads numbers like any other.
//
// The hiding is done where the data is READ, on the server: a hidden name
// never reaches the browser, so no page can forget to hide it.

export type IdentityLocale = "fr" | "en";

export function identityLocale(locale: string | null | undefined): IdentityLocale {
  return locale === "en" ? "en" : "fr";
}

/**
 * The label a hidden supplier wears. `number` is null for the one case that
 * has no number: an offer whose supplier row no longer exists.
 */
export function supplierAlias(number: number | null, locale: IdentityLocale): string {
  const word = locale === "en" ? "Supplier" : "Fournisseur";
  return number === null ? word : `${word} ${number}`;
}

/** Both languages at once — for an email, which cannot re-render. */
export function supplierAliasBoth(number: number | null): { fr: string; en: string } {
  return { fr: supplierAlias(number, "fr"), en: supplierAlias(number, "en") };
}

/**
 * Assign numbers to the suppliers of a request that have none yet.
 *
 * `taken` is what the request already holds; `wanted` the suppliers about to
 * be shown, IN THE ORDER THEY WILL BE SHOWN — so a report read for the first
 * time numbers its suppliers by rank. A supplier already numbered keeps its
 * number whatever its place today. Returns only the NEW assignments.
 */
export function assignAliasNumbers(
  taken: ReadonlyMap<string, number>,
  wanted: readonly string[],
): Map<string, number> {
  let next = 0;
  for (const number of taken.values()) next = Math.max(next, number);
  const fresh = new Map<string, number>();
  for (const supplierId of wanted) {
    if (taken.has(supplierId) || fresh.has(supplierId)) continue;
    next += 1;
    fresh.set(supplierId, next);
  }
  return fresh;
}

/**
 * Does this signature reveal the two sides to each other? Only the BUYER's
 * signature on the OSI MANDATE does: it is the one document in which the
 * buyer commits to OSI's role before knowing who the supplier is.
 */
export function signatureReveals(
  contractType: string,
  parties: ReadonlyArray<{ role: string; signatureStatus: string }>,
): boolean {
  if (contractType !== "mandate_osi_client") return false;
  return parties.some((party) => party.role === "buyer" && party.signatureStatus === "signed");
}
