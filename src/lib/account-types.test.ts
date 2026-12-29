import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACCOUNT_TYPES,
  canAnswerForSupplier,
  externalHome,
  externalKind,
  externalMayOpen,
  isExternalAccount,
  isExternalSurfacePath,
  isPartnerHubPath,
  isPortalPath,
  onOwnSide,
} from "@/lib/account-types";
import { isPublicPath } from "@/lib/auth-guard";
import { authRedirect } from "@/lib/auth-guard";
import type { SessionData } from "@/lib/session-fns";

describe("which accounts are external", () => {
  it("treats the two buyer types as workspace accounts, and a missing type too", () => {
    expect(isExternalAccount("individual")).toBe(false);
    expect(isExternalAccount("organization")).toBe(false);
    // Accounts created before the column existed, and social sign-ups.
    expect(isExternalAccount(undefined)).toBe(false);
    expect(isExternalAccount(null)).toBe(false);
    expect(isExternalAccount("")).toBe(false);
  });

  it("treats supplier and partner as external", () => {
    expect(isExternalAccount("supplier")).toBe(true);
    expect(isExternalAccount("partner")).toBe(true);
    expect(externalKind("supplier")).toBe("supplier");
    expect(externalKind("partner")).toBe("partner");
    expect(externalKind("individual")).toBeNull();
  });

  // A value nobody recognises must not be handed a customer's rights.
  it("treats an unknown type as external — and as no known kind", () => {
    expect(isExternalAccount("admin")).toBe(true);
    expect(isExternalAccount("Supplier")).toBe(true);
    expect(externalKind("admin")).toBeNull();
  });

  it("knows exactly four types", () => {
    expect([...ACCOUNT_TYPES]).toEqual(["individual", "organization", "supplier", "partner"]);
  });
});

describe("where an external session may go", () => {
  it("opens a supplier's portal and the pages about the account itself", () => {
    for (const path of ["/portail", "/portail/rfq/abc", "/login", "/2fa", "/reinitialiser"]) {
      expect(externalMayOpen(path, "supplier"), path).toBe(true);
    }
  });

  it("opens a partner's hub and the pages about the account itself", () => {
    for (const path of [
      "/partenaires",
      "/partenaires/dossier/abc",
      "/login",
      "/2fa",
      "/reinitialiser",
    ]) {
      expect(externalMayOpen(path, "partner"), path).toBe(true);
    }
  });

  // V23: a second external audience with a different need-to-know. Each kind
  // has ITS surface; the other one is as closed as a buyer's page.
  it("closes each surface to the other kind", () => {
    expect(externalMayOpen("/partenaires", "supplier")).toBe(false);
    expect(externalMayOpen("/partenaires/dossier/abc", "supplier")).toBe(false);
    expect(externalMayOpen("/portail", "partner")).toBe(false);
    expect(externalMayOpen("/portail/rfq/abc", "partner")).toBe(false);
  });

  it("closes everything a customer or a staff member uses, to both kinds", () => {
    for (const kind of ["supplier", "partner"] as const) {
      for (const path of [
        "/",
        "/demandes",
        "/demandes/3049",
        "/fournisseurs",
        "/soumissions",
        "/contrats",
        "/parametres",
        "/interne/packs",
        "/interne/parametres",
        // Where STAFF keep the partners — not the partners' own surface.
        "/interne/partenaires",
        "/signup",
        "/invitation/abc",
        // Paths that merely start with the same letters.
        "/portail-admin",
        "/partenaires-admin",
      ]) {
        expect(externalMayOpen(path, kind), `${kind} ${path}`).toBe(false);
      }
    }
  });

  it("recognises each surface's own paths", () => {
    expect(isPortalPath("/portail")).toBe(true);
    expect(isPortalPath("/portail/x")).toBe(true);
    expect(isPortalPath("/portails")).toBe(false);
    expect(isPartnerHubPath("/partenaires")).toBe(true);
    expect(isPartnerHubPath("/partenaires/dossier/x")).toBe(true);
    expect(isPartnerHubPath("/interne/partenaires")).toBe(false);
    expect(isPortalPath("/partenaires")).toBe(false);
    expect(isExternalSurfacePath("/portail")).toBe(true);
    expect(isExternalSurfacePath("/partenaires")).toBe(true);
    expect(isExternalSurfacePath("/demandes")).toBe(false);
  });

  it("sends each kind home to its own surface", () => {
    expect(externalHome("supplier")).toBe("/portail");
    expect(externalHome("partner")).toBe("/partenaires");
  });
});

describe("the root guard, for the four populations", () => {
  const session = (external: "supplier" | "partner" | null, supplierAccess = false) =>
    ({
      external,
      supplierAccess,
      user: {},
      session: {},
      platformFeatures: [],
    }) as unknown as SessionData;

  it("sends an anonymous visitor to login, except on public pages", () => {
    expect(authRedirect(null, "/")).toBeNull();
    expect(authRedirect(null, "/login")).toBeNull();
    expect(authRedirect(null, "/demandes")).toBe("login");
    expect(authRedirect(null, "/portail")).toBe("login");
    expect(authRedirect(null, "/partenaires")).toBe("login");
    expect(authRedirect(null, "/partenaires/dossier/abc")).toBe("login");
  });

  it("opens both invitation links to someone with no account", () => {
    expect(isPublicPath("/portail/inscription/some-token")).toBe(true);
    expect(isPublicPath("/partenaires/inscription/some-token")).toBe(true);
    expect(authRedirect(null, "/partenaires/inscription/some-token")).toBeNull();
    // The hub itself is not public because its invitation page is.
    expect(isPublicPath("/partenaires")).toBe(false);
    expect(isPublicPath("/partenaires/dossier/abc")).toBe(false);
  });

  it("sends a supplier account to the portal from anywhere else", () => {
    expect(authRedirect(session("supplier"), "/portail")).toBeNull();
    for (const path of ["/", "/demandes/3049", "/interne/parametres", "/signup"]) {
      expect(authRedirect(session("supplier"), path), path).toBe("portal");
    }
    // The Partner Hub included.
    expect(authRedirect(session("supplier"), "/partenaires")).toBe("portal");
    expect(authRedirect(session("supplier"), "/partenaires/dossier/abc")).toBe("portal");
  });

  it("sends a partner account to the hub from anywhere else", () => {
    expect(authRedirect(session("partner"), "/partenaires")).toBeNull();
    expect(authRedirect(session("partner"), "/partenaires/dossier/abc")).toBeNull();
    for (const path of ["/", "/demandes/3049", "/interne/partenaires", "/soumissions", "/signup"]) {
      expect(authRedirect(session("partner"), path), path).toBe("hub");
    }
    // The supplier portal included.
    expect(authRedirect(session("partner"), "/portail")).toBe("hub");
    expect(authRedirect(session("partner"), "/portail/rfq/abc")).toBe("hub");
  });

  it("keeps buyers and staff out of both surfaces, and everything else as it was", () => {
    expect(authRedirect(session(null), "/portail")).toBe("home");
    expect(authRedirect(session(null), "/portail/rfq/abc")).toBe("home");
    expect(authRedirect(session(null), "/partenaires")).toBe("home");
    expect(authRedirect(session(null), "/partenaires/dossier/abc")).toBe("home");
    // Staff's own page about partners is theirs.
    expect(authRedirect(session(null), "/interne/partenaires")).toBeNull();
    expect(authRedirect(session(null), "/demandes")).toBeNull();
    expect(authRedirect(session(null), "/")).toBeNull();
    // A signed-in buyer may be the one who was invited.
    expect(authRedirect(session(null), "/partenaires/inscription/some-token")).toBeNull();
  });

  // One address, both sides (2026-12-28).
  it("opens the supplier portal, and only it, to a buyer who also answers for a supplier", () => {
    const both = session(null, true);
    expect(authRedirect(both, "/portail")).toBeNull();
    expect(authRedirect(both, "/portail/rfq/abc")).toBeNull();
    expect(authRedirect(both, "/portail/acheteur")).toBeNull();
    // Their own space stays theirs.
    expect(authRedirect(both, "/")).toBeNull();
    expect(authRedirect(both, "/demandes")).toBeNull();
    // Never the Partner Hub.
    expect(authRedirect(both, "/partenaires")).toBe("home");
    expect(authRedirect(both, "/partenaires/dossier/abc")).toBe("home");
  });
});

describe("who may answer for a supplier", () => {
  it("is a supplier account, and a buyer's", () => {
    expect(canAnswerForSupplier({ accountType: "supplier" })).toBe(true);
    for (const accountType of ["individual", "organization", null, undefined, ""]) {
      expect(canAnswerForSupplier({ accountType, platformRole: "user" })).toBe(true);
    }
    expect(canAnswerForSupplier({ accountType: "individual" })).toBe(true);
  });

  it("is never a partner, an unknown account type, or OSI's staff", () => {
    expect(canAnswerForSupplier({ accountType: "partner" })).toBe(false);
    expect(canAnswerForSupplier({ accountType: "something-else" })).toBe(false);
    for (const platformRole of ["owner", "admin", "manager", "analyst"]) {
      expect(canAnswerForSupplier({ accountType: "individual", platformRole })).toBe(false);
    }
  });
});

// ── one person, one side (2026-12-28) ───────────────────────────────────────

describe("onOwnSide — where an account on both sides is the buyer", () => {
  it("is true on a request or dossier of a workspace the account is a member of", () => {
    expect(onOwnSide(["ws-a", "ws-b"], "ws-b")).toBe(true);
  });

  it("is false on anyone else's", () => {
    expect(onOwnSide(["ws-a"], "ws-z")).toBe(false);
  });

  it("is false for a pure supplier account, which has no workspace", () => {
    expect(onOwnSide([], "ws-a")).toBe(false);
  });

  it("is false when the thing belongs to no workspace", () => {
    expect(onOwnSide(["ws-a"], null)).toBe(false);
    expect(onOwnSide(["ws-a"], undefined)).toBe(false);
  });
});

describe("the supplier side asks the question everywhere it reads by supplier", () => {
  // Every module that turns a supplier session's `supplierIds` into rows must
  // also leave out what belongs to the account's own workspace. A new
  // supplier-side module that filters by `supplierIds` alone fails here.
  const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

  it.each([
    "src/server/portal.ts",
    "src/server/dossier.ts",
    "src/server/signatures.ts",
    "src/server/party-contracts.ts",
  ])("%s reads ownWorkspaceIds", (path) => {
    expect(read(path)).toContain("ownWorkspaceIds");
  });

  it("the guard hands the account's workspaces to every caller", () => {
    expect(read("src/server/party-guard.ts")).toContain("ownWorkspaceIds: memberships.map");
  });

  it("every route and function that builds a supplier caller passes them on", () => {
    for (const path of [
      "src/lib/portal-fns.ts",
      "src/routes/api/portal/file.$id.ts",
      "src/routes/api/portal/milestone-proof.ts",
      "src/routes/api/portal/party-contract.ts",
    ]) {
      const source = read(path);
      const built = source.split("supplierIds: session.supplierIds").length - 1;
      const passed = source.split("ownWorkspaceIds: session.ownWorkspaceIds").length - 1;
      expect(built, path).toBeGreaterThan(0);
      expect(passed, path).toBe(built);
    }
  });

  it("an invitation that reaches the request's own client is refused", () => {
    const source = read("src/server/portal-invitations.ts");
    expect(source).toContain('reason: "own_request"');
    expect(source).toContain("isTheClient(holder.id, found.workspaceId)");
  });
});
