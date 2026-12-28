// Legal documents — the impure side (2026-12-28).
//
// Which documents exist and who accepts them is src/lib/legal.ts; this file
// reads and writes the three tables: `legal_version` (what staff published),
// `legal_draft` (what they are writing) and `legal_acceptance` (who accepted
// what).
//
// The published versions are cached in-process for a short TTL, like the
// platform settings: the root session asks on every navigation whether the
// account owes an acceptance, and that must cost nothing. Publishing busts
// the cache in this process.

import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import {
  LEGAL_BODY_MAX,
  LEGAL_DOCUMENT_KEYS,
  LEGAL_TITLE_MAX,
  coversAll,
  decodeAcceptances,
  isAcceptedDocument,
  isLegalDocumentKey,
  legalAudience,
  legalAudiences,
  nextAcceptanceFloor,
  owedAtSignup,
  pendingAcceptances,
  requiredDocuments,
  type AcceptanceRef,
  type LegalAudience,
  type LegalDocumentKey,
  type LegalDocumentView,
  type PublishedState,
} from "@/lib/legal";
import { DEFAULT_LEGAL_TEXT } from "@/lib/legal-content";
import { logAudit } from "@/server/audit";
import { callerAddress } from "@/server/rate-limit";

type VersionRow = typeof schema.legalVersion.$inferSelect;

const CACHE_TTL_MS = 30_000;

let cache: { at: number; current: Map<LegalDocumentKey, VersionRow> } | null = null;

export function bustLegalCache(): void {
  cache = null;
}

/** The version on the page today, per document. A document missing from the
 *  map has never been published. */
async function loadCurrent(): Promise<Map<LegalDocumentKey, VersionRow>> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.current;
  const rows = await db
    .selectDistinctOn([schema.legalVersion.documentKey])
    .from(schema.legalVersion)
    .orderBy(schema.legalVersion.documentKey, desc(schema.legalVersion.version));
  const current = new Map<LegalDocumentKey, VersionRow>();
  for (const row of rows) {
    if (isLegalDocumentKey(row.documentKey)) current.set(row.documentKey, row);
  }
  cache = { at: Date.now(), current };
  return current;
}

export async function publishedState(): Promise<PublishedState> {
  const state: PublishedState = {};
  for (const [key, row] of await loadCurrent()) {
    state[key] = { version: row.version, acceptanceFloor: row.acceptanceFloor };
  }
  return state;
}

function viewOf(key: LegalDocumentKey, row: VersionRow | undefined): LegalDocumentView {
  if (!row) {
    const text = DEFAULT_LEGAL_TEXT[key];
    return {
      key,
      version: null,
      publishedAt: null,
      title: { fr: text.fr.title, en: text.en.title },
      body: { fr: text.fr.body, en: text.en.body },
    };
  }
  return {
    key,
    version: row.version,
    publishedAt: row.publishedAt.toISOString(),
    title: { fr: row.titleFr, en: row.titleEn },
    body: { fr: row.bodyFr, en: row.bodyEn },
  };
}

/** A document as its page shows it: the published text, or the built-in one. */
export async function documentView(key: LegalDocumentKey): Promise<LegalDocumentView> {
  return viewOf(key, (await loadCurrent()).get(key));
}

/** The documents a population accepts, with their text — for a form that
 *  asks. Empty while none of them is published. */
export async function documentsOwedAtSignup(
  audience: LegalAudience,
): Promise<{ owed: AcceptanceRef[]; documents: LegalDocumentView[] }> {
  const current = await loadCurrent();
  const owed = owedAtSignup(audience, await publishedState());
  return { owed, documents: owed.map(({ key }) => viewOf(key, current.get(key))) };
}

/** Does this account hold a supplier link? One indexed read. */
export async function answersForSupplier(userId: string): Promise<boolean> {
  const [link] = await db
    .select({ id: schema.supplierUser.id })
    .from(schema.supplierUser)
    .where(eq(schema.supplierUser.userId, userId))
    .limit(1);
  return !!link;
}

/**
 * What this account still owes. Costs no query while nothing this population
 * accepts is published — which is every request until staff publish a text.
 */
export async function pendingFor(account: {
  id: string;
  accountType?: string | null | undefined;
  platformRole?: string | null | undefined;
}): Promise<AcceptanceRef[]> {
  // A buyer who also answers for a supplier owes both sets (2026-12-28).
  const audience = legalAudiences(
    account,
    legalAudience(account) === "buyer" && (await answersForSupplier(account.id)),
  );
  const published = await publishedState();
  const keys = requiredDocuments(audience).filter((key) => published[key]);
  if (keys.length === 0) return [];
  const accepted = await db
    .select({
      documentKey: schema.legalAcceptance.documentKey,
      version: schema.legalAcceptance.version,
    })
    .from(schema.legalAcceptance)
    .where(
      and(
        eq(schema.legalAcceptance.userId, account.id),
        inArray(schema.legalAcceptance.documentKey, [...keys]),
      ),
    );
  return pendingAcceptances(audience, published, accepted);
}

/** The documents this account still owes, with their text. */
export async function pendingDocumentsFor(
  account: Parameters<typeof pendingFor>[0],
): Promise<{ owed: AcceptanceRef[]; documents: LegalDocumentView[] }> {
  const owed = await pendingFor(account);
  const current = await loadCurrent();
  return { owed, documents: owed.map(({ key }) => viewOf(key, current.get(key))) };
}

/**
 * Write the proof. The caller has ALREADY checked that `refs` are documents
 * this account owes at the versions on the page — this function records what
 * it is handed.
 */
export async function recordAcceptances(input: {
  userId: string;
  userName?: string | null;
  refs: readonly AcceptanceRef[];
  locale: string;
  source: "signup" | "gate";
  readToEnd: boolean;
  headers: Headers | null | undefined;
}): Promise<void> {
  if (input.refs.length === 0) return;
  const address = input.headers ? callerAddress(input.headers) : "unknown";
  const userAgent = input.headers?.get("user-agent")?.slice(0, 300) ?? null;
  await db
    .insert(schema.legalAcceptance)
    .values(
      input.refs.map((ref) => ({
        id: crypto.randomUUID(),
        userId: input.userId,
        documentKey: ref.key,
        version: ref.version,
        locale: input.locale === "en" ? "en" : "fr",
        source: input.source,
        readToEnd: input.readToEnd,
        ipAddress: address === "unknown" ? null : address,
        userAgent,
      })),
    )
    .onConflictDoNothing();
  await logAudit({
    actorId: input.userId,
    actorName: input.userName ?? null,
    action: "legal.accepted",
    target: input.refs.map((ref) => `${ref.key}@${ref.version}`).join(","),
    detail: { source: input.source, readToEnd: input.readToEnd },
  });
}

/**
 * For a form that CREATES an account: what the new account owes, if what the
 * form sent covers it — null if it does not, and the account must not be
 * created. An empty list means nothing is published for this population.
 */
export async function acceptanceGivenAtSignup(
  audience: LegalAudience,
  legalAccepted: unknown,
): Promise<AcceptanceRef[] | null> {
  const { owed } = await documentsOwedAtSignup(audience);
  return coversAll(owed, decodeAcceptances(legalAccepted)) ? owed : null;
}

// ── staff: writing and publishing ────────────────────────────────────────

export type LegalTextInput = { titleFr: string; titleEn: string; bodyFr: string; bodyEn: string };

/** Both languages, both parts, within the limits — or the reason it is not. */
export function checkLegalText(input: LegalTextInput): "empty" | "too_long" | null {
  const text = {
    titleFr: input.titleFr.trim(),
    titleEn: input.titleEn.trim(),
    bodyFr: input.bodyFr.trim(),
    bodyEn: input.bodyEn.trim(),
  };
  if (!text.titleFr || !text.titleEn || !text.bodyFr || !text.bodyEn) return "empty";
  if (text.titleFr.length > LEGAL_TITLE_MAX || text.titleEn.length > LEGAL_TITLE_MAX) {
    return "too_long";
  }
  if (text.bodyFr.length > LEGAL_BODY_MAX || text.bodyEn.length > LEGAL_BODY_MAX) return "too_long";
  return null;
}

type Actor = { id: string; name: string };

/** Keep the text being written, without publishing it. */
export async function saveDraft(
  key: LegalDocumentKey,
  text: LegalTextInput,
  actor: Actor,
): Promise<void> {
  const values = {
    titleFr: text.titleFr.trim(),
    titleEn: text.titleEn.trim(),
    bodyFr: text.bodyFr,
    bodyEn: text.bodyEn,
    updatedAt: new Date(),
    updatedById: actor.id,
    updatedByName: actor.name,
  };
  await db
    .insert(schema.legalDraft)
    .values({ documentKey: key, ...values })
    .onConflictDoUpdate({ target: schema.legalDraft.documentKey, set: values });
}

export async function discardDraft(key: LegalDocumentKey): Promise<void> {
  await db.delete(schema.legalDraft).where(eq(schema.legalDraft.documentKey, key));
}

/**
 * Publish a new version. It is on the page the moment this returns; when it
 * sets a new floor, every account of the populations concerned owes it at
 * its next navigation.
 */
export async function publishVersion(
  key: LegalDocumentKey,
  text: LegalTextInput,
  options: { askAgain: boolean; note: string | null },
  actor: Actor,
): Promise<{ version: number; acceptanceFloor: number }> {
  const result = await db.transaction(async (tx) => {
    const [previous] = await tx
      .select({
        version: schema.legalVersion.version,
        acceptanceFloor: schema.legalVersion.acceptanceFloor,
      })
      .from(schema.legalVersion)
      .where(eq(schema.legalVersion.documentKey, key))
      .orderBy(desc(schema.legalVersion.version))
      .limit(1);
    // A document nobody accepts has no floor to move: it follows its version.
    const next = nextAcceptanceFloor(
      previous ?? null,
      options.askAgain || !isAcceptedDocument(key),
    );
    // Two people publishing at once: the unique index refuses the second.
    await tx.insert(schema.legalVersion).values({
      id: crypto.randomUUID(),
      documentKey: key,
      version: next.version,
      acceptanceFloor: next.acceptanceFloor,
      titleFr: text.titleFr.trim(),
      titleEn: text.titleEn.trim(),
      bodyFr: text.bodyFr.trim(),
      bodyEn: text.bodyEn.trim(),
      note: options.note,
      publishedById: actor.id,
      publishedByName: actor.name,
    });
    await tx.delete(schema.legalDraft).where(eq(schema.legalDraft.documentKey, key));
    return next;
  });
  bustLegalCache();
  await logAudit({
    actorId: actor.id,
    actorName: actor.name,
    action: "legal.published",
    target: key,
    detail: {
      version: result.version,
      acceptanceFloor: result.acceptanceFloor,
      note: options.note,
    },
  });
  return result;
}

export type LegalAdminDocument = {
  key: LegalDocumentKey;
  /** Whether any population is asked to accept this document. */
  accepted: boolean;
  current: LegalDocumentView;
  acceptanceFloor: number | null;
  /** Accounts holding an acceptance that still counts. Null for a document
   *  nobody accepts, or never published. */
  acceptedCount: number | null;
  draft: (LegalTextInput & { updatedAt: string; updatedByName: string | null }) | null;
  history: {
    version: number;
    publishedAt: string;
    publishedByName: string | null;
    note: string | null;
    /** This version set a new floor: accounts were asked to accept again. */
    askedAgain: boolean;
  }[];
};

/** Everything the editor shows, uncached — it must show the table as it is. */
export async function adminOverview(): Promise<LegalAdminDocument[]> {
  bustLegalCache();
  const current = await loadCurrent();
  const [drafts, history] = await Promise.all([
    db.select().from(schema.legalDraft),
    db
      .select({
        documentKey: schema.legalVersion.documentKey,
        version: schema.legalVersion.version,
        acceptanceFloor: schema.legalVersion.acceptanceFloor,
        publishedAt: schema.legalVersion.publishedAt,
        publishedByName: schema.legalVersion.publishedByName,
        note: schema.legalVersion.note,
      })
      .from(schema.legalVersion)
      .orderBy(desc(schema.legalVersion.version)),
  ]);
  const documents: LegalAdminDocument[] = [];
  for (const key of LEGAL_DOCUMENT_KEYS) {
    const row = current.get(key);
    const accepted = isAcceptedDocument(key);
    let acceptedCount: number | null = null;
    if (row && accepted) {
      const [counted] = await db
        .select({ count: sql<number>`count(distinct ${schema.legalAcceptance.userId})::int` })
        .from(schema.legalAcceptance)
        .where(
          and(
            eq(schema.legalAcceptance.documentKey, key),
            gte(schema.legalAcceptance.version, row.acceptanceFloor),
          ),
        );
      acceptedCount = counted?.count ?? 0;
    }
    const draft = drafts.find((candidate) => candidate.documentKey === key);
    documents.push({
      key,
      accepted,
      current: viewOf(key, row),
      acceptanceFloor: row?.acceptanceFloor ?? null,
      acceptedCount,
      draft: draft
        ? {
            titleFr: draft.titleFr,
            titleEn: draft.titleEn,
            bodyFr: draft.bodyFr,
            bodyEn: draft.bodyEn,
            updatedAt: draft.updatedAt.toISOString(),
            updatedByName: draft.updatedByName,
          }
        : null,
      history: history
        .filter((version) => version.documentKey === key)
        .map((version) => ({
          version: version.version,
          publishedAt: version.publishedAt.toISOString(),
          publishedByName: version.publishedByName,
          note: version.note,
          askedAgain: version.acceptanceFloor === version.version,
        })),
    });
  }
  return documents;
}
