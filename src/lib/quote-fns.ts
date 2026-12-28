// Soumissions (Phase P2) — parcours steps 05-08.
//
// The BUYER picks which of their Top-N to approach (owner 2026-08-29: "the
// buyer picks"); OSI sends the requests; staff record what comes back. The
// supplier never touches the platform, so every offer reaches us through a
// human and is keyed in by staff — that is the whole shape of this file.
//
// Why the response data lives here at all: `requested_at → responded_at`, MOQ,
// lead time and price are the outcomes ADR-001 called the moat. They arrive as
// a by-product of the tab the brief asked for.

import { createServerFn } from "@tanstack/react-start";
import type { OfferEnrichment } from "@/lib/partner-case";
import type { QuoteChannel, QuoteDeclineReason } from "@/database/schema";
import { z } from "zod";
import { isQuoteExpired } from "@/lib/deal-status";
import type { QuoteStatus } from "@/database/schema";

export type QuoteView = {
  id: string;
  requestId: string;
  requestTitle: string;
  /** The customer account this quote belongs to. Staff lists carry every
   *  account at once, so the row has to name its own — and the filter keys on
   *  the id, never the name. */
  organizationId: string;
  organizationName: string;
  supplierId: string | null;
  supplierName: string;
  /** Set on a buyer's list while the supplier is still a number to them:
   *  `supplierName` is then « Fournisseur 2 » and `notes` is withheld. */
  supplierHidden?: boolean;
  status: QuoteStatus;
  amountCents: number | null;
  currency: string | null;
  quantity: string | null;
  moq: string | null;
  leadTimeDays: number | null;
  incoterm: string | null;
  paymentTerms: string | null;
  notes: string | null;
  /** ISO strings — the client formats. */
  requestedAt: string;
  respondedAt: string | null;
  /** When OSI actually sent the request to the supplier — null until staff
   *  mark it sent, and on every row created before 2026-09-12. */
  sentAt: string | null;
  /** Why the offer is out of the running. Only set when status is `declined`. */
  declineReason: QuoteDeclineReason | null;
  /** Until when the offer stands (owner 2026-09-14: one month by default,
   *  staff may set another date). Null on rows recorded before the rule. */
  validUntil: string | null;
  /** DERIVED at read time: a received offer whose `validUntil` has passed.
   *  The buyer may ask that supplier again from the same request; nobody may
   *  accept or correct it. */
  expired: boolean;
  /** Hours between the ask and the answer; null until they answer. The
   *  supplier-responsiveness signal, computed rather than stored. */
  responseHours: number | null;
  /** Which clock `responseHours` was measured from. `requested` means the row
   *  predates `sent_at` or was never marked sent, so the figure still includes
   *  OSI's own lag — do not present it as a supplier metric without saying so. */
  responseFrom: "sent" | "requested";
  /** The route the answer came by (V08) — `staff` = keyed in by OSI from the
   *  supplier's email, `portal` = entered by the supplier. Null while there is
   *  no answer. */
  channel: QuoteChannel | null;
  /**
   * STAFF LIST ONLY (V08). Set when this quote was declined as unanswered by
   * its round closing AND an answer that arrived in time may still be typed
   * in: the instant the round closed, which the answer must not postdate.
   * Null everywhere else — the door is shut, or the reader is not staff.
   */
  lateAnswerUntil: string | null;
  /** The request is on the PACK flow (V06): its RFQ is sent by the platform,
   *  from the dossier, as one batch — so the manual « marquer comme envoyée »
   *  does not apply. Only ever true on the staff list; a workspace's own list
   *  contains no pack-flow quote at all. */
  onPackFlow: boolean;
  /** What partners added to this offer (V22) — freight, insurance, duties,
   *  inspection: the figure that counts for each. Empty when nobody did. */
  enrichments: OfferEnrichment[];
};

/** The decline reasons a staff member may choose. Everything else in
 *  `QUOTE_DECLINE_REASONS` is written by an event, never picked. On the pack
 *  flow only `supplier_declined` is accepted — see `declineQuoteFn`. */
export const STAFF_DECLINE_REASONS = ["no_response", "supplier_declined"] as const;
export type StaffDeclineReason = (typeof STAFF_DECLINE_REASONS)[number];

/** What the buyer may do with a quote, resolved server-side so the UI never
 *  has to re-derive a rule. */
export type QuoteListResult = {
  quotes: QuoteView[];
  /** True for OSI staff with the `deals` permission — they see the entry form. */
  canRecord: boolean;
  /** False for a viewer seat: read-only members cannot solicit or accept. */
  canAct: boolean;
  /**
   * The buyer's need, per request id — what staff are answering.
   *
   * Carried with the list rather than fetched per row: a staff member keying
   * in a supplier's reply needs the specification in front of them (it is what
   * the supplier was asked about), and making them open the dossier in another
   * tab to read it is how the wrong figure gets typed.
   */
  needs: Record<string, RequestNeed>;
  /**
   * Who to write to, per supplier id — STAFF LISTS ONLY (V02), and only for
   * suppliers with a quote still waiting to be sent or answered.
   *
   * Always `{}` on a buyer's list. The supplier pool is platform-global: a
   * buyer holding the address would write to the supplier directly, and the
   * address is OSI's working data, not the buyer's. A supplier missing from
   * the map has no contact on file and cannot be written to yet.
   */
  contacts: Record<string, { email: string; name: string | null }>;
};

export type RequestNeed = {
  title: string;
  description: string;
  criteria: { label: string; value: string; unit: string | null }[];
};

function toView(
  quote: typeof import("@/database/schema").quote.$inferSelect,
  requestTitle: string,
  organizationName: string,
  staff: { onPackFlow?: boolean; lateAnswerUntil?: string | null } = {},
): QuoteView {
  const responded = quote.respondedAt;
  return {
    id: quote.id,
    requestId: quote.requestId,
    requestTitle,
    organizationId: quote.organizationId,
    organizationName,
    supplierId: quote.supplierId,
    supplierName: quote.supplierName,
    status: quote.status,
    amountCents: quote.amountCents,
    currency: quote.currency,
    quantity: quote.quantity,
    moq: quote.moq,
    leadTimeDays: quote.leadTimeDays,
    incoterm: quote.incoterm,
    paymentTerms: quote.paymentTerms,
    notes: quote.notes,
    requestedAt: quote.requestedAt.toISOString(),
    sentAt: quote.sentAt ? quote.sentAt.toISOString() : null,
    declineReason: quote.declineReason ?? null,
    validUntil: quote.validUntil ? quote.validUntil.toISOString() : null,
    expired: isQuoteExpired(quote),
    respondedAt: responded ? responded.toISOString() : null,
    // Measured from when OSI actually SENT the request, not from when the
    // buyer asked for it — the gap between those two is ours, not the
    // supplier's, and this figure is meant to be a supplier signal (ADR Part I
    // §6). Falls back to requestedAt for rows that predate sent_at, and
    // `responseFrom` tells the reader which clock was used rather than
    // presenting both as the same measurement.
    responseHours: responded
      ? Math.round(
          ((responded.getTime() - (quote.sentAt ?? quote.requestedAt).getTime()) / 3_600_000) * 10,
        ) / 10
      : null,
    responseFrom: quote.sentAt ? ("sent" as const) : ("requested" as const),
    channel: quote.channel ?? null,
    lateAnswerUntil: staff.lateAnswerUntil ?? null,
    onPackFlow: staff.onPackFlow ?? false,
    // Filled in by `withEnrichments` once the list is known: one query for
    // the whole page rather than one per offer.
    enrichments: [],
  };
}

/** Attach to each offer the partner figures that count for it (V22). */
async function withEnrichments(quotes: QuoteView[]): Promise<QuoteView[]> {
  if (quotes.length === 0) return quotes;
  const { currentEnrichments } = await import("@/server/partner-cases");
  const byQuote = await currentEnrichments(quotes.map((q) => q.id));
  return quotes.map((quote) => ({ ...quote, enrichments: byQuote.get(quote.id) ?? [] }));
}

/**
 * What one solicitation did. Counted rather than boolean, because "nothing
 * happened" has three different causes and the buyer is owed the right one:
 * every supplier picked was already being asked, or has already answered, or
 * the request is already settled on someone else.
 */
export type RequestQuotesResult =
  | { ok: true; created: number; reopened: number; skipped: number }
  | { ok: false; reason: "forbidden" | "not_found" | "already_decided" }
  /** The workspace's plan does not include soumissions (owner 2026-09-14:
   *  paid plans only). `planName` so the screen can say which plan refused. */
  | { ok: false; reason: "plan_required"; planName: string };

/**
 * The buyer asks OSI to approach the suppliers they picked from their Top-N.
 *
 * Nothing is sent without this: no automatic solicitation, ever. Supplier ids
 * are validated against the request's OWN matches, so a crafted payload
 * cannot solicit a company that was never presented.
 */
export const requestQuotesFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      requestId: z.string().min(1),
      supplierIds: z.array(z.string().min(1)).min(1).max(20),
    }),
  )
  .handler(async ({ data }): Promise<RequestQuotesResult> => {
    const [
      { requireWorkspaceRole },
      { auth },
      { getRequest },
      { db },
      { and, eq, inArray },
      schema,
    ] = await Promise.all([
      import("@/server/workspace-guard"),
      import("@/server/auth"),
      import("@tanstack/react-start/server"),
      import("@/database"),
      import("drizzle-orm"),
      import("@/database/schema"),
    ]);
    const caller = await requireWorkspaceRole(getRequest().headers, "buyer");
    if (!caller) return { ok: false, reason: "forbidden" };
    // No internal-workspace check here on purpose: this fn only ever finds a
    // request already scoped to the caller's workspace, and a request cannot
    // exist in OSI's own workspace (createRequestFn refuses it). The choke
    // point is where customer data ENTERS. A guard here would also be the
    // wrong shape the day staff act on a buyer's behalf.

    const request = await db.query.request.findFirst({
      where: and(
        eq(schema.request.id, data.requestId),
        eq(schema.request.organizationId, caller.workspaceId),
      ),
    });
    if (!request) return { ok: false, reason: "not_found" };

    // On the pack flow OSI picks who is asked, from its own shortlist — the
    // buyer does not (owner, 2026-11-14; this is what retires "the buyer
    // picks" there). The page cannot even offer it, since the shortlist is
    // withheld from the owner; this is the guard against a direct call.
    const { flowOfRequest } = await import("@/server/request-flow");
    if ((await flowOfRequest(request.id)) === "pack") return { ok: false, reason: "forbidden" };

    // Soumissions are a PAID feature (owner 2026-09-14): Plus for an
    // individual account, Business or Enterprise for an organisation; the
    // trial plans only allow requests. The plan row decides
    // (`plan.quotes_enabled`), so the owner moves the line from Abonnements.
    // Checked here — the one place a solicitation is created — and BEFORE any
    // row is touched, so a refusal leaves nothing half-done. This closes the
    // ADR's open question 2: the deal layer is a plan dimension.
    const { resolvePlan } = await import("@/server/plan");
    const plan = await resolvePlan(caller.workspaceId);
    if (!plan.quotesEnabled) return { ok: false, reason: "plan_required", planName: plan.name };

    // Only suppliers this request actually presented. Anything else is
    // either a mistake or someone probing the endpoint.
    const matches = await db.query.match.findMany({
      where: and(
        eq(schema.match.requestId, data.requestId),
        inArray(schema.match.supplierId, data.supplierIds),
      ),
    });
    if (matches.length === 0) return { ok: false, reason: "not_found" };

    const suppliers = await db.query.supplier.findMany({
      where: inArray(
        schema.supplier.id,
        matches.map((m) => m.supplierId),
      ),
    });
    const nameById = new Map(suppliers.map((s) => [s.id, s.name]));

    // EVERY quote this request holds — not only those of the suppliers being
    // asked. One row per (request, supplier) — quote_request_supplier_uq — so
    // a second ask REOPENS the existing row rather than adding another.
    const requestQuotes = await db.query.quote.findMany({
      where: eq(schema.quote.requestId, data.requestId),
    });
    const { planSolicitation } = await import("@/lib/deal-status");
    const solicitation = planSolicitation({
      requestQuotes,
      askedSupplierIds: matches.map((m) => m.supplierId),
    });
    // A request with an accepted offer is settled, whoever is being asked.
    // Soliciting more suppliers against it would invite a second acceptance
    // the partial unique index forbids anyway, so refuse the whole call
    // rather than half of it. See `planSolicitation` for why the check reads
    // the whole request.
    if (solicitation.decided) return { ok: false, reason: "already_decided" };

    const freshIds = new Set(solicitation.fresh);
    const fresh = matches.filter((m) => freshIds.has(m.supplierId));
    const { reopenable, skipped } = solicitation;

    const inserted =
      fresh.length === 0
        ? []
        : await db
            .insert(schema.quote)
            .values(
              fresh.map((match) => ({
                id: crypto.randomUUID(),
                requestId: data.requestId,
                organizationId: caller.workspaceId,
                supplierId: match.supplierId,
                // Snapshot: the row stays readable if the supplier is gone.
                supplierName: nameById.get(match.supplierId) ?? "—",
                status: "requested" as const,
                requestedBy: caller.userId,
              })),
            )
            .returning({ id: schema.quote.id });

    const { transitionQuote } = await import("@/server/deals");
    for (const quote of reopenable) {
      // An offer that expired on the clock is still `received` in the row;
      // write the expiry first so the machine's path (received → expired →
      // requested) is what the history shows, rather than a jump it forbids.
      let from = quote.status;
      if (from === "received") {
        await transitionQuote(quote.id, "received", "expired");
        from = "expired";
      }
      // A fresh solicitation, so the clocks start again: the previous
      // decline reason, send stamp, answer and validity belong to the round
      // that ended, and leaving them would make the new response time
      // nonsense. The old figures stay on the row as a starting point for
      // whoever keys in the new offer.
      await transitionQuote(quote.id, from, "requested", {
        declineReason: null,
        sentAt: null,
        sentBy: null,
        respondedAt: null,
        channel: null,
        validUntil: null,
        requestedAt: new Date(),
        requestedBy: caller.userId,
      });
    }
    const touched = inserted.length + reopenable.length;

    if (touched > 0) {
      const { recordEvent } = await import("@/server/requests");
      // There is no dossier yet, so this belongs on the request's own
      // timeline where the buyer is already looking.
      await recordEvent(data.requestId, caller.workspaceId, "quotes.requested", {
        count: touched,
      });

      // Alert the staff who can act (owner decision 2026-09-07: email, and
      // an in-app row for the mobile app that will ring on it later).
      //
      // ONE notification for the whole action, not one per supplier: the
      // buyer ticking five companies is a single decision, and per-supplier
      // would mail every staff member five times for one click.
      //
      // Guarded by `inserted.length > 0`, so a re-ask that changed nothing
      // (onConflictDoNothing above) alerts nobody. Keyed on `deals` — the
      // same permission recordQuoteFn requires to key the answer back in,
      // so everyone told about this can actually do something about it.
      // The name is a SNAPSHOT — it is what keeps the row readable after the
      // account is deleted, which is the whole point of the tombstone columns.
      const actor = await auth.api.getSession({ headers: getRequest().headers });
      const { logAudit } = await import("@/server/audit");
      await logAudit({
        actorId: caller.userId,
        actorName: actor?.user.name ?? null,
        organizationId: caller.workspaceId,
        action: "quotes.requested",
        target: `#${data.requestId}`,
        detail: { count: touched, created: inserted.length, reopened: reopenable.length },
      });

      const { notifyStaff } = await import("@/server/notify");
      await notifyStaff("deals", {
        type: "quotes_requested",
        params: { count: touched, id: data.requestId },
        link: `/soumissions`,
        exceptUserId: caller.userId,
        email: {
          subjectFr: `${touched} fournisseur(s) à solliciter — demande #${data.requestId}`,
          subjectEn: `${touched} supplier(s) to solicit — request #${data.requestId}`,
          bodyFr: `Un client a choisi ${touched} fournisseur(s) à solliciter pour la demande #${data.requestId}.\nRien n'est parti : la demande de soumission doit être envoyée à la main.\nOuvrez les soumissions dans OSI pour voir qui contacter.`,
          bodyEn: `A customer picked ${touched} supplier(s) to solicit for request #${data.requestId}.\nNothing has been sent: the quote request goes out by hand.\nOpen the quotes list in OSI to see who to contact.`,
        },
      });
    }
    return { ok: true, created: inserted.length, reopened: reopenable.length, skipped };
  });

/** Every quote in the caller's workspace, newest request first. Staff see
 *  their own workspace here too — the global ops view is a separate surface. */
/**
 * A workspace's own offers, as its buyer may read them (2026-12-28): the
 * supplier is a number until the mandate is signed, and staff's free-text
 * remark on the offer — which names people and companies — is withheld with
 * the name. Numbers are handed out in the order the offers were asked for.
 */
async function throughBuyerLens(
  workspaceId: string,
  locale: string,
  views: QuoteView[],
): Promise<QuoteView[]> {
  const { buyerLens } = await import("@/server/supplier-identity");
  const asked = [...views].sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
  const lens = await buyerLens(
    workspaceId,
    locale,
    asked.map((view) => ({ requestId: view.requestId, supplierId: view.supplierId })),
  );
  return views.map((view) =>
    lens.hidden(view.supplierId)
      ? {
          ...view,
          supplierName: lens.name(
            { requestId: view.requestId, supplierId: view.supplierId },
            view.supplierName,
          ),
          supplierHidden: true,
          notes: null,
        }
      : view,
  );
}

export const getMyQuotesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<QuoteListResult> => {
    const [
      { requireWorkspaceRole, effectiveHasPermission },
      { auth },
      { getRequest },
      { db },
      { desc, eq },
      schema,
    ] = await Promise.all([
      import("@/server/workspace-guard"),
      import("@/server/auth"),
      import("@tanstack/react-start/server"),
      import("@/database"),
      import("drizzle-orm"),
      import("@/database/schema"),
    ]);
    const headers = getRequest().headers;
    const caller = await requireWorkspaceRole(headers, "viewer");
    if (!caller) return { quotes: [], canRecord: false, canAct: false, needs: {}, contacts: {} };

    const session = await auth.api.getSession({ headers });
    const canRecord = session ? await effectiveHasPermission(session, "deals") : false;

    const rows = await db
      .select({
        quote: schema.quote,
        title: schema.request.title,
        workspaceName: schema.organization.name,
      })
      .from(schema.quote)
      .innerJoin(schema.request, eq(schema.request.id, schema.quote.requestId))
      .innerJoin(schema.organization, eq(schema.organization.id, schema.quote.organizationId))
      .where(eq(schema.quote.organizationId, caller.workspaceId))
      .orderBy(desc(schema.quote.requestedAt));

    // Pack-flow requests are left out entirely: their quotes are OSI's
    // solicitation in progress, and the buyer sees no supplier before the
    // Decision Pack (`ownerSeesQuotes`).
    const { packFlowRequestIds } = await import("@/server/request-flow");
    const packFlow = await packFlowRequestIds(rows.map((r) => r.quote.requestId));
    const quotes = await throughBuyerLens(
      caller.workspaceId,
      caller.locale,
      await withEnrichments(
        rows
          .filter((r) => !packFlow.has(r.quote.requestId))
          .map((r) => toView(r.quote, r.title, r.workspaceName)),
      ),
    );
    return {
      quotes,
      needs: await loadNeeds(quotes.map((q) => q.requestId)),
      canRecord,
      // A viewer seat is read-only: they may look, not solicit or accept.
      canAct: caller.role !== "viewer",
      // Never on a workspace's own list — see QuoteListResult.contacts.
      contacts: {},
    };
  },
);

/**
 * EVERY workspace's quotes — the OSI ops view.
 *
 * Necessary, not a nicety: quotes belong to the BUYER's workspace, while
 * staff stand in the internal one (effectivePlatformRole). Without this a
 * staff member sees an empty page and cannot record the offer they were
 * emailed — which is the whole job. Same shape as `getAllRequestsFn`.
 */
export const getAllQuotesFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<QuoteListResult> => {
    const [{ effectiveHasPermission }, { auth }, { getRequest }, { db }, { desc, eq }, schema] =
      await Promise.all([
        import("@/server/workspace-guard"),
        import("@/server/auth"),
        import("@tanstack/react-start/server"),
        import("@/database"),
        import("drizzle-orm"),
        import("@/database/schema"),
      ]);
    const headers = getRequest().headers;
    const session = await auth.api.getSession({ headers });
    // Staff powers exist only inside the internal workspace — that check is
    // what effectiveHasPermission does, and it is why raw platformRole is
    // never used here.
    if (!session || !(await effectiveHasPermission(session, "deals"))) {
      return { quotes: [], canRecord: false, canAct: false, needs: {}, contacts: {} };
    }

    const rows = await db
      .select({
        quote: schema.quote,
        title: schema.request.title,
        requestStatus: schema.request.status,
        workspaceName: schema.organization.name,
        // Null for a quote outside a round (left join).
        roundClosedAt: schema.rfqRound.closedAt,
        roundCloseReason: schema.rfqRound.closeReason,
      })
      .from(schema.quote)
      .innerJoin(schema.request, eq(schema.request.id, schema.quote.requestId))
      .innerJoin(schema.organization, eq(schema.organization.id, schema.quote.organizationId))
      .leftJoin(schema.rfqRound, eq(schema.rfqRound.id, schema.quote.roundId))
      .orderBy(desc(schema.quote.requestedAt));

    const [{ packFlowRequestIds }, { lateAnswerOpen }] = await Promise.all([
      import("@/server/request-flow"),
      import("@/lib/rfq-round"),
    ]);
    const packFlow = await packFlowRequestIds(rows.map((r) => r.quote.requestId));
    const views = rows.map((r) =>
      toView(r.quote, r.title, r.workspaceName, {
        onPackFlow: packFlow.has(r.quote.requestId),
        // The late-keyed answer (V08): only where `recordQuoteFn` would
        // accept one, so the button never promises what the server refuses.
        lateAnswerUntil:
          r.roundClosedAt &&
          lateAnswerOpen({
            status: r.quote.status,
            declineReason: r.quote.declineReason ?? null,
            requestStatus: r.requestStatus,
            round: { closedAt: r.roundClosedAt, closeReason: r.roundCloseReason },
          })
            ? r.roundClosedAt.toISOString()
            : null,
      }),
    );
    const quotes = await withEnrichments(views);
    // Only the suppliers staff still have to write to: an address is working
    // data for an open solicitation, not something to ship for every row.
    const { primaryContactsFor } = await import("@/server/supplier-contacts");
    const primaries = await primaryContactsFor(
      quotes
        .filter((q) => q.status === "requested")
        .map((q) => q.supplierId)
        .filter((id): id is string => id !== null),
    );
    return {
      quotes,
      canRecord: true,
      canAct: true,
      needs: await loadNeeds(quotes.map((q) => q.requestId)),
      contacts: Object.fromEntries(
        [...primaries].map(([supplierId, c]) => [supplierId, { email: c.email, name: c.name }]),
      ),
    };
  },
);

/** The specification behind each request in a list, keyed by request id. */
async function loadNeeds(requestIds: readonly string[]): Promise<Record<string, RequestNeed>> {
  const ids = [...new Set(requestIds)];
  if (ids.length === 0) return {};
  const [{ db }, { asc, inArray }, schema] = await Promise.all([
    import("@/database"),
    import("drizzle-orm"),
    import("@/database/schema"),
  ]);
  const [requests, criteria] = await Promise.all([
    db.query.request.findMany({ where: inArray(schema.request.id, ids) }),
    db.query.requestCriterion.findMany({
      where: inArray(schema.requestCriterion.requestId, ids),
      orderBy: [asc(schema.requestCriterion.position)],
    }),
  ]);
  const needs: Record<string, RequestNeed> = {};
  for (const request of requests) {
    needs[request.id] = {
      title: request.title,
      description: request.descriptionRaw,
      criteria: criteria
        .filter((c) => c.requestId === request.id)
        .map((c) => ({ label: c.label, value: c.value, unit: c.unit })),
    };
  }
  return needs;
}

/** The quotes attached to one request — the dossier's Soumissions panel. */
export const getQuotesForRequestFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ requestId: z.string().min(1) }))
  .handler(async ({ data }): Promise<QuoteView[]> => {
    const [{ requireWorkspaceRole }, { getRequest }, { db }, { and, asc, eq }, schema] =
      await Promise.all([
        import("@/server/workspace-guard"),
        import("@tanstack/react-start/server"),
        import("@/database"),
        import("drizzle-orm"),
        import("@/database/schema"),
      ]);
    const caller = await requireWorkspaceRole(getRequest().headers, "viewer");
    if (!caller) return [];
    // Same rule as the workspace list — nothing of a pack-flow solicitation.
    const { flowOfRequest } = await import("@/server/request-flow");
    if ((await flowOfRequest(data.requestId)) === "pack") return [];

    const rows = await db
      .select({
        quote: schema.quote,
        title: schema.request.title,
        workspaceName: schema.organization.name,
      })
      .from(schema.quote)
      .innerJoin(schema.request, eq(schema.request.id, schema.quote.requestId))
      .innerJoin(schema.organization, eq(schema.organization.id, schema.quote.organizationId))
      .where(
        and(
          eq(schema.quote.requestId, data.requestId),
          eq(schema.quote.organizationId, caller.workspaceId),
        ),
      )
      .orderBy(asc(schema.quote.requestedAt));

    return throughBuyerLens(
      caller.workspaceId,
      caller.locale,
      await withEnrichments(rows.map((r) => toView(r.quote, r.title, r.workspaceName))),
    );
  });

/** Why an offer was not recorded — typed, so the form can say which. */
export type RecordQuoteRefusal =
  | "forbidden"
  | "not_found"
  | "frozen"
  | "validity_past"
  | "illegal_transition"
  /** A first entry (or a late-keyed answer) with no answer time. */
  | "answered_at_required"
  | "answered_before_sent"
  | "answered_in_future"
  /** An answer dated after its round closed: not in time (a late-keyed
   *  answer), or no longer in time (a correction). */
  | "answered_after_close"
  /** Pack flow: the RFQ has not been sent to this supplier yet. */
  | "rfq_not_sent";

/**
 * Staff key in an offer that arrived by email. Moves the quote to `received`
 * and records WHEN THE SUPPLIER ANSWERED — which is what turns "we asked five
 * suppliers" into a response-time signal we own and nobody can scrape.
 *
 * That time is `respondedAt`, typed by the person entering the offer (V08),
 * never the moment of typing: an offer emailed on Tuesday and entered on
 * Thursday answered on Tuesday. Required on a first entry; on a correction it
 * may be fixed like any other mistyped field.
 *
 * Three ways in:
 *  • `requested` → the first entry;
 *  • `received`  → a correction (not a transition);
 *  • `declined` by a round closing, while the pack is still in review → the
 *    LATE-KEYED ANSWER: the supplier answered in time, the round closed
 *    before anyone typed it. Only when `respondedAt` is not after the close.
 */
export const recordQuoteFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      quoteId: z.string().min(1),
      amountCents: z.number().int().min(0).max(1_000_000_000_00).nullable().optional(),
      currency: z.string().trim().length(3).nullable().optional(),
      quantity: z.string().trim().max(80).nullable().optional(),
      moq: z.string().trim().max(80).nullable().optional(),
      leadTimeDays: z.number().int().min(0).max(3650).nullable().optional(),
      incoterm: z.string().trim().max(20).nullable().optional(),
      paymentTerms: z.string().trim().max(200).nullable().optional(),
      notes: z.string().trim().max(2000).nullable().optional(),
      /** Until when the offer stands — ISO timestamp. Absent or null = one
       *  calendar month from the answer (owner 2026-09-14). */
      validUntil: z.string().datetime({ offset: true }).nullable().optional(),
      /** When the supplier answered — ISO timestamp. See the fn comment. */
      respondedAt: z.string().datetime({ offset: true }).optional(),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; reason: RecordQuoteRefusal }> => {
    const [{ effectiveHasPermission }, { auth }, { getRequest }, { db }, { eq }, schema] =
      await Promise.all([
        import("@/server/workspace-guard"),
        import("@/server/auth"),
        import("@tanstack/react-start/server"),
        import("@/database"),
        import("drizzle-orm"),
        import("@/database/schema"),
      ]);
    const headers = getRequest().headers;
    const session = await auth.api.getSession({ headers });
    // Staff only: the supplier has no account, so an offer can only ever be
    // entered by the person who received it.
    if (!session || !(await effectiveHasPermission(session, "deals"))) {
      return { ok: false, reason: "forbidden" };
    }

    const quote = await db.query.quote.findFirst({ where: eq(schema.quote.id, data.quoteId) });
    if (!quote) return { ok: false, reason: "not_found" };

    const { offerEntryMode, effectiveQuoteStatus, defaultQuoteValidUntil, checkAnsweredAt } =
      await import("@/lib/deal-status");
    // The EFFECTIVE status: an offer past its validity is frozen like a
    // declined one — the buyer asks again, staff record the new answer.
    const mode = offerEntryMode(effectiveQuoteStatus(quote));

    // Frozen — unless this is the one exception: a quote its round declined
    // as silent, whose answer arrived in time and is only now being typed.
    let lateRoundClosedAt: Date | null = null;
    if (mode === null) {
      if (quote.status === "declined" && quote.roundId) {
        const [round, owner, { lateAnswerOpen }] = await Promise.all([
          db.query.rfqRound.findFirst({ where: eq(schema.rfqRound.id, quote.roundId) }),
          db.query.request.findFirst({
            where: eq(schema.request.id, quote.requestId),
            columns: { status: true },
          }),
          import("@/lib/rfq-round"),
        ]);
        if (
          round?.closedAt &&
          owner &&
          lateAnswerOpen({
            status: quote.status,
            declineReason: quote.declineReason ?? null,
            requestStatus: owner.status,
            round: { closedAt: round.closedAt, closeReason: round.closeReason ?? null },
          })
        ) {
          lateRoundClosedAt = round.closedAt;
        }
      }
      if (!lateRoundClosedAt) return { ok: false, reason: "frozen" };
    }

    const { flowOfRequest } = await import("@/server/request-flow");
    const onPackFlow = (await flowOfRequest(quote.requestId)) === "pack";
    // On the pack flow the platform sends the RFQ, and an offer belongs to
    // the ROUND it answers. One keyed in before the RFQ left has no round: it
    // would be skipped by the batch (which writes only to `requested` quotes),
    // counted by no window and ranked by nothing — an offer on record that
    // can never reach a pack. Send first; the report flow, where the email
    // goes out by hand, keeps its looser rule.
    if (mode === "record" && onPackFlow && !quote.sentAt) {
      return { ok: false, reason: "rfq_not_sent" };
    }

    // A validity date in the past is not an offer anyone can accept.
    const explicitValidUntil = data.validUntil ? new Date(data.validUntil) : null;
    if (explicitValidUntil && explicitValidUntil.getTime() <= Date.now()) {
      return { ok: false, reason: "validity_past" };
    }

    // WHEN THE SUPPLIER ANSWERED. Typed, so checked: not before the request
    // reached them, not in the future. `sent_at` when the send was stamped,
    // else the ask — the same clock the response time is measured from.
    let respondedAt: Date | null = null;
    if (data.respondedAt) {
      const checked = checkAnsweredAt({
        respondedAt: new Date(data.respondedAt),
        askedAt: quote.sentAt ?? quote.requestedAt,
        now: new Date(),
      });
      if (!checked.ok) return { ok: false, reason: checked.reason };
      respondedAt = checked.respondedAt;
      // …nor, for an offer already in a CLOSED round, after that round
      // closed. Every offer a round holds was answered while it was open;
      // without this a late-keyed answer could be entered with a time that
      // passes the rule and then "corrected" to one that does not.
      if (mode === "correct" && quote.roundId) {
        const [round, { answeredInRound }] = await Promise.all([
          db.query.rfqRound.findFirst({
            where: eq(schema.rfqRound.id, quote.roundId),
            columns: { closedAt: true },
          }),
          import("@/lib/rfq-round"),
        ]);
        if (round?.closedAt && !answeredInRound(respondedAt, round.closedAt)) {
          return { ok: false, reason: "answered_after_close" };
        }
      }
    }

    // A CORRECTION IS NOT A TRANSITION. Driving the state machine for both is
    // what made a mistyped price permanent: the second call was
    // `received → received`, which is illegal, so it threw and the UI hid the
    // form to match. Same fields, same guard, no state change.
    if (mode === "correct") {
      const changed: Record<string, unknown> = {};
      const before = {
        amountCents: quote.amountCents,
        currency: quote.currency,
        quantity: quote.quantity,
        moq: quote.moq,
        leadTimeDays: quote.leadTimeDays,
        incoterm: quote.incoterm,
        paymentTerms: quote.paymentTerms,
        notes: quote.notes,
        validUntil: quote.validUntil,
        respondedAt: quote.respondedAt,
      };
      const after = {
        amountCents: data.amountCents ?? null,
        currency: data.currency ?? null,
        quantity: data.quantity ?? null,
        moq: data.moq ?? null,
        leadTimeDays: data.leadTimeDays ?? null,
        incoterm: data.incoterm ?? null,
        paymentTerms: data.paymentTerms ?? null,
        notes: data.notes ?? null,
        // A correction may extend (or shorten) the validity; left blank it
        // keeps what the row already holds rather than resetting the default.
        validUntil: explicitValidUntil ?? quote.validUntil,
        // The answer time is a typed fact like the price (V08), so a mistyped
        // one can be fixed — and the fix is in the journal with the rest.
        // Left out of the call, it keeps what the row holds: correcting a
        // price must never move the response time by accident.
        respondedAt: respondedAt ?? quote.respondedAt,
      };
      for (const [key, value] of Object.entries(after)) {
        const was = before[key as keyof typeof before];
        const same =
          was instanceof Date && value instanceof Date
            ? was.getTime() === value.getTime()
            : was === value;
        if (!same) changed[key] = { from: was, to: value };
      }
      if (Object.keys(changed).length === 0) return { ok: true };

      await db
        .update(schema.quote)
        .set({
          ...after,
          // recordedBy IS updated — whoever fixed it owns the figure. The
          // channel is not: a portal offer staff corrected still came by the
          // portal, and `recorded_by` being set is what says a person touched it.
          recordedBy: session.user.id,
          updatedAt: new Date(),
        })
        .where(eq(schema.quote.id, quote.id));

      const { logAudit, actorOf } = await import("@/server/audit");
      await logAudit({
        ...actorOf(session),
        organizationId: quote.organizationId,
        action: "quote.corrected",
        target: quote.supplierName,
        // The before/after of a money field is the whole point of the row.
        detail: { request: quote.requestId, changed },
      });
      // A corrected figure can change the order of a round under review
      // (V09) and what its pending pack holds (V10). The earlier order stays
      // in `kpi_result`; this appends.
      const { refreshPack } = await import("@/server/decision-pack");
      await refreshPack(quote.roundId, "offer_corrected");
      return { ok: true };
    }

    // From here on this is an ANSWER being entered — first entry or late-keyed
    // — and an answer has a time.
    if (!respondedAt) return { ok: false, reason: "answered_at_required" };
    if (lateRoundClosedAt) {
      const { answeredInRound } = await import("@/lib/rfq-round");
      if (!answeredInRound(respondedAt, lateRoundClosedAt)) {
        return { ok: false, reason: "answered_after_close" };
      }
    }

    const { transitionQuote } = await import("@/server/deals");
    try {
      await transitionQuote(quote.id, quote.status, "received", {
        amountCents: data.amountCents ?? null,
        currency: data.currency ?? null,
        quantity: data.quantity ?? null,
        moq: data.moq ?? null,
        leadTimeDays: data.leadTimeDays ?? null,
        incoterm: data.incoterm ?? null,
        paymentTerms: data.paymentTerms ?? null,
        notes: data.notes ?? null,
        respondedAt,
        channel: "staff",
        // A late-keyed answer undoes the round's verdict: this supplier did
        // answer, so the reason they were declined for no longer stands.
        ...(lateRoundClosedAt ? { declineReason: null } : {}),
        // Validity (owner 2026-09-14): what staff typed, else one month from
        // the answer. Always written, so every recorded offer carries a date.
        validUntil: explicitValidUntil ?? defaultQuoteValidUntil(respondedAt),
        recordedBy: session.user.id,
      });
    } catch (error) {
      console.error(`recordQuote: ${quote.id}`, error);
      return { ok: false, reason: "illegal_transition" };
    }

    const { logAudit, actorOf } = await import("@/server/audit");
    await logAudit({
      ...actorOf(session),
      // The buyer's workspace, not OSI's: the row is about their dossier, and
      // their own journal filters on it.
      organizationId: quote.organizationId,
      action: "quote.received",
      target: quote.supplierName,
      detail: {
        request: quote.requestId,
        ...(data.amountCents != null ? { amountCents: data.amountCents } : {}),
        ...(data.currency ? { currency: data.currency } : {}),
        ...(data.leadTimeDays != null ? { leadTimeDays: data.leadTimeDays } : {}),
        respondedAt: respondedAt.toISOString(),
        // What the round had recorded about this supplier, now overturned.
        ...(lateRoundClosedAt ? { late: true, was: quote.declineReason } : {}),
      },
    });

    if (lateRoundClosedAt && quote.roundId) {
      // The timeline said how many offers the window closed with; it is now
      // one more, and the request's history should not contradict the pack.
      const [{ roundCounts }, { recordEvent }] = await Promise.all([
        import("@/server/rfq-window"),
        import("@/server/requests"),
      ]);
      const offers = (await roundCounts([quote.roundId])).get(quote.roundId)?.offers ?? 0;
      await recordEvent(quote.requestId, quote.organizationId, "rfq.offer_added", { offers });
      // …and the ranking computed at the close is missing this offer (V09),
      // as is the pending pack built from it (V10).
      const { refreshPack } = await import("@/server/decision-pack");
      await refreshPack(quote.roundId, "offer_added");
    }

    // The offer that fills the round closes it (V07). After the audit row and
    // never instead of it: the offer is recorded whether or not this works,
    // and the sweep runs the same check within the minute if it does not.
    if (quote.roundId) {
      try {
        const { closeRoundIfTargetReached } = await import("@/server/rfq-window");
        await closeRoundIfTargetReached(quote.roundId);
      } catch (error) {
        console.error(`recordQuote: target check failed for round ${quote.roundId}`, error);
      }
    }

    const request = await db.query.request.findFirst({
      where: eq(schema.request.id, quote.requestId),
    });
    // Not on the pack flow: this notification NAMES the supplier, in-app and
    // by email, and there the buyer learns of offers through the Decision
    // Pack. Telling them one by one as staff key them in would hand over the
    // shortlist a line at a time.
    if (request?.createdBy && !onPackFlow) {
      const { notifyUser } = await import("@/server/notify");
      // The email cannot be re-read through the lens later, so it is written
      // with what the buyer may know NOW: the number, unless this supplier is
      // already revealed to their workspace (2026-12-28). The in-app row keeps
      // the name and is masked when it is read.
      const { buyerLens } = await import("@/server/supplier-identity");
      const ref = { requestId: quote.requestId, supplierId: quote.supplierId };
      const shown = (await buyerLens(quote.organizationId, "fr", [ref])).nameBoth(
        ref,
        quote.supplierName,
      );
      await notifyUser({
        userId: request.createdBy,
        organizationId: quote.organizationId,
        type: "quote_received",
        params: { supplier: quote.supplierName, id: quote.requestId },
        link: `/soumissions`,
        email: {
          subjectFr: `Une soumission est arrivée — ${shown.fr}`,
          subjectEn: `A quote has arrived — ${shown.en}`,
          bodyFr: `${shown.fr} a répondu à votre demande #${quote.requestId}. Comparez les offres reçues dans OSI.`,
          bodyEn: `${shown.en} answered your request #${quote.requestId}. Compare the offers you have received in OSI.`,
        },
      });
    }
    return { ok: true };
  });

/**
 * Staff mark the request as actually sent to the supplier (parcours step 06).
 *
 * The send itself is an email, by hand, outside the platform — suppliers have
 * no account (ADR Part II §2), so the platform can only record that it
 * happened. That record is what makes `responseHours` a supplier metric
 * instead of a mixed one: before this existed the clock started when the BUYER
 * asked, so an afternoon's delay at OSI's end was published as a slow supplier.
 *
 * Idempotent: marking an already-sent request again is a no-op rather than a
 * refusal, because a second click must never rewrite the clock the response
 * time is measured from.
 */
export const markQuoteSentFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ quoteIds: z.array(z.string().min(1)).min(1).max(20) }))
  .handler(async ({ data }): Promise<{ ok: boolean; marked: number }> => {
    const [
      { effectiveHasPermission },
      { auth },
      { getRequest },
      { db },
      { and, eq, inArray, isNull },
      schema,
    ] = await Promise.all([
      import("@/server/workspace-guard"),
      import("@/server/auth"),
      import("@tanstack/react-start/server"),
      import("@/database"),
      import("drizzle-orm"),
      import("@/database/schema"),
    ]);
    const headers = getRequest().headers;
    const session = await auth.api.getSession({ headers });
    // Same gate as recording an answer: this is OSI's side of the exchange.
    if (!session || !(await effectiveHasPermission(session, "deals"))) {
      return { ok: false, marked: 0 };
    }

    // The manual stamp belongs to the REPORT flow, where the email goes out by
    // hand. On the pack flow the platform sends the RFQ and stamps `sent_at`
    // itself, as part of opening a round (`sendRfqBatch`) — a hand-set stamp
    // there would start a response clock for a message nobody sent, on a
    // quote that belongs to no round.
    const candidates = await db.query.quote.findMany({
      where: inArray(schema.quote.id, data.quoteIds),
      columns: { id: true, requestId: true },
    });
    const { packFlowRequestIds } = await import("@/server/request-flow");
    const packFlow = await packFlowRequestIds(candidates.map((q) => q.requestId));
    const markable = candidates.filter((q) => !packFlow.has(q.requestId)).map((q) => q.id);
    if (markable.length === 0) return { ok: true, marked: 0 };

    const now = new Date();
    const marked = await db
      .update(schema.quote)
      .set({ sentAt: now, sentBy: session.user.id, updatedAt: now })
      .where(
        and(
          inArray(schema.quote.id, markable),
          // Only ones still awaiting an answer, and only once.
          eq(schema.quote.status, "requested"),
          isNull(schema.quote.sentAt),
        ),
      )
      .returning({ id: schema.quote.id });
    if (marked.length === 0) return { ok: true, marked: 0 };

    const first = await db.query.quote.findFirst({
      where: eq(schema.quote.id, marked[0]!.id),
    });
    const { logAudit, actorOf } = await import("@/server/audit");
    await logAudit({
      ...actorOf(session),
      organizationId: first?.organizationId ?? null,
      action: "quote.sent",
      target: first ? `#${first.requestId}` : null,
      detail: { count: marked.length },
    });
    return { ok: true, marked: marked.length };
  });

/**
 * The offer is out of the running, and WHY is part of the record.
 *
 * `reason` is required and typed: a free-text note cannot be aggregated, and
 * this field exists precisely so the supplier graph can tell "never answered"
 * (a supplier signal) from "we picked someone else" (not one). The note stays
 * for the human detail that no enum can carry.
 */
export const declineQuoteFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      quoteId: z.string().min(1),
      // Only what a PERSON can know: the supplier said no, or never
      // answered. The others are written by an event — `lost` by the buyer
      // accepting someone else, `closed_before_deadline` and `not_reached` by
      // a round closing — and a hand-picked one would record an event that
      // did not happen.
      reason: z.enum(STAFF_DECLINE_REASONS),
      note: z.string().trim().max(300).optional(),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const [{ effectiveHasPermission }, { auth }, { getRequest }, { db }, { eq }, schema] =
      await Promise.all([
        import("@/server/workspace-guard"),
        import("@/server/auth"),
        import("@tanstack/react-start/server"),
        import("@/database"),
        import("drizzle-orm"),
        import("@/database/schema"),
      ]);
    const headers = getRequest().headers;
    const session = await auth.api.getSession({ headers });
    if (!session || !(await effectiveHasPermission(session, "deals"))) return { ok: false };

    const quote = await db.query.quote.findFirst({ where: eq(schema.quote.id, data.quoteId) });
    if (!quote) return { ok: false };

    // On the pack flow "never answered" is the ROUND's verdict, reached when
    // its window runs out on a supplier who was written to (`closeRound`).
    // Picked by hand before that, it would blame a supplier who still had
    // time — the exact error the round's three decline reasons exist to stop.
    if (data.reason === "no_response") {
      const { flowOfRequest } = await import("@/server/request-flow");
      if ((await flowOfRequest(quote.requestId)) === "pack") return { ok: false };
    }

    const { transitionQuote } = await import("@/server/deals");
    try {
      await transitionQuote(quote.id, quote.status, "declined", {
        declineReason: data.reason,
        notes: data.note ?? quote.notes,
      });
    } catch {
      return { ok: false };
    }

    const { logAudit, actorOf } = await import("@/server/audit");
    await logAudit({
      ...actorOf(session),
      organizationId: quote.organizationId,
      action: "quote.declined",
      target: quote.supplierName,
      detail: { request: quote.requestId, reason: data.reason },
    });
    // An offer taken out of a round under review leaves the ranking (V09)
    // and the pending pack (V10).
    if (quote.status === "received") {
      const { refreshPack } = await import("@/server/decision-pack");
      await refreshPack(quote.roundId, "offer_removed");
    }
    return { ok: true };
  });

/**
 * The buyer accepts ONE offer — parcours step 09, and the single event that
 * opens a dossier (brief §4 steps 1-2).
 *
 * NO SPLITTING (owner 2026-08-29, "pas de répartitions"): one accepted offer,
 * one dossier. A buyer who wants two suppliers makes two requests. The
 * database enforces it through the partial unique index
 * `quote_one_accepted_per_request_uq`, because an application-side check
 * would let two simultaneous acceptances both through — so the violation is
 * CAUGHT here and returned as a typed refusal rather than surfacing as a 500.
 */
export const acceptQuoteFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ quoteId: z.string().min(1) }))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; dealId: string }
      | {
          ok: false;
          reason:
            | "forbidden"
            | "not_found"
            | "not_received"
            | "expired"
            | "already_accepted"
            /** Pack flow: the request is being solicited again (an expired
             *  offer was asked for anew) — the pack on screen is no longer
             *  the current one, and a new one is on its way. */
            | "pack_reopened";
        }
    > => {
      const [{ requireWorkspaceRole }, { getRequest }, { db }, { and, eq, ne }, schema] =
        await Promise.all([
          import("@/server/workspace-guard"),
          import("@tanstack/react-start/server"),
          import("@/database"),
          import("drizzle-orm"),
          import("@/database/schema"),
        ]);
      // A viewer seat may look at offers, never commit the company to one.
      const caller = await requireWorkspaceRole(getRequest().headers, "buyer");
      if (!caller) return { ok: false, reason: "forbidden" };

      const quote = await db.query.quote.findFirst({
        where: and(
          eq(schema.quote.id, data.quoteId),
          eq(schema.quote.organizationId, caller.workspaceId),
        ),
      });
      if (!quote) return { ok: false, reason: "not_found" };
      // On the pack flow an offer is accepted FROM THE DECISION PACK (V13),
      // and only from it: the offer must be one the buyer was SHOWN — an item,
      // not withheld, of the request's latest released pack. Anything else
      // is an offer OSI has not put in front of them, and a direct call must
      // not open a dossier on it.
      let decisionPackId: string | null = null;
      const { flowOfRequest } = await import("@/server/request-flow");
      if ((await flowOfRequest(quote.requestId)) === "pack") {
        const owner = await db.query.request.findFirst({
          where: eq(schema.request.id, quote.requestId),
          columns: { status: true },
        });
        // `report_ready` on this flow = a pack is released and current. Back
        // in `soliciting` or `pack_review`, a new pack is being prepared.
        if (owner?.status !== "report_ready") return { ok: false, reason: "pack_reopened" };
        const { packOfferingQuote } = await import("@/server/decision-pack");
        decisionPackId = await packOfferingQuote(quote.requestId, quote.id);
        if (!decisionPackId) return { ok: false, reason: "not_found" };
      }
      // You cannot accept an offer that never arrived.
      if (quote.status !== "received") return { ok: false, reason: "not_received" };
      // Nor one whose validity has run out (owner 2026-09-14): ask the supplier
      // again from the request instead — the price may no longer stand.
      if (isQuoteExpired(quote)) return { ok: false, reason: "expired" };

      const request = await db.query.request.findFirst({
        where: eq(schema.request.id, quote.requestId),
      });
      const dealId = crypto.randomUUID();
      // The offers this acceptance closes out — their suppliers are told
      // once it is committed (V17).
      let lostOffers: {
        supplierId: string | null;
        supplierName: string;
        roundId: string | null;
      }[] = [];

      try {
        await db.transaction(async (tx) => {
          await tx
            .update(schema.quote)
            .set({ status: "accepted", updatedAt: new Date() })
            .where(eq(schema.quote.id, quote.id));

          // Everything else on this request is out of the running. Not
          // cosmetic: `accepted` is terminal, so leaving siblings open would
          // suggest a choice that can no longer be made.
          //
          // `lost` is the whole point of the reason column: these suppliers
          // did nothing wrong — several will have answered quickly with good
          // terms — and recording them the same way as a supplier who never
          // replied would teach the graph the opposite of the truth.
          lostOffers = await tx
            .update(schema.quote)
            .set({ status: "declined", declineReason: "lost", updatedAt: new Date() })
            .where(
              and(
                eq(schema.quote.requestId, quote.requestId),
                ne(schema.quote.id, quote.id),
                eq(schema.quote.status, "received"),
              ),
            )
            .returning({
              supplierId: schema.quote.supplierId,
              supplierName: schema.quote.supplierName,
              roundId: schema.quote.roundId,
            });

          await tx.insert(schema.deal).values({
            id: dealId,
            organizationId: caller.workspaceId,
            requestId: quote.requestId,
            quoteId: quote.id,
            // The pack it was chosen from — null on the report flow.
            decisionPackId,
            supplierId: quote.supplierId,
            // Snapshots — the dossier must stay readable without them.
            supplierName: quote.supplierName,
            title: request?.title ?? "—",
            status: "open",
            amountCents: quote.amountCents,
            currency: quote.currency,
            incoterm: quote.incoterm,
            createdBy: caller.userId,
            createdByName: caller.userName,
          });
          // Who is ON the dossier (V25): the buyer's workspace, OSI and the
          // supplier, from its first instant — the Transaction Room shows
          // each its own slice, and a slice is defined by these rows.
          const { openParties } = await import("@/server/dossier");
          await openParties(
            {
              id: dealId,
              organizationId: caller.workspaceId,
              supplierId: quote.supplierId,
              supplierName: quote.supplierName,
            },
            tx,
          );

          // The match enum has carried `selected`/`rejected` since day one and
          // nothing ever set them. This is what they were for.
          if (quote.supplierId) {
            await tx
              .update(schema.match)
              .set({ status: "selected" })
              .where(
                and(
                  eq(schema.match.requestId, quote.requestId),
                  eq(schema.match.supplierId, quote.supplierId),
                ),
              );
            await tx
              .update(schema.match)
              .set({ status: "rejected" })
              .where(
                and(
                  eq(schema.match.requestId, quote.requestId),
                  ne(schema.match.supplierId, quote.supplierId),
                ),
              );
          }
        });
      } catch (error) {
        // 23505 = the partial unique index: someone accepted first.
        const code = (error as { code?: string }).code;
        if (code === "23505") return { ok: false, reason: "already_accepted" };
        throw error;
      }

      const [{ recordDealEvent }, { recordEvent }, { logAudit }] = await Promise.all([
        import("@/server/deals"),
        import("@/server/requests"),
        import("@/server/audit"),
      ]);
      await recordDealEvent(dealId, caller.workspaceId, "deal.opened", {
        supplier: quote.supplierName,
        requestId: quote.requestId,
      });

      // THE DISCLOSURE (decision D6). Until now the supplier has read a
      // specification and never who is buying. The deal is open: from here
      // the supplier's page of the dossier names the buyer. Done as its own
      // step, on purpose — the name appears because this line ran, not
      // because some query happened to join the workspace table.
      // The two sides are NOT named to each other here any more
      // (2026-12-28): the supplier learns who the buyer is, and the buyer who
      // the supplier is, when the buyer signs the mandate —
      // `revealIdentities`, src/server/supplier-identity.ts.

      // Tell the suppliers (V17): the one retained, and each one that was
      // not — that it was not, and nothing else. After the commit and never
      // able to undo it: the dossier is open whether or not a mail leaves.
      try {
        const { tellOutcome } = await import("@/server/rfq-window");
        await tellOutcome(
          quote.requestId,
          {
            supplierId: quote.supplierId,
            supplierName: quote.supplierName,
            roundId: quote.roundId,
          },
          lostOffers,
        );
      } catch (error) {
        console.error(`acceptQuote: could not tell the suppliers of ${quote.requestId}`, error);
      }
      await recordEvent(quote.requestId, caller.workspaceId, "quote.accepted", {
        supplier: quote.supplierName,
      });
      await logAudit({
        actorId: caller.userId,
        actorName: caller.userName,
        organizationId: caller.workspaceId,
        action: "deal.opened",
        target: quote.supplierName,
        detail: {
          dealId,
          requestId: quote.requestId,
          quoteId: quote.id,
          ...(decisionPackId ? { decisionPackId } : {}),
        },
      });
      return { ok: true, dealId };
    },
  );
