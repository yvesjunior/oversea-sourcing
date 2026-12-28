import { describe, expect, it } from "vitest";
import {
  INVITATION_TTL_DAYS,
  invitationExpiry,
  attachesBuyer,
  invitationOffer,
  partnerRegistrationPath,
  invitationState,
  registrationPath,
} from "@/lib/portal-invitation";

const now = new Date("2026-11-18T12:00:00Z");
const later = new Date("2026-12-01T00:00:00Z");
const earlier = new Date("2026-11-01T00:00:00Z");

describe("invitationState", () => {
  it("is unknown when no row has the token", () => {
    expect(invitationState(null, now)).toBe("unknown");
  });

  it("is valid until its expiry, and expired from that instant", () => {
    expect(invitationState({ expiresAt: later, registeredUserId: null }, now)).toBe("valid");
    expect(invitationState({ expiresAt: now, registeredUserId: null }, now)).toBe("expired");
    expect(invitationState({ expiresAt: earlier, registeredUserId: null }, now)).toBe("expired");
  });

  it("is used once it made an account — even after its expiry", () => {
    expect(invitationState({ expiresAt: later, registeredUserId: "u1" }, now)).toBe("used");
    expect(invitationState({ expiresAt: earlier, registeredUserId: "u1" }, now)).toBe("used");
  });
});

describe("invitationOffer", () => {
  it("registers when nobody holds the address", () => {
    expect(invitationOffer(null)).toBe("register");
    expect(invitationOffer(undefined)).toBe("register");
  });

  it("attaches to a supplier account rather than making a second one", () => {
    expect(invitationOffer({ accountType: "supplier" })).toBe("attach");
    expect(attachesBuyer({ accountType: "supplier" })).toBe(false);
  });

  // One address, both sides (2026-12-28): a buyer invited by an RFQ link
  // keeps their one account and gains the supplier's seat.
  it("attaches to a buyer's account too, and says the form must ask the supplier terms", () => {
    for (const accountType of ["individual", "organization", null, undefined, ""]) {
      const holder = { accountType, platformRole: "user" };
      expect(invitationOffer(holder), String(accountType)).toBe("attach");
      expect(attachesBuyer(holder), String(accountType)).toBe(true);
    }
    // A missing stored role reads as a user's.
    expect(invitationOffer({ accountType: "individual" })).toBe("attach");
  });

  it("refuses a partner, OSI's staff, and an account type nobody recognises", () => {
    expect(invitationOffer({ accountType: "partner" })).toBe("conflict");
    expect(invitationOffer({ accountType: "admin" })).toBe("conflict");
    for (const platformRole of ["owner", "admin", "manager", "analyst"]) {
      const holder = { accountType: "individual", platformRole };
      expect(invitationOffer(holder), platformRole).toBe("conflict");
      expect(attachesBuyer(holder), platformRole).toBe(false);
    }
    expect(attachesBuyer(null)).toBe(false);
  });
});

// V23: the same rule for a Partner Hub link, which makes a PARTNER account.
describe("invitationOffer, for a partner's link", () => {
  it("registers when nobody holds the address", () => {
    expect(invitationOffer(null, "partner")).toBe("register");
  });

  it("attaches to a partner account", () => {
    expect(invitationOffer({ accountType: "partner" }, "partner")).toBe("attach");
  });

  // The Partner Hub stays strict: a supplier's address cannot become a
  // partner's, and neither can a buyer's — one address serves the buyer's
  // and the supplier's side, not a partner's.
  it("refuses a supplier's address, and a customer's", () => {
    for (const accountType of ["supplier", "individual", "organization", "", "admin"]) {
      expect(invitationOffer({ accountType }, "partner"), accountType).toBe("conflict");
    }
  });

  it("leads to the hub's own registration page, with the token and nothing else", () => {
    expect(partnerRegistrationPath("tok_123")).toBe("/partenaires/inscription/tok_123");
  });
});

describe("the link", () => {
  it("lasts thirty days from the send", () => {
    expect(INVITATION_TTL_DAYS).toBe(30);
    expect(invitationExpiry(new Date("2026-11-01T00:00:00Z")).toISOString()).toBe(
      "2026-12-01T00:00:00.000Z",
    );
  });

  it("carries the token and nothing that identifies anyone", () => {
    expect(registrationPath("abc123")).toBe("/portail/inscription/abc123");
  });
});
