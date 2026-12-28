import { describe, expect, it } from "vitest";
import {
  contractTypeSpec,
  missingContracts,
  namesBothSides,
  requiredContracts,
} from "@/lib/contract-types";
import {
  checkPartyContractUpload,
  PARTY_CONTRACT_MAX_BYTES,
  PARTY_CONTRACT_TITLE_MAX,
  partyContractGate,
  partyContractTitle,
} from "@/lib/party-contract";
import { canSignInPlatform, canSupplierSign } from "@/lib/signature";

const bytes = (text: string) => new TextEncoder().encode(text);
const at = new Date("2026-12-28T12:00:00Z");

describe("when a party may bring its own contract", () => {
  it("waits for the mandate: both sides revealed to each other", () => {
    expect(
      partyContractGate({ status: "open", supplierRevealedAt: null, buyerDisclosedAt: null }),
    ).toBe("mandate_first");
    // Staff disclosed the buyer to the supplier early: still one-sided.
    expect(
      partyContractGate({ status: "contracting", supplierRevealedAt: null, buyerDisclosedAt: at }),
    ).toBe("mandate_first");
    expect(
      partyContractGate({ status: "contracting", supplierRevealedAt: at, buyerDisclosedAt: null }),
    ).toBe("mandate_first");
  });

  it("is open on every live step once they are", () => {
    for (const status of [
      "open",
      "contracting",
      "in_production",
      "shipping",
      "delivered",
      "reviewed",
    ] as const) {
      expect(
        partyContractGate({ status, supplierRevealedAt: at, buyerDisclosedAt: at }),
        status,
      ).toBe("ok");
    }
  });

  it("is closed with the dossier, whatever was revealed", () => {
    for (const status of ["closed", "cancelled"] as const) {
      expect(partyContractGate({ status, supplierRevealedAt: at, buyerDisclosedAt: at })).toBe(
        "closed",
      );
      expect(partyContractGate({ status, supplierRevealedAt: null, buyerDisclosedAt: null })).toBe(
        "closed",
      );
    }
  });
});

describe("what file is kept", () => {
  const pdf = bytes("%PDF-1.7\n1 0 obj");

  it("accepts a PDF that is one", () => {
    expect(checkPartyContractUpload({ size: 2048, type: "application/pdf" }, pdf)).toBe("ok");
  });

  it("refuses an empty file and one over the limit", () => {
    expect(checkPartyContractUpload({ size: 0, type: "application/pdf" }, pdf)).toBe("no_file");
    expect(
      checkPartyContractUpload(
        { size: PARTY_CONTRACT_MAX_BYTES + 1, type: "application/pdf" },
        pdf,
      ),
    ).toBe("too_large");
    expect(
      checkPartyContractUpload({ size: PARTY_CONTRACT_MAX_BYTES, type: "application/pdf" }, pdf),
    ).toBe("ok");
  });

  it("refuses anything that is not a PDF — by its type, and by its bytes", () => {
    expect(checkPartyContractUpload({ size: 2048, type: "image/png" }, pdf)).toBe("not_pdf");
    expect(checkPartyContractUpload({ size: 2048, type: "text/plain" }, pdf)).toBe("not_pdf");
    // A renamed file: the browser says PDF, the bytes do not.
    expect(
      checkPartyContractUpload({ size: 2048, type: "application/pdf" }, bytes("PK\u0003\u0004")),
    ).toBe("not_pdf");
    expect(checkPartyContractUpload({ size: 2048, type: "application/pdf" }, bytes(""))).toBe(
      "not_pdf",
    );
  });
});

describe("the contract's title", () => {
  it("is what the party typed, tidied", () => {
    expect(partyContractTitle("  Contrat   de fourniture ", "x.pdf", "Dossier")).toBe(
      "Contrat de fourniture",
    );
  });

  it("falls back to the file's name, then to the dossier's title — never empty", () => {
    expect(partyContractTitle("", "supply_agreement.PDF", "Dossier")).toBe("supply agreement");
    expect(partyContractTitle(null, ".pdf", "Vannes inox")).toBe("Vannes inox");
    expect(partyContractTitle("   ", "", "Vannes inox")).toBe("Vannes inox");
  });

  it("is cut to what the page can show", () => {
    expect(partyContractTitle("x".repeat(500), "a.pdf", "d")).toHaveLength(
      PARTY_CONTRACT_TITLE_MAX,
    );
  });
});

describe("the type, among the others", () => {
  it("is between the buyer and the supplier — OSI is not a party", () => {
    expect(contractTypeSpec("party_contract")?.parties).toEqual(["buyer", "supplier"]);
  });

  it("is never required: no dossier is missing one", () => {
    const roles = ["buyer", "osi", "supplier"] as const;
    expect(requiredContracts(roles).map((spec) => spec.type)).toEqual([
      "mandate_osi_client",
      "purchase_order",
    ]);
    expect(missingContracts(roles, ["mandate_osi_client", "purchase_order"])).toEqual([]);
    // And having one does not stand in for a required contract.
    expect(missingContracts(roles, ["party_contract"]).map((spec) => spec.type)).toEqual([
      "mandate_osi_client",
      "purchase_order",
    ]);
  });

  it("names both sides to each other, like the purchase order and unlike the mandate", () => {
    expect(namesBothSides("party_contract")).toBe(true);
    expect(namesBothSides("purchase_order")).toBe(true);
    expect(namesBothSides("mandate_osi_client")).toBe(false);
  });
});

// It is created `sent`, with a buyer line and a supplier line: the signature
// rules that existed before it apply as they are.
describe("signing it", () => {
  const contract = { status: "sent" as const };

  it("is the buyer's to sign in their workspace, not a viewer's and not another workspace's", () => {
    const line = { role: "buyer" as const, organizationId: "ws1", signatureStatus: "pending" };
    const signer = { workspaceId: "ws1", workspaceRole: "owner", maySignForOsi: false };
    expect(canSignInPlatform(contract, line, signer)).toBe("ok");
    expect(canSignInPlatform(contract, line, { ...signer, workspaceRole: "viewer" })).toBe(
      "forbidden",
    );
    expect(canSignInPlatform(contract, line, { ...signer, workspaceId: "ws2" })).toBe(
      "not_your_party",
    );
  });

  it("is the supplier's to sign in the portal, for the suppliers they answer for", () => {
    const line = {
      role: "supplier" as const,
      organizationId: null,
      supplierId: "s1",
      signatureStatus: "pending",
    };
    expect(canSupplierSign(contract, line, { supplierIds: ["s1"] }, true)).toBe("ok");
    expect(canSupplierSign(contract, line, { supplierIds: ["s2"] }, true)).toBe("not_your_party");
  });
});
