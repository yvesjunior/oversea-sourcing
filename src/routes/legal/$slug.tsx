import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LegalFooter } from "@/components/osi/LegalFooter";
import { LegalBody } from "@/components/osi/LegalText";
import { resolveLanguage, setLanguageCookie } from "@/i18n/config";
import { formatDay } from "@/lib/instant";
import { documentKeyBySlug } from "@/lib/legal";
import { getLegalDocumentFn } from "@/lib/legal-fns";

// A legal document's page (2026-12-28): the terms, the privacy policy, the
// cookies, the legal notice.
//
// PUBLIC (`isPublicPath`): these are what a sign-up accepts, so their reader
// may have no account. The text is the version staff published from the
// dashboard, or the built-in provisional one while nothing is published. The
// page has its own plain frame — no sidebar — and looks the same to a
// visitor, a buyer and a supplier.
export const Route = createFileRoute("/legal/$slug")({
  loader: async ({ params }) => {
    const key = documentKeyBySlug(params.slug);
    if (!key) throw notFound();
    return getLegalDocumentFn({ data: { key } });
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title.fr ?? "Document"} | OSI` }],
  }),
  component: LegalPage,
});

function LegalPage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const document = Route.useLoaderData();
  const lang = resolveLanguage(i18n.language);
  const other = lang === "fr" ? "en" : "fr";

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="border-b border-border print:hidden">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="font-display text-xl font-semibold tracking-wide text-gold">
            OSI
          </Link>
          <button
            type="button"
            lang={other}
            aria-label={t("topbar.switchLanguage")}
            className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-xs font-semibold uppercase text-muted-foreground hover:text-foreground"
            onClick={() => {
              // Same mechanism as everywhere: the cookie, then a re-render
              // with the other language's instance (src/i18n/config.ts).
              setLanguageCookie(other);
              void router.invalidate();
            }}
          >
            {other}
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8">
        <h1 className="font-display text-3xl font-semibold text-foreground">
          {document.title[lang]}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {document.version !== null && document.publishedAt
            ? t("legal.versionSince", {
                version: document.version,
                date: formatDay(document.publishedAt, lang),
              })
            : t("legal.unpublished")}
        </p>
        <LegalBody body={document.body[lang]} className="mt-8" />
      </main>
      <LegalFooter className="border-t border-border" />
    </div>
  );
}
