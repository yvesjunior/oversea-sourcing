import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FOOTER_DOCUMENTS, LEGAL_SLUGS, type LegalDocumentKey } from "@/lib/legal";
import { cn } from "@/lib/utils";

/** The links every page of a site owes its reader: the terms, the privacy
 *  policy, the cookies, who runs it (2026-12-28). Plain links, so they are
 *  the same on the public pages, the sign-in pages and inside the product. */
export function LegalLinks({
  className,
  documents = FOOTER_DOCUMENTS,
}: {
  className?: string;
  /** Which documents to link — a supplier's pages link the supplier's terms. */
  documents?: readonly LegalDocumentKey[];
}) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t("legal.footerLabel")}
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs", className)}
    >
      {documents.map((key) => (
        <Link
          key={key}
          to="/legal/$slug"
          params={{ slug: LEGAL_SLUGS[key] }}
          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {t(`legal.links.${key}`)}
        </Link>
      ))}
    </nav>
  );
}

/** The same links as the last line of a page. */
export function LegalFooter({
  className,
  documents,
}: {
  className?: string;
  documents?: readonly LegalDocumentKey[];
}) {
  return (
    <footer className={cn("flex justify-center py-4 print:hidden", className)}>
      <LegalLinks className="justify-center" {...(documents ? { documents } : {})} />
    </footer>
  );
}
