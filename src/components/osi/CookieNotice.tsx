import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { dismissCookieNotice } from "@/lib/cookie-notice";
import { LEGAL_SLUGS } from "@/lib/legal";

/**
 * The cookie notice (2026-12-28): it INFORMS and asks nothing, because the
 * site sets only the cookies it needs to work — there is no choice to offer.
 * It covers no content and blocks nothing. The day a measurement or
 * advertising cookie is added, this becomes a banner with a choice per
 * category, off by default.
 */
export function CookieNotice({ show }: { show: boolean }) {
  const { t } = useTranslation();
  const [closed, setClosed] = useState(false);
  if (!show || closed) return null;
  return (
    <aside
      aria-label={t("legal.cookieNotice.label")}
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-lg print:hidden"
    >
      <p className="min-w-0 flex-1 basis-64 text-muted-foreground">
        {t("legal.cookieNotice.text")}{" "}
        <Link
          to="/legal/$slug"
          params={{ slug: LEGAL_SLUGS.cookies }}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {t("legal.cookieNotice.more")}
        </Link>
      </p>
      <Button
        type="button"
        size="sm"
        onClick={() => {
          dismissCookieNotice();
          setClosed(true);
        }}
      >
        {t("legal.cookieNotice.dismiss")}
      </Button>
    </aside>
  );
}
