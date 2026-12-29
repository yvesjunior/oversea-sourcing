import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { googleReturnNotice, googleSignupData, readSignupIntent } from "./signup-intent";

const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("what a sign-up asks for", () => {
  it("reads no account type as Basic — the form's own default", () => {
    expect(readSignupIntent({})).toEqual({
      ok: true,
      intent: { accountType: "individual", companyName: null },
    });
  });

  it("drops a company name sent with a Basic account", () => {
    expect(readSignupIntent({ accountType: "individual", companyName: "Acme" })).toEqual({
      ok: true,
      intent: { accountType: "individual", companyName: null },
    });
  });

  it("keeps a Pro account's company name, trimmed", () => {
    expect(readSignupIntent({ accountType: "organization", companyName: "  Acme inc. " })).toEqual({
      ok: true,
      intent: { accountType: "organization", companyName: "Acme inc." },
    });
  });

  it.each([undefined, "", " ", "A", 42, null])("refuses a Pro account named %j", (companyName) => {
    expect(readSignupIntent({ accountType: "organization", companyName })).toEqual({
      ok: false,
      error: "COMPANY_NAME_REQUIRED",
    });
  });

  it.each(["supplier", "partner", "enterprise", "", 1, {}])(
    "refuses the account type %j — nobody signs up as anything but a customer",
    (accountType) => {
      expect(readSignupIntent({ accountType })).toEqual({
        ok: false,
        error: "INVALID_ACCOUNT_TYPE",
      });
    },
  );
});

describe("what the Google button sends from the sign-up page", () => {
  it("sends the Pro tab with its company name", () => {
    expect(googleSignupData("organization", " Acme inc. ")).toEqual({
      accountType: "organization",
      companyName: "Acme inc.",
    });
  });

  it("sends the Basic tab alone, even if a name was typed before switching", () => {
    expect(googleSignupData("individual", "Acme inc.")).toEqual({ accountType: "individual" });
  });

  it("is read back by the server as the same account", () => {
    expect(readSignupIntent(googleSignupData("organization", "Acme inc."))).toEqual({
      ok: true,
      intent: { accountType: "organization", companyName: "Acme inc." },
    });
  });
});

describe("why Google sent the person back to the sign-up page", () => {
  it("says there is no account yet for that address", () => {
    expect(googleReturnNotice("signup_disabled")).toBe("auth.googleNoAccount");
  });

  it("says what is wrong with the company name", () => {
    expect(googleReturnNotice("COMPANY_NAME_TAKEN")).toBe("auth.errorCompanyTaken");
    expect(googleReturnNotice("COMPANY_NAME_REQUIRED")).toBe("auth.errorCompanyRequired");
  });

  it("shows nothing for an address it does not know — no text comes from the URL", () => {
    expect(googleReturnNotice(undefined)).toBeNull();
    expect(googleReturnNotice("<b>anything</b>")).toBeNull();
  });
});

// The fault of 2026-12-28: the Google button sent nothing, the server filled
// the blank with Basic, and nothing failed. These read the source, so that a
// later edit cannot quietly put the blank back.
describe("the tab decides the account — for Google as for the form", () => {
  const form = source("../components/osi/AuthForm.tsx");
  const auth = source("../server/auth.ts");

  it("the sign-up page's Google button asks for a sign-up and sends the tab", () => {
    expect(form).toContain("requestSignUp: true");
    expect(form).toContain("additionalData: googleSignupData(accountType, companyName)");
  });

  it("no Google call in the form goes out without saying where a refusal lands", () => {
    const calls = form.match(/signIn\.social\(\{[^}]*\}/g) ?? [];
    expect(calls.length).toBe(2);
    for (const call of calls) expect(call).toContain("errorCallbackURL: signupPage");
  });

  it("Google never creates an account by itself: only the sign-up page asks", () => {
    expect(auth).toContain("disableImplicitSignUp: true");
  });

  it("the server checks the tab before sending to Google, and again when the account is made", () => {
    expect(auth).toMatch(/ctx\.path === "\/sign-in\/social"[\s\S]{0,400}checkedSignupIntent\(/);
    expect(auth).toMatch(
      /before: async \(newUser\)[\s\S]{0,600}getOAuthState\(\)[\s\S]{0,400}checkedSignupIntent\(state\)/,
    );
  });

  it("no comment or code says a social sign-up defaults to Basic any more", () => {
    expect(auth).not.toMatch(/default to individual/i);
  });
});
