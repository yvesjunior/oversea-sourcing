import { describe, expect, it } from "vitest";
import {
  assignAliasNumbers,
  identityLocale,
  signatureReveals,
  supplierAlias,
  supplierAliasBoth,
} from "@/lib/supplier-identity";

describe("what a hidden supplier is called", () => {
  it("is a word and a number, in the reader's language", () => {
    expect(supplierAlias(2, "fr")).toBe("Fournisseur 2");
    expect(supplierAlias(2, "en")).toBe("Supplier 2");
    expect(supplierAliasBoth(3)).toEqual({ fr: "Fournisseur 3", en: "Supplier 3" });
  });

  it("is the word alone when there is no number to give", () => {
    // An offer whose supplier row is gone: still hidden, never a blank.
    expect(supplierAlias(null, "fr")).toBe("Fournisseur");
    expect(supplierAlias(null, "en")).toBe("Supplier");
  });

  it("falls back to French for anything that is not English", () => {
    expect(identityLocale("en")).toBe("en");
    expect(identityLocale("fr")).toBe("fr");
    expect(identityLocale(null)).toBe("fr");
    expect(identityLocale("de")).toBe("fr");
  });
});

describe("numbering the suppliers of a request", () => {
  it("numbers them in the order they are shown", () => {
    expect([...assignAliasNumbers(new Map(), ["s-a", "s-b", "s-c"])]).toEqual([
      ["s-a", 1],
      ["s-b", 2],
      ["s-c", 3],
    ]);
  });

  it("never renumbers a supplier that already has a number", () => {
    // « Fournisseur 2 » in last week's email must be « Fournisseur 2 » today,
    // even if a new search ranks that supplier first.
    const taken = new Map([
      ["s-a", 1],
      ["s-b", 2],
    ]);
    const fresh = assignAliasNumbers(taken, ["s-b", "s-d", "s-a"]);
    expect([...fresh]).toEqual([["s-d", 3]]);
  });

  it("continues after the highest number, not in a gap", () => {
    // A number once used is never given to someone else.
    const taken = new Map([
      ["s-a", 1],
      ["s-c", 5],
    ]);
    expect(assignAliasNumbers(taken, ["s-x"]).get("s-x")).toBe(6);
  });

  it("gives one number to a supplier listed twice", () => {
    expect([...assignAliasNumbers(new Map(), ["s-a", "s-a", "s-b"])]).toEqual([
      ["s-a", 1],
      ["s-b", 2],
    ]);
  });
});

describe("the signature that reveals", () => {
  const signed = { signatureStatus: "signed" };
  const pending = { signatureStatus: "pending" };

  it("is the buyer's, on the OSI mandate", () => {
    expect(
      signatureReveals("mandate_osi_client", [
        { role: "buyer", ...signed },
        { role: "osi", ...pending },
      ]),
    ).toBe(true);
  });

  it("is not OSI's signature on the mandate", () => {
    // OSI signing first commits the buyer to nothing.
    expect(
      signatureReveals("mandate_osi_client", [
        { role: "buyer", ...pending },
        { role: "osi", ...signed },
      ]),
    ).toBe(false);
  });

  it("is not a signature on any other contract", () => {
    expect(
      signatureReveals("purchase_order", [
        { role: "buyer", ...signed },
        { role: "supplier", ...signed },
      ]),
    ).toBe(false);
  });

  it("is not a refused or a missing signature", () => {
    expect(
      signatureReveals("mandate_osi_client", [{ role: "buyer", signatureStatus: "declined" }]),
    ).toBe(false);
    expect(signatureReveals("mandate_osi_client", [])).toBe(false);
  });
});
