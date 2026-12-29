import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { AuthForm } from "@/components/osi/AuthForm";
import { getSignupTermsFn } from "@/lib/legal-fns";
import { getAuthConfigFn } from "@/lib/session-fns";

const searchSchema = z.object({
  redirect: z.string().optional(),
  /** Set by the Google round-trip when it could not create or find the
   *  account (src/server/auth.ts): shown on the form, nothing else. */
  error: z.string().optional(),
});

export const Route = createFileRoute("/signup")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.session) {
      throw redirect({ to: search.redirect ?? "/" });
    }
  },
  loader: async () => {
    // What a new account must read and accept (2026-12-28) rides with the
    // page: the form cannot be submitted without it, so it must not be a
    // second request that may fail after the form is filled.
    const [config, terms] = await Promise.all([
      getAuthConfigFn(),
      getSignupTermsFn({ data: { audience: "buyer" } }),
    ]);
    return { ...config, terms };
  },
  head: () => ({
    meta: [{ title: "Créer un compte | OSI" }, { name: "robots", content: "noindex" }],
  }),
  component: SignupPage,
});

function SignupPage() {
  const { googleEnabled, terms } = Route.useLoaderData();
  const { redirect: target, error } = Route.useSearch();
  return (
    <AuthForm
      mode="signup"
      googleEnabled={googleEnabled}
      googleError={error}
      redirect={target}
      terms={terms}
    />
  );
}
