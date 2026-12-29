import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Building2, CircleCheck, CircleDashed } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CompanyDetailsForm } from "@/components/company/CompanyDetailsForm";
import { Button } from "@/components/ui/button";
import type {
  CompanyDetails,
  CompanySide,
  CompanySideView,
  ContractCompanies,
} from "@/lib/company-details";
import { cn } from "@/lib/utils";

/**
 * The two companies of an order contract (2026-12-28).
 *
 * Both give their details before the contract is signed — the owner's rule:
 * asked when a contract is about to be made, never at sign-up. This card is
 * where each reader learns what stands between them and the signature: their
 * own details (and where to give them), or the other side's (and that they
 * are waited for). Once a company's are complete, the other reads them: a
 * party sees who it is contracting with.
 *
 * `viewer` is who is reading. Staff read both and may type a supplier's from
 * its paperwork — the form is handed in by the page (`staffForm`), which
 * knows how to load and save it.
 */
export function ContractCompaniesCard({
  companies,
  viewer,
  staffForm,
}: {
  companies: ContractCompanies;
  viewer: CompanySide | "staff";
  staffForm?: {
    load: () => Promise<CompanyDetails | null>;
    save: (details: CompanyDetails) => Promise<boolean>;
  };
}) {
  const { t } = useTranslation();
  return (
    <section className="card-surface space-y-4 p-6">
      <div>
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Building2 className="size-4 text-gold" /> {t("company.title")}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t(companies.ready ? "company.ready" : "company.intro")}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {(["buyer", "supplier"] as const).map((side) => (
          <Side
            key={side}
            side={side}
            company={companies[side]}
            viewer={viewer}
            {...(side === "supplier" && staffForm ? { staffForm } : {})}
          />
        ))}
      </div>
    </section>
  );
}

function Side({
  side,
  company,
  viewer,
  staffForm,
}: {
  side: CompanySide;
  company: CompanySideView;
  viewer: CompanySide | "staff";
  staffForm?: {
    load: () => Promise<CompanyDetails | null>;
    save: (details: CompanyDetails) => Promise<boolean>;
  };
}) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<CompanyDetails | null>(null);
  const [opening, setOpening] = useState(false);
  const own = viewer === side;
  const details = company.details;

  const open = async () => {
    if (!staffForm || opening) return;
    setOpening(true);
    try {
      setEditing(await staffForm.load());
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {t(`contrats.role.${side}`)}
            {own && <> · {t("company.you")}</>}
          </p>
          <p className="truncate font-medium">{company.name}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
            company.complete
              ? "border-success/50 text-success"
              : "border-border text-muted-foreground",
          )}
        >
          {company.complete ? (
            <CircleCheck className="size-3.5" />
          ) : (
            <CircleDashed className="size-3.5" />
          )}
          {t(company.complete ? "company.complete" : "company.incomplete")}
        </span>
      </div>

      {details ? (
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
          <Row label={t("company.field.legalName")} value={details.legalName} />
          <Row label={t("company.field.registrationNumber")} value={details.registrationNumber} />
          <Row label={t("company.field.taxId")} value={details.taxId} />
          <Row
            label={t("company.group.address")}
            value={[
              details.addressLine,
              [details.postalCode, details.city].filter(Boolean).join(" "),
              details.countryCode,
            ]
              .filter(Boolean)
              .join(", ")}
          />
          <Row label={t("company.field.phone")} value={details.phone} />
          {details.website && <Row label={t("company.field.website")} value={details.website} />}
          <Row
            label={t("company.group.signatory")}
            value={`${details.signatoryName}, ${details.signatoryTitle}`}
          />
        </dl>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {own
            ? t(company.canEdit ? "company.yoursMissing" : "company.yoursOwnerOnly")
            : viewer === "staff"
              ? t("company.missingCount", { count: company.missing.length })
              : t("company.waiting", { name: company.name })}
        </p>
      )}

      {/* Where the reader gives their own. */}
      {own && company.canEdit && (
        <Button asChild variant={company.complete ? "outline" : "gold"} size="sm" className="mt-3">
          {side === "buyer" ? (
            <Link to="/parametres" search={{ tab: "organisation" }}>
              {t(company.complete ? "company.edit" : "company.fill")}
            </Link>
          ) : (
            <Link to="/portail/entreprise">
              {t(company.complete ? "company.edit" : "company.fill")}
            </Link>
          )}
        </Button>
      )}

      {/* Staff, for a supplier: typed from its paperwork. */}
      {viewer === "staff" && company.canEdit && staffForm && !editing && (
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={opening}
            onClick={() => void open()}
          >
            {t(company.complete ? "company.edit" : "company.staffFill")}
          </Button>
          {!company.complete && (
            <p className="mt-1.5 text-xs text-muted-foreground">{t("company.staffHint")}</p>
          )}
        </div>
      )}
      {editing && staffForm && (
        <div className="mt-4 border-t border-border pt-4">
          <CompanyDetailsForm
            idPrefix={`staff-${side}`}
            initial={editing}
            onSave={staffForm.save}
          />
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </>
  );
}
