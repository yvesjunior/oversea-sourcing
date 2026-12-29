// What a new customer account is: Basic (`individual`) or Pro
// (`organization`, with the company its workspace is named after).
//
// Chosen on the sign-up page — the two tabs — and sent by BOTH ways of
// creating an account from it: the form, and « Continuer avec Google »
// (owner, 2026-12-28: "there is a tab to choose either basic or pro,
// depending of where you are trying to create the account, the type is
// assigned"). Until that day the Google button sent nothing, and every
// Google account was made Basic whatever tab was showing.
//
// Pure: the server asks the database whether the name is free.

export type SignupIntent =
  | { accountType: "individual"; companyName: null }
  | { accountType: "organization"; companyName: string };

export type SignupIntentError = "INVALID_ACCOUNT_TYPE" | "COMPANY_NAME_REQUIRED";

export const COMPANY_NAME_MIN = 2;

/** Reads what a sign-up sent. No account type at all reads as Basic — the
 *  form's own default; anything else that is not one of ours is refused. */
export function readSignupIntent(raw: {
  accountType?: unknown;
  companyName?: unknown;
}): { ok: true; intent: SignupIntent } | { ok: false; error: SignupIntentError } {
  const accountType = raw.accountType ?? "individual";
  if (accountType === "individual") {
    return { ok: true, intent: { accountType, companyName: null } };
  }
  if (accountType !== "organization") return { ok: false, error: "INVALID_ACCOUNT_TYPE" };
  const companyName = typeof raw.companyName === "string" ? raw.companyName.trim() : "";
  if (companyName.length < COMPANY_NAME_MIN) return { ok: false, error: "COMPANY_NAME_REQUIRED" };
  return { ok: true, intent: { accountType, companyName } };
}

/** What « Continuer avec Google » sends from the sign-up page, for the tab
 *  that is showing. Rides the Google round-trip and comes back with it. */
export function googleSignupData(
  accountType: "individual" | "organization",
  companyName: string,
): { accountType: "individual" | "organization"; companyName?: string } {
  return accountType === "organization"
    ? { accountType, companyName: companyName.trim() }
    : { accountType };
}

/** Why Google sent the person back to the sign-up page, as a label key —
 *  or null when the address carries nothing we know. */
export function googleReturnNotice(
  error: string | undefined,
): "auth.googleNoAccount" | "auth.errorCompanyTaken" | "auth.errorCompanyRequired" | null {
  if (!error) return null;
  if (error === "signup_disabled") return "auth.googleNoAccount";
  if (error === "COMPANY_NAME_TAKEN") return "auth.errorCompanyTaken";
  if (error === "COMPANY_NAME_REQUIRED") return "auth.errorCompanyRequired";
  return null;
}
