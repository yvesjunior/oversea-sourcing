// OSI's commission on a dossier (2026-12-28) — read by the buyer and by
// OSI's staff, never by the supplier or a partner (their pages do not mount
// this card and their functions cannot load it).
//
// The buyer reads: the base, the lines, the total, the invoice. Staff also
// confirm the quantity ordered — the number the whole calculation hangs on —
// and, with `finance`, issue or void the invoice.

import { useState } from "react";
import { FileText } from "lucide-react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  formatMoney,
  formatRate,
  formatUnits,
  invoiceHref,
  type CommissionBracket,
  type FeeStatement,
} from "@/lib/commission";
import { issueInvoiceFn, setUnitsOrderedFn, voidInvoiceFn } from "@/lib/commission-fns";
import { formatDay } from "@/lib/instant";

function bracketLabel(
  t: TFunction,
  money: (cents: number) => string,
  fromCents: number,
  toCents: number | null,
): string {
  return toCents === null
    ? t("fee.fromUp", { from: money(fromCents) })
    : t("fee.fromTo", { from: money(fromCents), to: money(toCents) });
}

/** The grid as a short list — shown while there is no figure yet, so the
 *  rule is known before the number. */
function GridList({
  grid,
  currency,
}: {
  grid: readonly CommissionBracket[];
  currency: string | null;
}) {
  const { t, i18n } = useTranslation();
  const money = (cents: number) =>
    currency
      ? formatMoney(cents, currency, i18n.language)
      : (cents / 100).toLocaleString(i18n.language);
  return (
    <div className="mt-3">
      <p className="text-[11px] font-semibold text-muted-foreground uppercase">
        {t("fee.gridTitle")}
      </p>
      <ul className="mt-1 space-y-0.5 text-xs">
        {grid.map((bracket, index) => (
          <li key={bracket.fromCents} className="flex justify-between gap-4">
            <span>
              {bracketLabel(t, money, bracket.fromCents, grid[index + 1]?.fromCents ?? null)}
            </span>
            <span className="tabular-nums">{formatRate(bracket.rateBps, i18n.language)} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FeeStatementCard({
  dealId,
  statement,
  onChanged,
}: {
  dealId: string;
  statement: FeeStatement;
  onChanged: () => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { base, commission, invoice, staff, currency } = statement;
  const [units, setUnits] = useState(() =>
    staff ? String(staff.units ?? staff.suggestedUnits ?? "") : "",
  );
  const [voiding, setVoiding] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const money = (cents: number) => (currency ? formatMoney(cents, currency, lang) : "—");

  const run = async (action: () => Promise<{ ok: boolean; reason?: string }>, done: string) => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await action();
      setMessage(
        result.ok
          ? { text: done, error: false }
          : { text: t(`fee.refused.${result.reason ?? "not_found"}`), error: true },
      );
      if (result.ok) {
        setVoiding(false);
        setReason("");
        onChanged();
      }
    } finally {
      setBusy(false);
    }
  };

  const typedUnits = Number(units.trim().replace(/\s/g, "").replace(",", "."));

  return (
    <section className="card-surface p-5" aria-labelledby="fee-title">
      <h2 id="fee-title" className="text-base font-bold">
        {t("fee.title")}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">{t("fee.subtitle")}</p>

      {base && commission ? (
        <>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 text-sm">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                {t("fee.base")}
              </p>
              <p className="font-medium">
                {t(base.used === "landed" ? "fee.baseLanded" : "fee.baseGoods")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("fee.baseLine", {
                  unit: money(base.unitCents),
                  units: formatUnits(base.units, lang),
                })}
              </p>
            </div>
            <p className="font-semibold tabular-nums">{money(base.baseCents)}</p>
          </div>
          {base.landed ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {t("fee.landedAdded", {
                lines: base.landed.added.map((line) => t(`packView.cost.${line}`)).join(", "),
              })}
              {base.landed.missing.length > 0
                ? ` ${t("fee.landedMissing", {
                    lines: base.landed.missing.map((line) => t(`packView.cost.${line}`)).join(", "),
                  })}`
                : ""}
            </p>
          ) : null}
          {base.asked === "landed" && base.used === "goods" ? (
            <p className="mt-1 text-xs text-muted-foreground">{t("fee.fallback")}</p>
          ) : null}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] text-muted-foreground uppercase">
                  <th className="py-1.5 pr-3 font-semibold">{t("fee.bracket")}</th>
                  <th className="py-1.5 pr-3 text-right font-semibold">{t("fee.on")}</th>
                  <th className="py-1.5 pr-3 text-right font-semibold">{t("fee.rate")}</th>
                  <th className="py-1.5 text-right font-semibold">{t("fee.amount")}</th>
                </tr>
              </thead>
              <tbody>
                {commission.lines.map((line) => (
                  <tr key={line.fromCents} className="border-b border-border/60">
                    <td className="py-1.5 pr-3">
                      {bracketLabel(t, money, line.fromCents, line.toCents)}
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{money(line.onCents)}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {formatRate(line.rateBps, lang)} %
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{money(line.feeCents)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} className="pt-2 pr-3 text-right font-semibold">
                    {t("fee.total")}
                  </td>
                  <td className="pt-2 text-right text-base font-bold tabular-nums">
                    {money(commission.feeCents)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {t(commission.method === "progressive" ? "fee.methodProgressive" : "fee.methodWhole")}{" "}
            {t("fee.noTax")} {t(statement.frozen ? "fee.frozen" : "fee.live")}
          </p>
        </>
      ) : (
        <>
          <p className="mt-4 text-sm">{t(`fee.blocker.${statement.blocker ?? "no_units"}`)}</p>
          <GridList grid={statement.grid} currency={currency} />
          <p className="mt-2 text-xs text-muted-foreground">
            {t(statement.method === "progressive" ? "fee.methodProgressive" : "fee.methodWhole")}
          </p>
        </>
      )}

      {/* The invoice. */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-3 text-sm">
        {invoice ? (
          <>
            <FileText className="size-4 text-muted-foreground" />
            <span className="font-medium">
              {t("fee.invoice", {
                number: invoice.number,
                date: formatDay(invoice.issuedAt, lang),
              })}
            </span>
            {invoice.draft ? (
              <span
                title={t("fee.invoiceDraftHint")}
                className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-warning uppercase"
              >
                {t("fee.invoiceDraft")}
              </span>
            ) : null}
            <a
              href={invoiceHref(invoice.id, lang)}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              {t("fee.download")}
            </a>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">{t("fee.noInvoice")}</span>
        )}
      </div>
      {invoice?.draft ? (
        <p className="mt-1 text-xs text-muted-foreground">{t("fee.invoiceDraftHint")}</p>
      ) : null}

      {/* Staff: the quantity, and the invoice's two actions. */}
      {staff ? (
        <div className="mt-4 space-y-3 border-t border-border pt-4 text-xs">
          <div>
            <Label htmlFor="fee-units" className="text-xs font-semibold">
              {t("fee.unitsLabel")}
            </Label>
            <p className="mt-0.5 text-muted-foreground">
              {staff.quantityText
                ? t("fee.unitsHint", { text: staff.quantityText })
                : t("fee.unitsHintNone")}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Input
                id="fee-units"
                inputMode="decimal"
                value={units}
                disabled={!staff.canSetUnits}
                onChange={(e) => {
                  setMessage(null);
                  setUnits(e.target.value);
                }}
                className="h-8 w-36 text-right tabular-nums"
              />
              <Button
                size="sm"
                disabled={
                  !staff.canSetUnits || busy || !(typedUnits > 0) || typedUnits === staff.units
                }
                onClick={() =>
                  void run(
                    () => setUnitsOrderedFn({ data: { dealId, units: typedUnits } }),
                    t("fee.unitsSaved"),
                  )
                }
              >
                {t("fee.unitsSave")}
              </Button>
              {invoice ? (
                <span className="text-muted-foreground">{t("fee.unitsLocked")}</span>
              ) : null}
            </div>
          </div>

          {staff.canInvoice ? (
            <div className="flex flex-wrap items-center gap-2">
              {invoice ? (
                voiding ? (
                  <>
                    <Input
                      aria-label={t("fee.voidReason")}
                      placeholder={t("fee.voidReason")}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="h-8 w-72"
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy || reason.trim().length < 3}
                      onClick={() =>
                        void run(
                          () => voidInvoiceFn({ data: { invoiceId: invoice.id, reason } }),
                          t("fee.voided"),
                        )
                      }
                    >
                      {t("fee.voidConfirm")}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setVoiding(false)}>
                      {t("fee.close")}
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => setVoiding(true)}
                  >
                    {t("fee.void")}
                  </Button>
                )
              ) : (
                <Button
                  size="sm"
                  disabled={busy || !commission || commission.feeCents <= 0}
                  onClick={() =>
                    void run(() => issueInvoiceFn({ data: { dealId } }), t("fee.issued"))
                  }
                >
                  {t("fee.issue")}
                </Button>
              )}
            </div>
          ) : null}

          {message ? (
            <p
              role={message.error ? "alert" : "status"}
              className={`font-medium ${message.error ? "text-destructive" : "text-success"}`}
            >
              {message.text}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
