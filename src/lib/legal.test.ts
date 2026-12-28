import { describe, expect, it } from "vitest";
import en from "@/i18n/locales/en.json";
import fr from "@/i18n/locales/fr.json";
import { externalMayOpen } from "@/lib/account-types";
import { authRedirect, isPublicPath, isUnknownAddress } from "@/lib/auth-guard";
import { cookieNoticeDismissed } from "@/lib/cookie-notice";
import {
  ACCEPTANCE_PATH,
  FOOTER_DOCUMENTS,
  LEGAL_DOCUMENT_KEYS,
  LEGAL_SLUGS,
  SURFACE_FOOTER_DOCUMENTS,
  coversAll,
  decodeAcceptances,
  documentKeyBySlug,
  encodeAcceptances,
  isAcceptedDocument,
  legalAudience,
  legalPath,
  nextAcceptanceFloor,
  openWhileAcceptancePending,
  legalAudiences,
  owedAtSignup,
  parseInline,
  parseLegalBody,
  pendingAcceptances,
  requiredDocuments,
  type PublishedState,
} from "@/lib/legal";
import { DEFAULT_LEGAL_TEXT } from "@/lib/legal-content";
import { SECURITY_HEADERS, withSecurityHeaders } from "@/lib/security-headers";

describe("who accepts what", () => {
  it("sorts an account into its population", () => {
    expect(legalAudience({ accountType: "individual", platformRole: "user" })).toBe("buyer");
    expect(legalAudience({ accountType: "organization" })).toBe("buyer");
    expect(legalAudience({ accountType: "supplier", platformRole: "user" })).toBe("supplier");
    expect(legalAudience({ accountType: "partner" })).toBe("partner");
  });

  it("asks staff nothing, whatever their role is called", () => {
    for (const platformRole of ["owner", "manager", "accountant", "a-custom-role"]) {
      expect(legalAudience({ accountType: "individual", platformRole })).toBe("staff");
    }
    const everything: PublishedState = Object.fromEntries(
      LEGAL_DOCUMENT_KEYS.map((key) => [key, { version: 1, acceptanceFloor: 1 }]),
    );
    expect(owedAtSignup("staff", everything)).toEqual([]);
  });

  it("asks nobody anything while nothing is published", () => {
    for (const audience of ["buyer", "supplier", "partner"] as const) {
      expect(owedAtSignup(audience, {})).toEqual([]);
      expect(pendingAcceptances(audience, {}, [])).toEqual([]);
    }
  });

  it("asks each population for its own documents, once published", () => {
    const published: PublishedState = {
      terms_client: { version: 2, acceptanceFloor: 1 },
      terms_supplier: { version: 1, acceptanceFloor: 1 },
      privacy: { version: 3, acceptanceFloor: 3 },
      cookies: { version: 1, acceptanceFloor: 1 },
    };
    expect(owedAtSignup("buyer", published)).toEqual([
      { key: "terms_client", version: 2 },
      { key: "privacy", version: 3 },
    ]);
    expect(owedAtSignup("supplier", published)).toEqual([
      { key: "terms_supplier", version: 1 },
      { key: "privacy", version: 3 },
    ]);
    expect(owedAtSignup("partner", published)).toEqual([{ key: "privacy", version: 3 }]);
  });

  it("never asks anybody to accept the cookie page or the legal notice", () => {
    expect(isAcceptedDocument("cookies")).toBe(false);
    expect(isAcceptedDocument("legal_notice")).toBe(false);
    expect(isAcceptedDocument("terms_client")).toBe(true);
    expect(isAcceptedDocument("terms_supplier")).toBe(true);
    expect(isAcceptedDocument("privacy")).toBe(true);
  });
});

// One address, both sides (2026-12-28): a buyer who also answers for a
// supplier owes what each of the two owes — each document once.
describe("a buyer who also answers for a supplier", () => {
  const published = {
    terms_client: { version: 2, acceptanceFloor: 2 },
    terms_supplier: { version: 2, acceptanceFloor: 2 },
    privacy: { version: 2, acceptanceFloor: 2 },
  };

  it("is both populations — and staff are never given the second", () => {
    expect(legalAudiences({ accountType: "individual", platformRole: "user" }, true)).toEqual([
      "buyer",
      "supplier",
    ]);
    expect(legalAudiences({ accountType: "individual", platformRole: "user" }, false)).toEqual([
      "buyer",
    ]);
    expect(legalAudiences({ accountType: "individual", platformRole: "admin" }, true)).toEqual([
      "staff",
    ]);
    expect(legalAudiences({ accountType: "supplier" }, true)).toEqual(["supplier"]);
  });

  it("owes the client terms, the supplier terms and the privacy policy, once each", () => {
    expect(requiredDocuments(["buyer", "supplier"])).toEqual([
      "terms_client",
      "privacy",
      "terms_supplier",
    ]);
    const accepted = [
      { documentKey: "terms_client", version: 2 },
      { documentKey: "privacy", version: 2 },
    ];
    expect(pendingAcceptances("buyer", published, accepted)).toEqual([]);
    expect(pendingAcceptances(["buyer", "supplier"], published, accepted)).toEqual([
      { key: "terms_supplier", version: 2 },
    ]);
  });
});

describe("versions and re-acceptance", () => {
  it("makes the first version its own floor, whatever was ticked", () => {
    expect(nextAcceptanceFloor(null, false)).toEqual({ version: 1, acceptanceFloor: 1 });
    expect(nextAcceptanceFloor(null, true)).toEqual({ version: 1, acceptanceFloor: 1 });
  });

  it("moves the floor only when staff ask users to accept again", () => {
    const previous = { version: 4, acceptanceFloor: 2 };
    expect(nextAcceptanceFloor(previous, false)).toEqual({ version: 5, acceptanceFloor: 2 });
    expect(nextAcceptanceFloor(previous, true)).toEqual({ version: 5, acceptanceFloor: 5 });
  });

  it("keeps an acceptance valid through a version that did not ask again", () => {
    // v2 corrected a typo: floor still 1.
    const published: PublishedState = { terms_client: { version: 2, acceptanceFloor: 1 } };
    const accepted = [{ documentKey: "terms_client", version: 1 }];
    expect(pendingAcceptances("buyer", published, accepted)).toEqual([]);
  });

  it("asks again when the floor moved past what was accepted", () => {
    const published: PublishedState = { terms_client: { version: 3, acceptanceFloor: 3 } };
    const accepted = [{ documentKey: "terms_client", version: 2 }];
    // …and what it is asked for is today's version, not the floor.
    expect(pendingAcceptances("buyer", published, accepted)).toEqual([
      { key: "terms_client", version: 3 },
    ]);
  });

  it("does not count another document's acceptance", () => {
    const published: PublishedState = {
      terms_client: { version: 1, acceptanceFloor: 1 },
      privacy: { version: 1, acceptanceFloor: 1 },
    };
    expect(
      pendingAcceptances("buyer", published, [{ documentKey: "privacy", version: 1 }]),
    ).toEqual([{ key: "terms_client", version: 1 }]);
  });
});

describe("what a form sends", () => {
  it("round-trips", () => {
    const refs = [
      { key: "terms_client", version: 3 },
      { key: "privacy", version: 1 },
    ] as const;
    expect(encodeAcceptances(refs)).toBe("terms_client@3,privacy@1");
    expect(decodeAcceptances("terms_client@3,privacy@1")).toEqual(refs);
  });

  it("reads anything malformed as nothing accepted", () => {
    expect(decodeAcceptances(undefined)).toEqual([]);
    expect(decodeAcceptances(true)).toEqual([]);
    expect(decodeAcceptances("")).toEqual([]);
    expect(decodeAcceptances("terms_client")).toEqual([]);
    expect(decodeAcceptances("terms_client@")).toEqual([]);
    expect(decodeAcceptances("terms_client@abc")).toEqual([]);
    expect(decodeAcceptances("terms_client@-1")).toEqual([]);
    expect(decodeAcceptances("terms_client@1.5")).toEqual([]);
    expect(decodeAcceptances("everything@1")).toEqual([]);
  });

  it("keeps the first mention of a document only", () => {
    expect(decodeAcceptances("privacy@1,privacy@2")).toEqual([{ key: "privacy", version: 1 }]);
  });

  it("covers what is owed only at the version owed", () => {
    const owed = [
      { key: "terms_client", version: 2 },
      { key: "privacy", version: 1 },
    ] as const;
    expect(coversAll(owed, decodeAcceptances("terms_client@2,privacy@1"))).toBe(true);
    // A tab left open on version 1 while version 2 was published.
    expect(coversAll(owed, decodeAcceptances("terms_client@1,privacy@1"))).toBe(false);
    expect(coversAll(owed, decodeAcceptances("terms_client@2"))).toBe(false);
    expect(coversAll(owed, [])).toBe(false);
    // Nothing owed is covered by anything, including nothing.
    expect(coversAll([], [])).toBe(true);
  });
});

describe("the pages", () => {
  it("gives every document its own address, and finds it back", () => {
    const slugs = LEGAL_DOCUMENT_KEYS.map((key) => LEGAL_SLUGS[key]);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const key of LEGAL_DOCUMENT_KEYS) {
      expect(documentKeyBySlug(LEGAL_SLUGS[key])).toBe(key);
      expect(legalPath(key)).toBe(`/legal/${LEGAL_SLUGS[key]}`);
    }
    expect(documentKeyBySlug("nope")).toBeNull();
  });

  it("opens the documents to a visitor with no account, and nothing more", () => {
    for (const key of LEGAL_DOCUMENT_KEYS) expect(isPublicPath(legalPath(key))).toBe(true);
    expect(isPublicPath(ACCEPTANCE_PATH)).toBe(false);
    expect(authRedirect(null, ACCEPTANCE_PATH)).toBe("login");
    expect(isPublicPath("/interne/documents-legaux")).toBe(false);
  });

  it("opens the documents and the acceptance page to a supplier and a partner", () => {
    for (const kind of ["supplier", "partner"] as const) {
      expect(externalMayOpen(ACCEPTANCE_PATH, kind)).toBe(true);
      expect(externalMayOpen(legalPath("terms_supplier"), kind)).toBe(true);
      expect(externalMayOpen("/interne/documents-legaux", kind)).toBe(false);
      expect(externalMayOpen("/demandes", kind)).toBe(false);
    }
  });

  it("leaves an account that owes an acceptance the page that asks and the texts", () => {
    expect(openWhileAcceptancePending(ACCEPTANCE_PATH)).toBe(true);
    expect(openWhileAcceptancePending(legalPath("privacy"))).toBe(true);
    expect(openWhileAcceptancePending("/api/auth/sign-out")).toBe(true);
    for (const closed of ["/", "/demandes", "/portail", "/parametres", "/acceptation/x"]) {
      expect(openWhileAcceptancePending(closed)).toBe(false);
    }
  });

  it("has a built-in text and a footer label for every document, in both languages", () => {
    for (const key of LEGAL_DOCUMENT_KEYS) {
      for (const lang of ["fr", "en"] as const) {
        expect(DEFAULT_LEGAL_TEXT[key][lang].title.trim()).not.toBe("");
        expect(parseLegalBody(DEFAULT_LEGAL_TEXT[key][lang].body).length).toBeGreaterThan(0);
      }
      expect(fr.legalAdmin.documents[key]).toBeTruthy();
      expect(en.legalAdmin.documents[key]).toBeTruthy();
      expect(fr.legalAdmin.audience[key]).toBeTruthy();
      expect(en.legalAdmin.audience[key]).toBeTruthy();
      expect(fr.legal.links[key]).toBeTruthy();
      expect(en.legal.links[key]).toBeTruthy();
    }
    for (const key of FOOTER_DOCUMENTS) expect(LEGAL_DOCUMENT_KEYS).toContain(key);
  });

  it("links a supplier to the supplier's terms, never to a buyer's", () => {
    expect(SURFACE_FOOTER_DOCUMENTS.supplier).toContain("terms_supplier");
    expect(SURFACE_FOOTER_DOCUMENTS.supplier).not.toContain("terms_client");
    // A partner's person signs no terms here: the line shows them none.
    expect(SURFACE_FOOTER_DOCUMENTS.partner).not.toContain("terms_client");
    expect(SURFACE_FOOTER_DOCUMENTS.partner).not.toContain("terms_supplier");
    for (const surface of ["supplier", "partner"] as const) {
      // Whatever an account must accept is one click away on its own pages.
      for (const key of requiredDocuments(surface)) {
        expect(SURFACE_FOOTER_DOCUMENTS[surface]).toContain(key);
      }
    }
  });

  it("names every cookie the cookie page promises, and the notice's own", () => {
    for (const lang of ["fr", "en"] as const) {
      const body = DEFAULT_LEGAL_TEXT.cookies[lang].body;
      for (const cookie of ["osi-lang", "osi-design", "osi-cookie-notice"]) {
        expect(body).toContain(cookie);
      }
    }
  });
});

describe("the text format", () => {
  it("reads headings, paragraphs and lists", () => {
    const blocks = parseLegalBody(
      [
        "Intro line.",
        "",
        "## 1. Purpose",
        "First line",
        "second line",
        "",
        "- one",
        "* two",
        "",
        "1. first",
        "2) second",
        "### Detail",
      ].join("\r\n"),
    );
    expect(blocks).toEqual([
      { kind: "paragraph", lines: ["Intro line."] },
      { kind: "heading", level: 2, text: "1. Purpose" },
      { kind: "paragraph", lines: ["First line", "second line"] },
      { kind: "list", ordered: false, items: ["one", "two"] },
      { kind: "list", ordered: true, items: ["first", "second"] },
      { kind: "heading", level: 3, text: "Detail" },
    ]);
  });

  it("separates a bulleted list from a numbered one that follows it", () => {
    expect(parseLegalBody("- a\n1. b")).toEqual([
      { kind: "list", ordered: false, items: ["a"] },
      { kind: "list", ordered: true, items: ["b"] },
    ]);
  });

  it("shows HTML as the text it is — there is no markup to smuggle", () => {
    const [block] = parseLegalBody('<script>alert(1)</script> <a href="x">link</a>');
    expect(block).toEqual({
      kind: "paragraph",
      lines: ['<script>alert(1)</script> <a href="x">link</a>'],
    });
  });

  it("is empty for an empty text", () => {
    expect(parseLegalBody("")).toEqual([]);
    expect(parseLegalBody("  \n\n ")).toEqual([]);
  });

  it("cuts bold runs, and leaves an unclosed marker as typed", () => {
    expect(parseInline("a **b** c **d**")).toEqual([
      { text: "a ", bold: false },
      { text: "b", bold: true },
      { text: " c ", bold: false },
      { text: "d", bold: true },
    ]);
    expect(parseInline("open ** only")).toEqual([{ text: "open ** only", bold: false }]);
    expect(parseInline("")).toEqual([]);
  });
});

describe("the cookie notice", () => {
  it("is shown until its own cookie says it was closed", () => {
    expect(cookieNoticeDismissed(null)).toBe(false);
    expect(cookieNoticeDismissed("")).toBe(false);
    expect(cookieNoticeDismissed("osi-lang=fr; osi-design=dark")).toBe(false);
    expect(cookieNoticeDismissed("osi-cookie-notice=0")).toBe(false);
    expect(cookieNoticeDismissed("osi-lang=fr; osi-cookie-notice=1")).toBe(true);
  });
});

describe("an address that is no page", () => {
  it("is recognised by the router's own marker, under either name", () => {
    expect(isUnknownAddress([{}, { _notFound: false }])).toBe(false);
    expect(isUnknownAddress([{ _notFound: true }])).toBe(true);
    expect(isUnknownAddress([{}, { globalNotFound: true }])).toBe(true);
    expect(isUnknownAddress([])).toBe(false);
  });
});

describe("the security headers", () => {
  it("are set on a response that has none", () => {
    const response = withSecurityHeaders(new Response("ok"));
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      expect(response.headers.get(name)).toBe(value);
    }
  });

  it("do not replace a header the response already chose", () => {
    const response = withSecurityHeaders(
      new Response("ok", { headers: { "X-Frame-Options": "DENY" } }),
    );
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("are set on a response whose headers cannot be written", () => {
    const redirect = Response.redirect("https://osi-solutions.com/login", 307);
    const response = withSecurityHeaders(redirect);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://osi-solutions.com/login");
    expect(response.headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
  });

  it("restrict nothing a page does: framing only, no script or style policy", () => {
    expect(SECURITY_HEADERS["Content-Security-Policy"]).toBe("frame-ancestors 'self'");
    expect(SECURITY_HEADERS["Strict-Transport-Security"]).not.toContain("includeSubDomains");
  });
});
