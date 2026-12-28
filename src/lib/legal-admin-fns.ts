// Legal documents — the staff editor's server functions
// (/interne/documents-legaux, 2026-12-28).
//
// Behind the `settings` permission — owner by default (src/lib/roles.ts): a
// published text is what every account is held to, which is the same weight
// as a platform setting.

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LEGAL_BODY_MAX, LEGAL_DOCUMENT_KEYS, LEGAL_TITLE_MAX } from "@/lib/legal";
import type { LegalAdminDocument } from "@/server/legal";

export type { LegalAdminDocument };

async function requireLegalAdmin() {
  const [{ auth }, { getRequest }] = await Promise.all([
    import("@/server/auth"),
    import("@tanstack/react-start/server"),
  ]);
  const session = await auth.api.getSession({ headers: getRequest().headers });
  if (!session) return null;
  // Staff powers only from the internal workspace (2026-08-27).
  const { effectiveHasPermission } = await import("@/server/workspace-guard");
  if (!(await effectiveHasPermission(session, "settings"))) return null;
  return session;
}

export const getLegalAdminFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ documents: LegalAdminDocument[] }> => {
    const session = await requireLegalAdmin();
    if (!session) return { documents: [] };
    const { adminOverview } = await import("@/server/legal");
    return { documents: await adminOverview() };
  },
);

// Bounded here so nothing oversized reaches the handler; emptiness is
// checked there, because a draft may be half written and a version may not.
const textSchema = z.object({
  key: z.enum(LEGAL_DOCUMENT_KEYS),
  titleFr: z.string().max(LEGAL_TITLE_MAX),
  titleEn: z.string().max(LEGAL_TITLE_MAX),
  bodyFr: z.string().max(LEGAL_BODY_MAX),
  bodyEn: z.string().max(LEGAL_BODY_MAX),
});

export type LegalWriteResult = { ok: true } | { ok: false; reason: "forbidden" | "empty" };

/** Keep the text being written, without publishing it. */
export const saveLegalDraftFn = createServerFn({ method: "POST" })
  .inputValidator(textSchema)
  .handler(async ({ data }): Promise<LegalWriteResult> => {
    const session = await requireLegalAdmin();
    if (!session) return { ok: false, reason: "forbidden" };
    const { saveDraft } = await import("@/server/legal");
    const { key, ...text } = data;
    await saveDraft(key, text, { id: session.user.id, name: session.user.name });
    return { ok: true };
  });

/** Throw the draft away: the editor goes back to the published text. */
export const discardLegalDraftFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ key: z.enum(LEGAL_DOCUMENT_KEYS) }))
  .handler(async ({ data }): Promise<LegalWriteResult> => {
    const session = await requireLegalAdmin();
    if (!session) return { ok: false, reason: "forbidden" };
    const { discardDraft } = await import("@/server/legal");
    await discardDraft(data.key);
    return { ok: true };
  });

export type LegalPublishResult =
  | { ok: true; version: number }
  /** `conflict`: someone else published this document at the same moment. */
  | { ok: false; reason: "forbidden" | "empty" | "conflict" };

/**
 * Publish a new version: it replaces the page's text at once. `askAgain`
 * sends every account concerned back to the acceptance page; without it, an
 * acceptance of the previous version still counts.
 */
export const publishLegalFn = createServerFn({ method: "POST" })
  .inputValidator(
    textSchema.extend({
      askAgain: z.boolean(),
      note: z.string().trim().max(300).default(""),
    }),
  )
  .handler(async ({ data }): Promise<LegalPublishResult> => {
    const session = await requireLegalAdmin();
    if (!session) return { ok: false, reason: "forbidden" };
    const { checkLegalText, publishVersion } = await import("@/server/legal");
    const { key, askAgain, note, ...text } = data;
    // `too_long` cannot happen past the validator above; both read as "this
    // text cannot be published as it is".
    if (checkLegalText(text)) return { ok: false, reason: "empty" };
    try {
      const published = await publishVersion(
        key,
        text,
        { askAgain, note: note || null },
        { id: session.user.id, name: session.user.name },
      );
      return { ok: true, version: published.version };
    } catch (error) {
      // The unique index on (document, version): a second publication of the
      // same number, made at the same moment.
      if ((error as { code?: string; cause?: { code?: string } }).cause?.code === "23505") {
        return { ok: false, reason: "conflict" };
      }
      if ((error as { code?: string }).code === "23505") return { ok: false, reason: "conflict" };
      throw error;
    }
  });
