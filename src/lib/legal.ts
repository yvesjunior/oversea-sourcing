// Legal documents and their acceptance (2026-12-28) — the pure side.
//
// WHICH documents exist, where their pages are and who must accept them is
// code. Their TEXT is data: staff write and publish it from the dashboard
// (`legal_version`), and what accounts did with it is data too
// (`legal_acceptance`).
//
// Client-safe: no server import. The impure side is src/server/legal.ts.

import { externalKind, isExternalAccount } from "@/lib/account-types";

export const LEGAL_DOCUMENT_KEYS = [
  "terms_client",
  "terms_supplier",
  "privacy",
  "cookies",
  "legal_notice",
] as const;
export type LegalDocumentKey = (typeof LEGAL_DOCUMENT_KEYS)[number];

export function isLegalDocumentKey(value: unknown): value is LegalDocumentKey {
  return (LEGAL_DOCUMENT_KEYS as readonly unknown[]).includes(value);
}

/** The address of each document's page: `/legal/<slug>`. */
export const LEGAL_SLUGS: Record<LegalDocumentKey, string> = {
  terms_client: "conditions",
  terms_supplier: "conditions-fournisseur",
  privacy: "confidentialite",
  cookies: "temoins",
  legal_notice: "mentions-legales",
};

/** The documents linked from every footer, in the order they are shown. */
export const FOOTER_DOCUMENTS: readonly LegalDocumentKey[] = [
  "terms_client",
  "privacy",
  "cookies",
  "legal_notice",
];

/** The same line on an external account's pages: ITS terms, not a buyer's.
 *  A partner's person has no contract of their own here yet. */
export const SURFACE_FOOTER_DOCUMENTS: Record<"supplier" | "partner", readonly LegalDocumentKey[]> =
  {
    supplier: ["terms_supplier", "privacy", "cookies", "legal_notice"],
    partner: ["privacy", "cookies", "legal_notice"],
  };

export function documentKeyBySlug(slug: string): LegalDocumentKey | null {
  return LEGAL_DOCUMENT_KEYS.find((key) => LEGAL_SLUGS[key] === slug) ?? null;
}

export function legalPath(key: LegalDocumentKey): string {
  return `/legal/${LEGAL_SLUGS[key]}`;
}

/** A document as a page shows it. `version` is null while it has never been
 *  published: the text is then the built-in provisional one. */
export type LegalDocumentView = {
  key: LegalDocumentKey;
  version: number | null;
  publishedAt: string | null;
  title: { fr: string; en: string };
  body: { fr: string; en: string };
};

// ── who accepts what ─────────────────────────────────────────────────────

/**
 * The four populations, as far as legal documents go.
 *
 * `staff` accept nothing: they act for OSI, and the client contract is not
 * theirs to sign. Decided by the account's STORED platform role — not the
 * effective one, which drops to `user` whenever a staff member stands in
 * their personal workspace, and would ask them there.
 */
export type LegalAudience = "buyer" | "supplier" | "partner" | "staff";

export function legalAudience(account: {
  accountType?: string | null | undefined;
  platformRole?: string | null | undefined;
}): LegalAudience {
  if (isExternalAccount(account.accountType)) {
    // An account type nobody recognises is treated as the external kind with
    // the least, as the session does.
    return externalKind(account.accountType) ?? "supplier";
  }
  const role = account.platformRole ?? "user";
  return role === "user" ? "buyer" : "staff";
}

const REQUIRED: Record<LegalAudience, readonly LegalDocumentKey[]> = {
  buyer: ["terms_client", "privacy"],
  supplier: ["terms_supplier", "privacy"],
  // A partner's own contract comes with the legal work on that portal; until
  // then a partner's person accepts the privacy policy only.
  partner: ["privacy"],
  staff: [],
};

/**
 * One population, or several: a buyer who also answers for a supplier
 * (2026-12-28) is both, and owes what each of them owes.
 */
export type LegalAudiences = LegalAudience | readonly LegalAudience[];

/**
 * The populations an account belongs to. One — except a buyer's account that
 * holds a supplier link, which accepts the supplier terms beside the client's.
 * Staff stay staff: they are never given a supplier's seat.
 */
export function legalAudiences(
  account: Parameters<typeof legalAudience>[0],
  answersForSupplier: boolean,
): readonly LegalAudience[] {
  const own = legalAudience(account);
  return own === "buyer" && answersForSupplier ? ["buyer", "supplier"] : [own];
}

/** The documents these populations accept — once they are published. Each
 *  document once, in the order the populations are given. */
export function requiredDocuments(audiences: LegalAudiences): readonly LegalDocumentKey[] {
  const list = typeof audiences === "string" ? [audiences] : audiences;
  const keys: LegalDocumentKey[] = [];
  for (const audience of list) {
    for (const key of REQUIRED[audience]) if (!keys.includes(key)) keys.push(key);
  }
  return keys;
}

/** Does any population accept this document? Publishing a new version of the
 *  others (cookies, legal notice) never asks anybody anything. */
export function isAcceptedDocument(key: LegalDocumentKey): boolean {
  return Object.values(REQUIRED).some((keys) => keys.includes(key));
}

/** What is published now, per document: the version on the page, and the
 *  oldest version whose acceptance still counts. */
export type PublishedState = Partial<
  Record<LegalDocumentKey, { version: number; acceptanceFloor: number }>
>;

/** A document at a version — what an acceptance names. */
export type AcceptanceRef = { key: LegalDocumentKey; version: number };

/**
 * What a NEW account of this population must accept: every required document
 * that is published, at the version on the page today. A document nobody has
 * published is not asked — there is no text of OSI's to accept.
 */
export function owedAtSignup(audience: LegalAudiences, published: PublishedState): AcceptanceRef[] {
  const owed: AcceptanceRef[] = [];
  for (const key of requiredDocuments(audience)) {
    const state = published[key];
    if (state) owed.push({ key, version: state.version });
  }
  return owed;
}

/**
 * What an EXISTING account still owes: the required, published documents it
 * has not accepted at a version that still counts (`acceptanceFloor` or
 * later). The version it is then shown, and accepts, is today's.
 */
export function pendingAcceptances(
  audience: LegalAudiences,
  published: PublishedState,
  accepted: readonly { documentKey: string; version: number }[],
): AcceptanceRef[] {
  return owedAtSignup(audience, published).filter(({ key }) => {
    const floor = published[key]!.acceptanceFloor;
    return !accepted.some((row) => row.documentKey === key && row.version >= floor);
  });
}

/**
 * The floor of a version about to be published. The first version of a
 * document is always its own floor; after that it is staff's choice — a new
 * floor ("ask users to accept again") or the previous one carried over.
 */
export function nextAcceptanceFloor(
  previous: { version: number; acceptanceFloor: number } | null,
  askAgain: boolean,
): { version: number; acceptanceFloor: number } {
  if (!previous) return { version: 1, acceptanceFloor: 1 };
  const version = previous.version + 1;
  return { version, acceptanceFloor: askAgain ? version : previous.acceptanceFloor };
}

// ── what a form sends ────────────────────────────────────────────────────

/** `terms_client@3,privacy@1` — one plain string, because the sign-up
 *  payload travels through better-auth, which passes strings untouched. */
export function encodeAcceptances(refs: readonly AcceptanceRef[]): string {
  return refs.map((ref) => `${ref.key}@${ref.version}`).join(",");
}

/** The reverse, tolerant: anything that is not a known document at a whole
 *  version is dropped, so a malformed payload reads as "nothing accepted". */
export function decodeAcceptances(raw: unknown): AcceptanceRef[] {
  if (typeof raw !== "string") return [];
  const refs: AcceptanceRef[] = [];
  for (const part of raw.split(",")) {
    const [key, rawVersion] = part.trim().split("@");
    if (!isLegalDocumentKey(key) || !rawVersion || !/^\d{1,9}$/.test(rawVersion)) continue;
    if (refs.some((ref) => ref.key === key)) continue;
    refs.push({ key, version: Number(rawVersion) });
  }
  return refs;
}

/**
 * Does what the form sent cover what is owed? Every owed document must be
 * named AT the version owed: a tab left open while staff published a new
 * version must not record an acceptance of a text it never displayed.
 */
export function coversAll(
  owed: readonly AcceptanceRef[],
  given: readonly AcceptanceRef[],
): boolean {
  return owed.every((required) =>
    given.some((ref) => ref.key === required.key && ref.version === required.version),
  );
}

// ── where a session with something owed may go ───────────────────────────

/** The page that asks. */
export const ACCEPTANCE_PATH = "/acceptation";

/**
 * Pages open to a session that still owes an acceptance: the page that asks,
 * and the documents themselves — one cannot be asked to accept a text one is
 * not allowed to open.
 */
export function openWhileAcceptancePending(pathname: string): boolean {
  return (
    pathname === ACCEPTANCE_PATH || pathname.startsWith("/legal/") || pathname.startsWith("/api/")
  );
}

// ── the text format ──────────────────────────────────────────────────────

/** Limits of what staff may publish. */
export const LEGAL_TITLE_MAX = 160;
export const LEGAL_BODY_MAX = 200_000;

/**
 * A document's body is plain text with four conventions, and nothing else —
 * no HTML, no links, nothing a pasted text could smuggle in:
 *
 *   # Title, ## Section, ### Sub-section   a heading
 *   - item  (or * item)                    a bulleted list
 *   1. item                                a numbered list
 *   **bold**                               inside any line
 *
 * Lines separated by a blank line are paragraphs; a single line break inside
 * a paragraph is kept, because that is how a pasted contract is laid out.
 */
export type LegalBlock =
  | { kind: "heading"; level: 1 | 2 | 3; text: string }
  | { kind: "paragraph"; lines: string[] }
  | { kind: "list"; ordered: boolean; items: string[] };

export function parseLegalBody(body: string): LegalBlock[] {
  const blocks: LegalBlock[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", lines: paragraph });
    if (list) blocks.push({ kind: "list", ...list });
    paragraph = [];
    list = null;
  };
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      blocks.push({
        kind: "heading",
        level: heading[1]!.length as 1 | 2 | 3,
        text: heading[2]!.trim(),
      });
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d{1,3}[.)]\s+(.+)$/.exec(line);
    const item = bullet ?? numbered;
    if (item) {
      const ordered = !bullet;
      if (paragraph.length || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push(item[1]!.trim());
      continue;
    }
    if (list) flush();
    paragraph.push(line);
  }
  flush();
  return blocks;
}

/** A line cut into plain and bold runs. An unclosed `**` stays as typed. */
export function parseInline(text: string): { text: string; bold: boolean }[] {
  const runs: { text: string; bold: boolean }[] = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let cursor = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > cursor) runs.push({ text: text.slice(cursor, match.index), bold: false });
    runs.push({ text: match[1]!, bold: true });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor), bold: false });
  return runs;
}
