import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TermsAcceptance, type TermsState } from "@/components/osi/TermsAcceptance";
import { resolveLanguage } from "@/i18n/config";
import { encodeAcceptances } from "@/lib/legal";
import { getSignupTermsFn } from "@/lib/legal-fns";
import { openBuyerSpaceFn } from "@/lib/portal-fns";

// A supplier's person opens a buyer space (2026-12-28) — one address, both
// sides. The same fork as the public sign-up (Basic or Pro) and the same
// documents to read and accept; what it does NOT ask for is an address or a
// password: the account exists, and keeps the suppliers it answers for.
export const Route = createFileRoute("/portail/acheteur")({
  loader: async () => ({ terms: await getSignupTermsFn({ data: { audience: "buyer" } }) }),
  head: () => ({ meta: [{ title: "Espace acheteur | OSI" }] }),
  component: OpenBuyerSpace,
});

function OpenBuyerSpace() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { terms } = Route.useLoaderData();
  const { session } = Route.useRouteContext();
  const lang = resolveLanguage(i18n.language);
  const [kind, setKind] = useState<"individual" | "organization">("organization");
  const [companyName, setCompanyName] = useState("");
  const [termsState, setTermsState] = useState<TermsState>({ read: false, accepted: false });
  const [pending, setPending] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);

  // A buyer who also answers for a supplier already has a space.
  if (session?.external !== "supplier") {
    return (
      <section className="card-surface mx-auto w-full max-w-lg p-6">
        <h1 className="font-display text-xl font-semibold">{t("buyerSpace.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("buyerSpace.already")}</p>
        <p className="mt-4 text-sm">
          <Link to="/" className="font-medium text-gold underline-offset-4 hover:underline">
            {t("buyerSpace.goToSpace")}
          </Link>
        </p>
      </section>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setRefusal(null);
    try {
      const result = await openBuyerSpaceFn({
        data: {
          kind,
          companyName,
          legalAccepted: encodeAcceptances(terms.owed),
          legalRead: termsState.read,
        },
      });
      if (!result.ok) {
        setRefusal(result.reason);
        if (result.reason === "terms_required") {
          // A version was published while the form was open: show it.
          setTermsState({ read: false, accepted: false });
          await router.invalidate();
        }
        return;
      }
      // The session now stands in the new workspace: the root re-reads it.
      await router.invalidate();
      await router.navigate({ to: "/" });
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="card-surface mx-auto w-full max-w-lg p-6">
      <h1 className="font-display text-xl font-semibold">{t("buyerSpace.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("buyerSpace.intro")}</p>

      <form className="mt-5 space-y-4" onSubmit={(e) => void submit(e)}>
        <div className="space-y-1.5">
          <Label>{t("auth.accountType")}</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["organization", "individual"] as const).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={kind === type}
                onClick={() => setKind(type)}
                className={
                  kind === type
                    ? "rounded-lg border border-transparent bg-gold-gradient px-3 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold"
                    : "rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                {t(`auth.accountTypes.${type}`)}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{t(`auth.accountTypeHints.${kind}`)}</p>
        </div>
        {kind === "organization" && (
          <div className="space-y-1.5">
            <Label htmlFor="buyer-space-company">{t("auth.companyName")}</Label>
            <Input
              id="buyer-space-company"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={t("auth.companyNamePlaceholder")}
              autoComplete="organization"
              minLength={2}
              maxLength={80}
              required
            />
          </div>
        )}
        <TermsAcceptance
          key={encodeAcceptances(terms.owed)}
          documents={terms.documents}
          lang={lang}
          value={termsState}
          onChange={setTermsState}
        />

        {refusal && (
          <p role="alert" className="text-sm text-destructive">
            {t(`buyerSpace.refused.${refusal}`)}
          </p>
        )}

        <Button
          type="submit"
          variant="gold"
          disabled={pending || (terms.owed.length > 0 && !(termsState.read && termsState.accepted))}
          className="w-full"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          {t("buyerSpace.submit")}
        </Button>
        <p className="text-xs text-muted-foreground">{t("buyerSpace.free")}</p>
      </form>
    </section>
  );
}
