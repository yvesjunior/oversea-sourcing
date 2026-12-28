import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { SessionData } from "@/lib/session-fns";
import type { Design } from "@/lib/themes";
import { isExternalSurfacePath, isPartnerHubPath } from "@/lib/account-types";
import { isUnknownAddress } from "@/lib/auth-guard";
import { ACCEPTANCE_PATH } from "@/lib/legal";
import { AppSidebar } from "./AppSidebar";
import { LegalFooter } from "./LegalFooter";
import { PortalShell } from "./PortalShell";
import { TopBar } from "./TopBar";

const BARE_ROUTES = ["/login", "/signup", "/2fa"];

export function AppShell({
  session,
  design,
  children,
}: {
  session: SessionData;
  design: Design;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const notFound = useRouterState({
    select: (r) => isUnknownAddress(r.matches),
  });

  // Pages with a frame of their own (2026-12-28): the legal documents and the
  // acceptance page look the same to a visitor, a buyer and a supplier, and
  // an address that is no page is not shown inside the product.
  if (notFound || pathname.startsWith("/legal/") || pathname === ACCEPTANCE_PATH) {
    return <>{children}</>;
  }

  // The external accounts' surfaces have their own shell (V03, V23): the
  // sidebar below is the buyer's and staff's, and none of it is theirs.
  if (isExternalSurfacePath(pathname)) {
    return (
      <PortalShell session={session} surface={isPartnerHubPath(pathname) ? "partner" : "supplier"}>
        {children}
      </PortalShell>
    );
  }

  // The public home page (2026-12-01) is a full-bleed page of its own: `/`
  // for a visitor with no session. Signed in, the same address is the
  // dashboard and takes the shell below.
  if (pathname === "/" && !session) return <>{children}</>;

  // Auth pages render without the app chrome (no sidebar, no topbar).
  if (BARE_ROUTES.some((p) => pathname.startsWith(p))) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background">
        <div className="flex flex-1 items-center justify-center px-4 py-10">{children}</div>
        <LegalFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-sidebar print:block print:min-h-0">
      <div className="hidden print:hidden md:block">
        <AppSidebar session={session} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col bg-background md:rounded-l-[28px] print:rounded-none">
        <div className="print:hidden">
          <TopBar session={session} design={design} />
        </div>
        <main className="flex min-w-0 flex-1 flex-col px-5 pb-8 pt-2 sm:px-8 print:p-0">
          {children}
        </main>
        <LegalFooter />
      </div>
    </div>
  );
}
