// A new customer's workspace — the one place it is made.
//
// Called when a buyer account comes to exist: by the sign-up hook
// (src/server/auth.ts), for every route including Google's, and by
// `openBuyerSpace` (src/server/buyer-space.ts) when a supplier's person
// decides to buy too (2026-12-28). One function, so that the second door
// cannot forget what the first one learnt — the subscription row above all.

import { eq } from "drizzle-orm";
import { db } from "@/database";
import * as schema from "@/database/schema";
import { logAudit } from "@/server/audit";

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "workspace"
  );
}

/** Is this company name already an organisation's? Names are unique among
 *  company and internal workspaces (owner, 2026-08-26); the partial unique
 *  index (migration 0025) is the race-proof backstop. */
export async function companyNameTaken(companyName: string): Promise<boolean> {
  const taken = await db.query.organization.findFirst({
    where: (fields, { and, inArray, sql }) =>
      and(
        inArray(fields.type, ["enterprise", "internal"]),
        sql`lower(${fields.name}) = ${companyName.trim().toLowerCase()}`,
      ),
  });
  return !!taken;
}

/**
 * ONE workspace per account (owner, 2026-08-26): a company workspace named
 * after the company for an organisation, a personal one otherwise — with its
 * owner's membership and its trial plan. Returns the workspace's id.
 */
export async function provisionWorkspace(
  owner: { id: string; name: string; email: string },
  intent: { organisation: boolean; companyName: string | null },
): Promise<string> {
  const isOrganisation = intent.organisation && !!intent.companyName?.trim();
  const orgId = crypto.randomUUID();
  const suffix = orgId.slice(0, 6);
  const mailbox = owner.email.split("@")[0];
  const workspaceName = isOrganisation
    ? intent.companyName!.trim().slice(0, 80)
    : owner.name || mailbox || "Workspace";
  await db.insert(schema.organization).values({
    id: orgId,
    name: workspaceName,
    slug: `${slugify(isOrganisation ? workspaceName : (mailbox ?? "workspace"))}-${suffix}`,
    type: isOrganisation ? "enterprise" : "individual",
    createdAt: new Date(),
  });
  await db.insert(schema.member).values({
    id: crypto.randomUUID(),
    organizationId: orgId,
    userId: owner.id,
    role: "owner",
    createdAt: new Date(),
  });
  await logAudit({
    actorId: owner.id,
    actorName: owner.name,
    organizationId: orgId,
    organizationName: workspaceName,
    action: "account.created",
    target: owner.email,
    detail: { accountType: isOrganisation ? "organization" : "individual" },
  });
  // Put the new workspace on its trial plan. Without this the workspace has
  // no subscription, resolvePlan falls back to the env defaults, and the
  // daily quota is silently UNLIMITED — the migration only seeded
  // subscriptions for workspaces that existed when it ran. Organisations
  // start on org_trial; the free fallback keeps a missing row from silently
  // unlimiting anyone.
  const planCode = isOrganisation ? "org_trial" : "free";
  const trialPlan =
    (await db.query.plan.findFirst({ where: eq(schema.plan.code, planCode) })) ??
    (await db.query.plan.findFirst({ where: eq(schema.plan.code, "free") }));
  if (trialPlan) {
    await db
      .insert(schema.subscription)
      .values({
        id: crypto.randomUUID(),
        organizationId: orgId,
        planId: trialPlan.id,
        status: "active",
      })
      .onConflictDoNothing({ target: schema.subscription.organizationId });
  }
  return orgId;
}
