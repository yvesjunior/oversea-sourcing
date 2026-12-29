import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CompanyDetailsForm } from "@/components/company/CompanyDetailsForm";
import { getMyCompaniesFn, saveMyCompanyFn } from "@/lib/portal-fns";

// The supplier's own company details (2026-12-28).
//
// Asked when a contract that binds the supplier to a buyer for an order is
// about to be signed — never when the account is created, and not to answer
// a quote request. Given once per company: the next contract finds them.
// The buyer reads them on the contract once they are complete, as the
// supplier reads the buyer's.
export const Route = createFileRoute("/portail/entreprise")({
  loader: async () => ({ companies: await getMyCompaniesFn() }),
  head: () => ({ meta: [{ title: "Mon entreprise | Portail fournisseur OSI" }] }),
  component: SupplierCompanies,
});

function SupplierCompanies() {
  const { t } = useTranslation();
  const router = useRouter();
  const { companies } = Route.useLoaderData();

  return (
    <section className="space-y-5">
      <Link
        to="/portail"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {t("room.backHome")}
      </Link>
      <header>
        <h1 className="font-display text-2xl font-semibold">{t("company.pageTitle")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("company.pageIntro")}</p>
      </header>

      {!companies || companies.length === 0 ? (
        <p className="card-surface p-6 text-sm text-muted-foreground">{t("company.pageNone")}</p>
      ) : (
        companies.map((company) => (
          <div key={company.supplierId} className="card-surface max-w-2xl space-y-4 p-6">
            <h2 className="text-base font-semibold">{company.name}</h2>
            <CompanyDetailsForm
              idPrefix={`company-${company.supplierId}`}
              initial={company.details}
              onSave={async (details) => {
                const result = await saveMyCompanyFn({
                  data: { supplierId: company.supplierId, details },
                });
                // The contract pages read the same rows: let them see it.
                if (result.ok) await router.invalidate();
                return result.ok;
              }}
            />
          </div>
        ))
      )}
    </section>
  );
}
