// Legal documents — the server functions every visitor and every account
// uses (2026-12-28). The staff editor's are in src/lib/legal-admin-fns.ts.
//
// Two are PUBLIC (they read no session): a document's text is published to
// the world, and a sign-up form must show it to someone who has no account.
// Two are opened to EVERY account, external ones included — a supplier's
// person accepts terms too — and so read their session through
// `getAnySession`. All four are listed in src/lib/external-access.ts.

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  LEGAL_DOCUMENT_KEYS,
  coversAll,
  type AcceptanceRef,
  type LegalDocumentView,
} from "@/lib/legal";

export type OwedDocuments = { owed: AcceptanceRef[]; documents: LegalDocumentView[] };

/** One document, as its page shows it: the published text, or the built-in
 *  provisional one while nothing is published. */
export const getLegalDocumentFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ key: z.enum(LEGAL_DOCUMENT_KEYS) }))
  .handler(async ({ data }): Promise<LegalDocumentView> => {
    const { documentView } = await import("@/server/legal");
    return documentView(data.key);
  });

/** What a new account of this kind must read and accept, with the text.
 *  Empty while none of its documents is published. */
export const getSignupTermsFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ audience: z.enum(["buyer", "supplier", "partner"]) }))
  .handler(async ({ data }): Promise<OwedDocuments> => {
    const { documentsOwedAtSignup } = await import("@/server/legal");
    return documentsOwedAtSignup(data.audience);
  });

/** What the caller's own account still owes, with the text. */
export const getPendingLegalFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<OwedDocuments> => {
    const [{ getAnySession }, { getRequest }, { pendingDocumentsFor }] = await Promise.all([
      import("@/server/auth"),
      import("@tanstack/react-start/server"),
      import("@/server/legal"),
    ]);
    const session = await getAnySession(getRequest().headers);
    if (!session) return { owed: [], documents: [] };
    return pendingDocumentsFor(session.user);
  },
);

export type AcceptLegalResult =
  | { ok: true }
  /** `outdated`: a version was published while the page was open — the page
   *  reloads and shows the text now owed. */
  | { ok: false; reason: "signed_out" | "outdated" | "unread" };

/** The caller's own acceptance of what their own account owes. */
export const acceptLegalFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accepted: z
        .array(z.object({ key: z.enum(LEGAL_DOCUMENT_KEYS), version: z.number().int().min(1) }))
        .max(LEGAL_DOCUMENT_KEYS.length),
      readToEnd: z.boolean(),
      locale: z.enum(["fr", "en"]),
    }),
  )
  .handler(async ({ data }): Promise<AcceptLegalResult> => {
    const [{ getAnySession }, { getRequest }, { pendingFor, recordAcceptances }] =
      await Promise.all([
        import("@/server/auth"),
        import("@tanstack/react-start/server"),
        import("@/server/legal"),
      ]);
    const headers = getRequest().headers;
    const session = await getAnySession(headers);
    if (!session) return { ok: false, reason: "signed_out" };
    // The page lets the box be ticked only once each text has been scrolled
    // to its end; a call that says otherwise did not come from the page.
    if (!data.readToEnd) return { ok: false, reason: "unread" };
    const owed = await pendingFor(session.user);
    if (!coversAll(owed, data.accepted)) return { ok: false, reason: "outdated" };
    await recordAcceptances({
      userId: session.user.id,
      userName: session.user.name,
      // What is OWED, not what was sent: a call cannot record an acceptance
      // of a document its account is not asked for.
      refs: owed,
      locale: data.locale,
      source: "gate",
      readToEnd: true,
      headers,
    });
    return { ok: true };
  });
