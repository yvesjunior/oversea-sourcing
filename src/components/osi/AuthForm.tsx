import { useState, type FormEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TermsAcceptance, type TermsState } from "@/components/osi/TermsAcceptance";
import { resolveLanguage } from "@/i18n/config";
import { encodeAcceptances } from "@/lib/legal";
import type { OwedDocuments } from "@/lib/legal-fns";
import { HONEYPOT_FIELD } from "@/lib/signup-guard";
import { COMPANY_NAME_MIN, googleReturnNotice, googleSignupData } from "@/lib/signup-intent";
import { authClient } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46a5.53 5.53 0 0 1-2.4 3.63v3h3.87c2.27-2.09 3.57-5.17 3.57-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.97 11.97 0 0 0 1.28 6.63l3.99 3.09C6.22 6.87 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

/** Only allow internal targets — never redirect off-site after auth. */
function safeRedirect(target: string | undefined): string {
  return target && target.startsWith("/") && !target.startsWith("//") ? target : "/";
}

export function AuthForm({
  mode,
  googleEnabled,
  redirect,
  quickLoginEnabled = false,
  terms,
  googleError,
}: {
  mode: "signin" | "signup";
  /** Sign-up only: the documents a new account must read and accept, with
   *  their text (2026-12-28). Empty while none is published. */
  terms?: OwedDocuments;
  googleEnabled: boolean;
  /** Sign-up only: why Google sent the person back here (`?error=`) — no
   *  account for that address yet, or a company name that cannot be used. */
  googleError?: string | undefined;
  redirect?: string | undefined;
  /** Runtime opt-in (SHOW_TEST_LOGIN) — dev builds always show the box. */
  quickLoginEnabled?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState("");
  // Back from Google with a company-name problem: the person was on the Pro
  // tab — show it again, the round-trip forgot it.
  const returnNotice = mode === "signup" ? googleReturnNotice(googleError) : null;
  const [accountType, setAccountType] = useState<"individual" | "organization">(
    returnNotice && returnNotice !== "auth.googleNoAccount" ? "organization" : "individual",
  );
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    returnNotice && returnNotice !== "auth.googleNoAccount" ? t(returnNotice) : null,
  );
  const [verifyNotice, setVerifyNotice] = useState(false);
  // Honeypot: hidden from people, irresistible to form-filling bots. Server
  // rejects any signup that arrives with it set (src/server/signup-guard.ts).
  const [honeypot, setHoneypot] = useState("");
  const [pending, setPending] = useState(false);
  const target = safeRedirect(redirect);
  // Read and accept: the account is not created until every document has
  // been scrolled to its end and the box ticked. The server checks the same
  // thing (src/server/auth.ts) — this only keeps the button honest.
  const owed = mode === "signup" ? (terms?.owed ?? []) : [];
  const [termsState, setTermsState] = useState<TermsState>({ read: false, accepted: false });
  const termsMissing = owed.length > 0 && !(termsState.read && termsState.accepted);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (mode === "signup" && termsMissing) {
      setError(t("legal.accept.required"));
      return;
    }
    setPending(true);
    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({
              email,
              password,
              name,
              locale: i18n.language,
              // The signup fork: consumed by the user-create hook to
              // provision the right workspace (organisation → company
              // workspace, no personal one).
              accountType,
              ...(accountType === "organization" ? { companyName: companyName.trim() } : {}),
              // Passed through to the server hook, not stored on the user.
              [HONEYPOT_FIELD]: honeypot,
              // What was read and accepted, document by document and at the
              // version displayed — checked and recorded by the server.
              ...(owed.length > 0
                ? { legalAccepted: encodeAcceptances(owed), legalRead: termsState.read }
                : {}),
            } as Parameters<typeof authClient.signUp.email>[0]);
      if (result.error) {
        const code = result.error.code ?? "";
        const message = result.error.message ?? "";
        if (message.includes("TERMS_NOT_ACCEPTED")) {
          // A version was published while this form was open, or the first
          // one was: reload what is owed now and ask again.
          setTermsState({ read: false, accepted: false });
          setError(t("legal.accept.outdated"));
          await router.invalidate();
          return;
        }
        setError(
          result.error.status === 429
            ? t("auth.errorRateLimit")
            : code.includes("EMAIL_NOT_VERIFIED")
              ? // Enforcement (2026-08-28): the blocked attempt just re-sent
                // the verification email — tell the user to go click it.
                t("auth.errorUnverified")
              : message.includes("COMPANY_NAME_TAKEN")
                ? t("auth.errorCompanyTaken")
                : message.includes("COMPANY_NAME_REQUIRED")
                  ? t("auth.errorCompanyRequired")
                  : code.includes("ALREADY_EXISTS")
                    ? t("auth.errorExists")
                    : code.includes("INVALID") || result.error.status === 401
                      ? t("auth.errorInvalid")
                      : t("auth.errorGeneric"),
        );
        return;
      }
      if (mode === "signup") {
        // requireEmailVerification (2026-08-28): a fresh signup has no usable
        // session until the emailed link is clicked — don't navigate into the
        // auth gate, say what to do next.
        setVerifyNotice(true);
        return;
      }
      await router.invalidate();
      await router.navigate({ to: target });
    } catch {
      setError(t("auth.errorGeneric"));
    } finally {
      setPending(false);
    }
  };

  // « Continuer avec Google ». From the sign-up page it CREATES the account
  // the tab describes (owner, 2026-12-28): Basic, or Pro with its company
  // name — the same two things the form sends. From the sign-in page it only
  // signs in: an address with no account is sent to the sign-up page, where
  // there is a tab to choose from.
  const onGoogle = async () => {
    setError(null);
    const signupPage = `/signup${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}`;
    if (mode === "signin") {
      void authClient.signIn.social({
        provider: "google",
        callbackURL: target,
        errorCallbackURL: signupPage,
      });
      return;
    }
    if (accountType === "organization" && companyName.trim().length < COMPANY_NAME_MIN) {
      setError(t("auth.errorCompanyRequired"));
      return;
    }
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: target,
      errorCallbackURL: signupPage,
      requestSignUp: true,
      additionalData: googleSignupData(accountType, companyName),
    });
    if (result.error) {
      const message = result.error.message ?? "";
      setError(
        message.includes("COMPANY_NAME_TAKEN")
          ? t("auth.errorCompanyTaken")
          : message.includes("COMPANY_NAME_REQUIRED")
            ? t("auth.errorCompanyRequired")
            : t("auth.errorGeneric"),
      );
    }
  };

  // Connection facilitator: one-click sign-in as any seeded demo account.
  // Always on in dev builds; elsewhere only when SHOW_TEST_LOGIN=true is set
  // (test phases) — see getAuthConfigFn.
  const showQuickLogin = import.meta.env.DEV || quickLoginEnabled;
  const quickLogin = async (demoEmail: string) => {
    setError(null);
    setPending(true);
    try {
      const result = await authClient.signIn.email({
        email: demoEmail,
        password: "osi-demo-1234",
      });
      if (result.error) {
        setError(
          result.error.status === 429
            ? t("auth.errorRateLimit")
            : (result.error.code ?? "").includes("EMAIL_NOT_VERIFIED")
              ? t("auth.errorUnverified")
              : t("auth.errorGeneric"),
        );
        return;
      }
      await router.invalidate();
      await router.navigate({ to: target });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="card-surface w-full max-w-md p-8">
      <div className="text-center">
        <span className="font-display text-3xl font-extrabold tracking-tight text-gradient-gold">
          OSI
        </span>
        <h1 className="mt-4 font-display text-xl font-semibold">
          {t(mode === "signin" ? "auth.signinTitle" : "auth.signupTitle")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(mode === "signin" ? "auth.signinSubtitle" : "auth.signupSubtitle")}
        </p>
      </div>

      {returnNotice === "auth.googleNoAccount" && (
        <p role="status" className="mt-6 rounded-lg bg-muted p-3 text-sm text-foreground">
          {t("auth.googleNoAccount")}
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {mode === "signup" && (
          // Not `display:none` — some bots skip hidden inputs. Kept in the
          // layout but visually removed, off the tab order, and hidden from
          // assistive tech so no person can reach or read it.
          <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="company-website">Company website</label>
            <input
              id="company-website"
              name={HONEYPOT_FIELD}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>
        )}
        {mode === "signup" && (
          <>
            {/* The account-type fork (owner, 2026-08-26): individual OR
                organisation, chosen AT signup — an organisation gets a
                company workspace and no personal one. */}
            <div className="space-y-1.5">
              <Label>{t("auth.accountType")}</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["individual", "organization"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={accountType === type}
                    onClick={() => setAccountType(type)}
                    className={
                      accountType === type
                        ? "rounded-lg border border-transparent bg-gold-gradient px-3 py-2.5 text-sm font-semibold text-gold-foreground shadow-gold"
                        : "rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    }
                  >
                    {t(`auth.accountTypes.${type}`)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {t(`auth.accountTypeHints.${accountType}`)}
              </p>
            </div>
            {accountType === "organization" && (
              <div className="space-y-1.5">
                <Label htmlFor="company-name">{t("auth.companyName")}</Label>
                <Input
                  id="company-name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={t("auth.companyNamePlaceholder")}
                  autoComplete="organization"
                  minLength={2}
                  required
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="name">{t("auth.name")}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("auth.namePlaceholder")}
                autoComplete="name"
                required
              />
            </div>
          </>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="henrik@entreprise.com"
            autoComplete="email"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("auth.password")}</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
          {mode === "signup" && (
            <p className="text-xs text-muted-foreground">{t("auth.passwordHint")}</p>
          )}
          {mode === "signin" && (
            <Link
              to="/mot-de-passe-oublie"
              className="text-xs text-muted-foreground underline-offset-2 hover:text-gold hover:underline"
            >
              {t("auth.forgotPassword")}
            </Link>
          )}
        </div>

        {mode === "signup" && terms && owed.length > 0 && (
          <TermsAcceptance
            // A new version is another text: what was read is forgotten.
            key={encodeAcceptances(owed)}
            documents={terms.documents}
            lang={resolveLanguage(i18n.language)}
            value={termsState}
            onChange={setTermsState}
          />
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
        {verifyNotice && (
          <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
            {t("auth.signupVerifyNotice")}
          </p>
        )}

        <Button
          type="submit"
          variant="gold"
          size="lg"
          className="w-full"
          disabled={pending || (mode === "signup" && termsMissing)}
        >
          {pending
            ? t("auth.loading")
            : t(mode === "signin" ? "auth.submitSignin" : "auth.submitSignup")}
        </Button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {t("auth.or")}
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => void onGoogle()}
          >
            <GoogleIcon /> {t("auth.google")}
          </Button>
          {mode === "signup" && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {t("auth.googleCreates", { type: t(`auth.accountTypes.${accountType}`) })}
            </p>
          )}
        </>
      )}

      {showQuickLogin && mode === "signin" && (
        <div className="mt-6 rounded-xl border border-dashed border-border p-4">
          <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Connexion rapide — test
          </p>
          {/* Grouped by population (2026-08-26): the internal OSI org's
              staff, then the customer accounts — including the seeded fake
              organisation (Camille owner / Marc buyer, same demo password). */}
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Interne OSI
          </p>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {["owner", "manager", "accountant"].map((compte) => (
              <Button
                key={compte}
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => void quickLogin(`${compte}@osi.dev`)}
                className="capitalize"
              >
                {compte}
              </Button>
            ))}
          </div>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Clients
          </p>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {[
              { label: "Buyer (indiv.)", email: "buyer@osi.dev" },
              { label: "Camille (org)", email: "camille@atelier-boreal.dev" },
              { label: "Marc (org)", email: "marc@atelier-boreal.dev" },
            ].map((compte) => (
              <Button
                key={compte.email}
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => void quickLogin(compte.email)}
              >
                {compte.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t(mode === "signin" ? "auth.noAccount" : "auth.haveAccount")}{" "}
        {mode === "signin" ? (
          <Link
            to="/signup"
            search={{ redirect }}
            className="font-semibold text-gold hover:underline"
          >
            {t("auth.signupLink")}
          </Link>
        ) : (
          <Link
            to="/login"
            search={{ redirect }}
            className="font-semibold text-gold hover:underline"
          >
            {t("auth.signinLink")}
          </Link>
        )}
      </p>
    </div>
  );
}
