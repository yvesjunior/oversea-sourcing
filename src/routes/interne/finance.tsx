// Finance (2026-12-28) — OSI's commissions: what is to invoice, what waits,
// what was issued. The platform still collects and moves no money: this page
// calculates and invoices, nothing more.
//
// Behind `finance` (owner, accountant). An accountant does not read buyers'
// dossiers (`deals`), so everything needed to issue an invoice is here, and
// the link to a dossier shows only for who may open it.

import { useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requirePlatformFeature } from "@/lib/auth-guard";
import { formatMoney, invoiceHref } from "@/lib/commission";
import { getFinanceFn, issueInvoiceFn, voidInvoiceFn } from "@/lib/commission-fns";
import { formatDay } from "@/lib/instant";

export const Route = createFileRoute("/interne/finance")({
  head: () => ({
    meta: [{ title: "Finance | OSI" }, { name: "robots", content: "noindex" }],
  }),
  beforeLoad: ({ context }) => {
    requirePlatformFeature(context.session, "finance");
  },
  loader: async () => await getFinanceFn(),
  component: FinancePage,
});

const TH = "py-2 pr-3 text-left text-[11px] font-semibold text-muted-foreground uppercase";
const TD = "py-2 pr-3 align-top";

function FinancePage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const data = Route.useLoaderData();
  const lang = i18n.language;
  const [busy, setBusy] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  // The invoice being voided, and why. An accountant does not open dossiers,
  // so the correction has to be possible from here.
  const [voiding, setVoiding] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  if (!data) return null;

  const issue = async (dealId: string) => {
    setBusy(dealId);
    setRefusal(null);
    try {
      const result = await issueInvoiceFn({ data: { dealId } });
      if (!result.ok) setRefusal(t(`fee.refused.${result.reason}`));
      await router.invalidate();
    } finally {
      setBusy(null);
    }
  };

  const voidIt = async (invoiceId: string) => {
    setBusy(invoiceId);
    setRefusal(null);
    try {
      const result = await voidInvoiceFn({ data: { invoiceId, reason } });
      if (!result.ok) setRefusal(t(`fee.refused.${result.reason}`));
      setVoiding(null);
      setReason("");
      await router.invalidate();
    } finally {
      setBusy(null);
    }
  };

  const dossier = (dealId: string, title: string) =>
    data.canOpenDossiers ? (
      <Link
        to="/dossiers/$id"
        params={{ id: dealId }}
        title={t("finance.openDossier")}
        className="font-medium text-primary underline-offset-2 hover:underline"
      >
        {title}
      </Link>
    ) : (
      <span className="font-medium">{title}</span>
    );

  return (
    <div className="space-y-6 pt-6">
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("finance.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("finance.subtitle")}</p>
      </header>

      {data.issuerMissing.length > 0 ? (
        <p className="card-surface border-l-4 border-warning p-4 text-sm">
          {t("finance.issuerMissing", {
            fields: data.issuerMissing.map((field) => t(`company.field.${field}`)).join(", "),
          })}{" "}
          <Link
            to="/parametres"
            search={{ tab: "organisation" }}
            className="font-medium text-primary underline-offset-2 hover:underline"
          >
            {t("finance.issuerLink")}
          </Link>
        </p>
      ) : null}

      {refusal ? (
        <p role="alert" className="card-surface border-l-4 border-destructive p-4 text-sm">
          {refusal}
        </p>
      ) : null}

      <section className="card-surface p-5">
        <h2 className="text-base font-bold">{t("finance.toInvoice")}</h2>
        {data.toInvoice.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("finance.toInvoiceEmpty")}</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className={TH}>{t("finance.client")}</th>
                  <th className={TH}>{t("finance.dossier")}</th>
                  <th className={`${TH} text-right`}>{t("finance.base")}</th>
                  <th className={`${TH} text-right`}>{t("finance.fee")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.toInvoice.map((row) => (
                  <tr key={row.dealId} className="border-b border-border/60">
                    <td className={TD}>{row.clientName}</td>
                    <td className={TD}>{dossier(row.dealId, row.title)}</td>
                    <td className={`${TD} text-right tabular-nums`}>
                      {formatMoney(row.baseCents, row.currency, lang)}
                    </td>
                    <td className={`${TD} text-right font-semibold tabular-nums`}>
                      {formatMoney(row.feeCents, row.currency, lang)}
                    </td>
                    <td className="py-2 text-right">
                      <Button
                        size="sm"
                        disabled={busy !== null}
                        onClick={() => void issue(row.dealId)}
                      >
                        {t("fee.issue")}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card-surface p-5">
        <h2 className="text-base font-bold">{t("finance.waiting")}</h2>
        {data.waiting.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("finance.waitingEmpty")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-border/60 text-sm">
            {data.waiting.map((row) => (
              <li key={row.dealId} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
                <span>
                  {dossier(row.dealId, row.title)}
                  <span className="text-muted-foreground"> · {row.clientName}</span>
                </span>
                <span className="text-xs text-warning">
                  {t(`finance.waitingReason.${row.blocker}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card-surface p-5">
        <h2 className="text-base font-bold">{t("finance.invoices")}</h2>
        {data.invoices.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("finance.invoicesEmpty")}</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className={TH}>{t("finance.number")}</th>
                  <th className={TH}>{t("finance.date")}</th>
                  <th className={TH}>{t("finance.client")}</th>
                  <th className={TH}>{t("finance.dossier")}</th>
                  <th className={`${TH} text-right`}>{t("finance.amount")}</th>
                  <th className={TH}>{t("finance.status")}</th>
                </tr>
              </thead>
              <tbody>
                {data.invoices.map((row) => (
                  <tr key={row.id} className="border-b border-border/60">
                    <td className={`${TD} whitespace-nowrap`}>
                      <a
                        href={invoiceHref(row.id, lang)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-primary underline-offset-2 hover:underline"
                      >
                        {row.number}
                      </a>
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>{formatDay(row.issuedAt, lang)}</td>
                    <td className={TD}>{row.clientName}</td>
                    <td className={TD}>{row.dossierTitle}</td>
                    <td
                      className={`${TD} text-right tabular-nums ${row.status === "void" ? "text-muted-foreground line-through" : "font-semibold"}`}
                    >
                      {formatMoney(row.amountCents, row.currency, lang)}
                    </td>
                    <td className={TD}>
                      {row.status === "void" ? (
                        <span className="text-muted-foreground" title={row.voidReason ?? ""}>
                          {t("finance.statusVoid")}
                          {row.voidReason ? ` — ${row.voidReason}` : ""}
                        </span>
                      ) : row.draft ? (
                        <span className="text-warning">{t("finance.statusDraft")}</span>
                      ) : (
                        t("finance.statusIssued")
                      )}
                      {row.status !== "issued" ? null : voiding === row.id ? (
                        <span className="mt-2 flex flex-wrap items-center gap-2">
                          <Input
                            aria-label={t("fee.voidReason")}
                            placeholder={t("fee.voidReason")}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            className="h-8 w-56"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={busy !== null || reason.trim().length < 3}
                            onClick={() => void voidIt(row.id)}
                          >
                            {t("fee.voidConfirm")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setVoiding(null)}>
                            {t("fee.close")}
                          </Button>
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-2 flex"
                          disabled={busy !== null}
                          onClick={() => {
                            setReason("");
                            setVoiding(row.id);
                          }}
                        >
                          {t("fee.void")}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
