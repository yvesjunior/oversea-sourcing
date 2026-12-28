import { useState } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { LegalFooter } from "@/components/osi/LegalFooter";
import { TermsAcceptance, type TermsState } from "@/components/osi/TermsAcceptance";
import { resolveLanguage } from "@/i18n/config";
import { authClient } from "@/lib/auth-client";
import { encodeAcceptances } from "@/lib/legal";
import { acceptLegalFn, getPendingLegalFn } from "@/lib/legal-fns";

// The page that asks a signed-in account for an acceptance it owes
// (2026-12-28): an account that existed before the documents were published,
// one made through a path with no form of ours (a social sign-in), or any
// account when staff publish a version and ask for it again.
//
// The root guard sends every other address here while something is owed, so
// this page is the whole product until the box is ticked — or the person
// signs out.

/** Only an address of this site — never send someone elsewhere afterwards. */
function safeTarget(target: string | undefined): string {
  return target && target.startsWith("/") && !target.startsWith("//") ? target : "/";
}

export const Route = createFileRoute("/acceptation")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: ({ context, search }) => {
    // Nothing owed: there is nothing to see here.
    if (!context.legalPending) throw redirect({ href: safeTarget(search.redirect) });
  },
  loader: () => getPendingLegalFn(),
  head: () => ({
    meta: [{ title: "Conditions à accepter | OSI" }, { name: "robots", content: "noindex" }],
  }),
  component: AcceptancePage,
});

function AcceptancePage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const terms = Route.useLoaderData();
  const { redirect: target } = Route.useSearch();
  const lang = resolveLanguage(i18n.language);
  const [state, setState] = useState<TermsState>({ read: false, accepted: false });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = async () => {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await acceptLegalFn({
        data: { accepted: terms.owed, readToEnd: state.read, locale: lang },
      });
      if (!result.ok && result.reason !== "signed_out") {
        // A version was published while this page was open: show it.
        setState({ read: false, accepted: false });
        setError(t("legal.accept.outdated"));
        await router.invalidate();
        return;
      }
      // The root context is what closed the product: read it again, then go
      // where the person was going. Signed out meanwhile → the guard sends
      // them to the sign-in page.
      await router.invalidate();
      await router.navigate({ href: safeTarget(target) });
    } finally {
      setPending(false);
    }
  };

  const signOut = async () => {
    await authClient.signOut();
    await router.invalidate();
    await router.navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="card-surface w-full max-w-lg p-6">
          <p className="font-display text-xl font-semibold tracking-wide text-gold">OSI</p>
          <h1 className="mt-4 font-display text-xl font-semibold">{t("legal.gate.title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("legal.gate.text")}</p>

          <div className="mt-5">
            <TermsAcceptance
              // A new version is another text: what was read is forgotten.
              key={encodeAcceptances(terms.owed)}
              documents={terms.documents}
              lang={lang}
              value={state}
              onChange={setState}
            />
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="button"
            variant="gold"
            className="mt-5 w-full"
            disabled={pending || !(state.read && state.accepted)}
            onClick={() => void accept()}
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            {t("legal.gate.submit")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 w-full"
            onClick={() => void signOut()}
          >
            {t("legal.gate.signOut")}
          </Button>
        </section>
      </main>
      <LegalFooter />
    </div>
  );
}
