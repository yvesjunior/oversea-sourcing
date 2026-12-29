import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  COMPANY_DETAIL_MAX,
  REQUIRED_COMPANY_DETAILS,
  missingCompanyDetails,
  type CompanyDetailField,
  type CompanyDetails,
} from "@/lib/company-details";
import { cn } from "@/lib/utils";

const GROUPS: readonly { key: string; fields: readonly CompanyDetailField[] }[] = [
  { key: "identity", fields: ["legalName", "registrationNumber", "taxId"] },
  { key: "address", fields: ["addressLine", "city", "postalCode", "countryCode"] },
  { key: "contact", fields: ["phone", "website"] },
  { key: "signatory", fields: ["signatoryName", "signatoryTitle"] },
];

const AUTOCOMPLETE: Partial<Record<CompanyDetailField, string>> = {
  legalName: "organization",
  addressLine: "street-address",
  city: "address-level2",
  postalCode: "postal-code",
  countryCode: "country",
  phone: "tel",
  website: "url",
  signatoryTitle: "organization-title",
};

/**
 * A company's details (2026-12-28) — ONE form for the three places they are
 * typed: the customer's Paramètres, the supplier's portal, and staff typing a
 * supplier's from its paperwork. Which fields are owed before an order
 * contract is signed comes from `REQUIRED_COMPANY_DETAILS`, never from here.
 *
 * A half-filled form saves: nothing is owed until a contract is about to be
 * made, and the line under the fields says what is still missing.
 */
export function CompanyDetailsForm({
  idPrefix,
  initial,
  readOnly = false,
  onSave,
}: {
  idPrefix: string;
  initial: CompanyDetails;
  readOnly?: boolean;
  /** Persist. Resolves to whether it was kept. */
  onSave: (details: CompanyDetails) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [details, setDetails] = useState<CompanyDetails>(initial);
  /** What is KEPT — the status line speaks of that, not of what is typed. */
  const [kept, setKept] = useState<CompanyDetails>(initial);
  const [saving, setSaving] = useState(false);
  const [outcome, setOutcome] = useState<"saved" | "failed" | null>(null);

  const missing = missingCompanyDetails(kept);
  const dirty = JSON.stringify(details) !== JSON.stringify(kept);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setOutcome(null);
    try {
      const ok = await onSave(details);
      if (ok) setKept(details);
      setOutcome(ok ? "saved" : "failed");
    } catch {
      setOutcome("failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      {GROUPS.map((group) => (
        <fieldset key={group.key}>
          <legend className="mb-3 text-sm font-semibold">{t(`company.group.${group.key}`)}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {group.fields.map((field) => {
              const required = REQUIRED_COMPANY_DETAILS.includes(field);
              return (
                <div key={field} className="grid gap-1.5">
                  <Label htmlFor={`${idPrefix}-${field}`}>
                    {t(`company.field.${field}`)}
                    {required && (
                      <span aria-hidden className="ml-0.5 text-gold">
                        *
                      </span>
                    )}
                  </Label>
                  <Input
                    id={`${idPrefix}-${field}`}
                    value={details[field]}
                    maxLength={COMPANY_DETAIL_MAX[field]}
                    disabled={readOnly}
                    aria-required={required}
                    autoComplete={AUTOCOMPLETE[field] ?? "off"}
                    {...(field === "countryCode" ? { placeholder: "CA" } : {})}
                    className={cn(
                      readOnly && "text-muted-foreground",
                      field === "countryCode" && "uppercase",
                    )}
                    onChange={(event) => {
                      setOutcome(null);
                      setDetails((current) => ({ ...current, [field]: event.target.value }));
                    }}
                  />
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      <p className="text-xs text-muted-foreground">{t("company.requiredHint")}</p>
      <p
        role="status"
        className={cn("text-sm", missing.length === 0 ? "text-success" : "text-muted-foreground")}
      >
        {missing.length === 0
          ? t("company.formComplete")
          : t("company.formMissing", {
              fields: missing.map((field) => t(`company.field.${field}`)).join(", "),
            })}
      </p>

      {!readOnly && (
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" disabled={saving || !dirty}>
            {t("company.save")}
          </Button>
          {outcome === "saved" && (
            <span className="text-xs text-success">{t("company.saved")}</span>
          )}
          {outcome === "failed" && (
            <span role="alert" className="text-xs text-destructive">
              {t("company.failed")}
            </span>
          )}
        </div>
      )}
    </form>
  );
}
