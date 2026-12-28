import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  redirect,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppShell } from "@/components/osi/AppShell";
import { CookieNotice } from "@/components/osi/CookieNotice";
import { getI18n } from "@/i18n/config";
import { enforceAuth, isUnknownAddress } from "@/lib/auth-guard";
import { ACCEPTANCE_PATH, openWhileAcceptancePending } from "@/lib/legal";
import { getSessionFn, type RootContext } from "@/lib/session-fns";
import { applyTheme } from "@/lib/themes";

function NotFoundComponent() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("notFound.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("notFound.text")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("notFound.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Cette page n&rsquo;a pas pu se charger
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Une erreur est survenue de notre côté. Essayez de rafraîchir ou revenez à l&rsquo;accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Réessayer
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Retour à l&rsquo;accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Session is fetched once per navigation and exposed to every route via
  // context.session. Auth is enforced here, default-deny: only the public
  // paths in auth-guard.ts are reachable anonymously.
  beforeLoad: async ({ location, matches }): Promise<RootContext> => {
    // One call: the session AND the language this request renders in (the
    // language comes from the request cookie, which only the server sees).
    const root = await getSessionFn();
    const { session, archivedWorkspace } = root;
    // An address that is no page at all (2026-12-28): a visitor with no
    // session is told so, instead of being sent to sign in to a page that
    // does not exist. Every address that IS a page stays default-deny.
    if (session || !isUnknownAddress(matches)) {
      enforceAuth(session, location.pathname, location.href);
    }
    // An archived workspace closes the product until it is restored. Done here
    // rather than per route so nothing is missed: the data is all still there,
    // and a half-open app over a deleted account is worse than a closed one.
    if (archivedWorkspace && location.pathname !== "/recuperation") {
      throw redirect({ to: "/recuperation" });
    }
    // An account that owes the acceptance of a legal document (2026-12-28)
    // gets the page that asks, and the documents, and nothing else — here
    // rather than per route, for the same reason as above. After the
    // recovery screen, not before: an archived workspace is restored first.
    if (root.legalPending && !archivedWorkspace && !openWhileAcceptancePending(location.pathname)) {
      throw redirect({
        to: ACCEPTANCE_PATH,
        search: location.pathname === "/" ? {} : { redirect: location.href },
      });
    }
    return root;
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "OSI — Oversea Sourcing Intelligence" },
      {
        name: "description",
        content:
          "Plateforme d'approvisionnement industriel pilotée par l'IA : analyse des besoins, fournisseurs vérifiés et transactions sécurisées.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // The typefaces are in the stylesheet above (src/styles.css), served
      // from this site: no request leaves for a font host (2026-12-28).
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // Same source as the rendered strings, so the document's declared language
  // matches its content on the very first byte.
  // Language AND design come from the router context, resolved server-side —
  // so the document declares its language and wears its theme on the very
  // first byte. Adding the class after mount would flash the wrong theme and
  // reopen the hydration hole the language fix just closed.
  const { lang, design } = Route.useRouteContext();
  return (
    <html lang={lang} className={design === "dark" ? "dark" : undefined}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, session, lang, design, cookieNotice } = Route.useRouteContext();

  // The language is DECIDED BEFORE RENDERING, server and client alike — the
  // instance for it is handed to the tree below. There is deliberately no
  // post-hydration changeLanguage: that is exactly what used to break
  // hydration (src/i18n/config.ts explains the mechanism). Switching language
  // invalidates the router, which re-runs beforeLoad and re-renders with the
  // other instance — a normal client render, never a hydration comparison.

  // Personal accent theme (2026-08-27): follows the signed-in user; applied
  // post-hydration for the same SSR-stability reason as the language above.
  const themeColor = (session?.user as { themeColor?: string } | undefined)?.themeColor;
  useEffect(() => {
    applyTheme(themeColor);
  }, [themeColor]);

  return (
    <I18nextProvider i18n={getI18n(lang)}>
      <QueryClientProvider client={queryClient}>
        {/* Session comes from the router context (server-fetched, refreshed by
            router.invalidate() on sign-in/out) — the shell never goes stale. */}
        <AppShell session={session} design={design}>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </AppShell>
        <CookieNotice show={cookieNotice} />
      </QueryClientProvider>
    </I18nextProvider>
  );
}
