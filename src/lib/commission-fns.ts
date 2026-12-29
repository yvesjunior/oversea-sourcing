// OSI's commission (2026-12-28) — server functions for the WORKSPACE side:
// a buyer's member reads the statement of their own dossier; OSI's staff
// confirm the units (`deals`), issue and void invoices (`finance`) and edit
// the grid (`settings`).
//
// Nothing here is reachable from the supplier's or the partner's portal:
// their accounts have no workspace session, and neither portal imports this
// file. A supplier never reads what OSI charges its client.

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_BRACKETS, MAX_RATE_BPS, MAX_UNITS, type FeeStatement } from "@/lib/commission";
import type {
  FeeReader,
  FinanceOverview,
  GridView,
  IssueInvoiceResult,
  SaveGridResult,
  SetUnitsResult,
  VoidInvoiceResult,
} from "@/server/commission";

export type { FeeStatement, FinanceOverview, GridView };

/** The caller as the commission sees them (src/server/commission.ts decides
 *  who that is). Null = no workspace session. */
async function reader(): Promise<FeeReader | null> {
  const [{ feeReader }, { getRequest }] = await Promise.all([
    import("@/server/commission"),
    import("@tanstack/react-start/server"),
  ]);
  return feeReader(getRequest().headers);
}

const dealId = z.string().min(1).max(100);

/** The commission on one dossier, as this caller may read it. */
export const getFeeStatementFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ dealId }))
  .handler(async ({ data }): Promise<FeeStatement | null> => {
    const caller = await reader();
    if (!caller) return null;
    const { feeStatement } = await import("@/server/commission");
    return feeStatement(caller, data.dealId);
  });

/** STAFF (`deals`): confirm how many units the dossier is for. */
export const setUnitsOrderedFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ dealId, units: z.number().positive().max(MAX_UNITS) }))
  .handler(async ({ data }): Promise<SetUnitsResult> => {
    const caller = await reader();
    if (!caller) return { ok: false, reason: "forbidden" };
    const { setUnitsOrdered } = await import("@/server/commission");
    return setUnitsOrdered(caller, data.dealId, data.units);
  });

/** STAFF (`finance`): issue the invoice for the commission on a dossier. */
export const issueInvoiceFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ dealId }))
  .handler(async ({ data }): Promise<IssueInvoiceResult> => {
    const caller = await reader();
    if (!caller) return { ok: false, reason: "forbidden" };
    const { issueInvoice } = await import("@/server/commission");
    return issueInvoice(caller, data.dealId);
  });

/** STAFF (`finance`): void an invoice. Its number is not reused. */
export const voidInvoiceFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ invoiceId: z.string().min(1).max(100), reason: z.string().trim().min(3).max(500) }),
  )
  .handler(async ({ data }): Promise<VoidInvoiceResult> => {
    const caller = await reader();
    if (!caller) return { ok: false, reason: "forbidden" };
    const { voidInvoice } = await import("@/server/commission");
    return voidInvoice(caller, data.invoiceId, data.reason);
  });

/** STAFF (`finance`): what is to invoice, what waits, what was issued. */
export const getFinanceFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<(FinanceOverview & { canOpenDossiers: boolean }) | null> => {
    const caller = await reader();
    if (!caller) return null;
    const { financeOverview } = await import("@/server/commission");
    const overview = await financeOverview(caller);
    return overview ? { ...overview, canOpenDossiers: caller.staff } : null;
  },
);

// ── The grid (`settings`) ───────────────────────────────────────────────────

async function settingsAdmin() {
  const [{ auth }, { getRequest }, { effectiveHasPermission }] = await Promise.all([
    import("@/server/auth"),
    import("@tanstack/react-start/server"),
    import("@/server/workspace-guard"),
  ]);
  const session = await auth.api.getSession({ headers: getRequest().headers });
  if (!session) return null;
  if (!(await effectiveHasPermission(session, "settings"))) return null;
  return session;
}

/** The grid in force. Null = not allowed. */
export const getCommissionGridFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<GridView | null> => {
    if (!(await settingsAdmin())) return null;
    const { readGrid } = await import("@/server/commission");
    return readGrid();
  },
);

/** Replace the grid, whole. An unsound grid is refused, not repaired. */
export const saveCommissionGridFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      grid: z
        .array(
          z.object({
            fromCents: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
            rateBps: z.number().int().min(0).max(MAX_RATE_BPS),
          }),
        )
        .min(1)
        .max(MAX_BRACKETS),
    }),
  )
  .handler(async ({ data }): Promise<SaveGridResult | { ok: false; problem: "forbidden" }> => {
    const session = await settingsAdmin();
    if (!session) return { ok: false, problem: "forbidden" };
    const { saveGrid } = await import("@/server/commission");
    return saveGrid(data.grid, { userId: session.user.id, userName: session.user.name });
  });
