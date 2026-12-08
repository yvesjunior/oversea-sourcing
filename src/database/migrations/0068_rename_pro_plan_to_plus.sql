-- The individual paid plan "Pro" becomes "Plus" (owner, 2026-12-07). The two
-- account types are now shown as Basic (individual) and Pro (organization), so
-- a Basic account on a plan called Pro read as a contradiction. The name, the
-- code and the id move together: nothing in the code looks this plan up by
-- code or id, but staff read the code on the Abonnements screen.
--
-- One statement, on purpose: `subscription.plan_id` references `plan.id` with
-- no ON UPDATE CASCADE, and that check runs at the end of the statement — by
-- then the subscriptions already point at the new id.
WITH renamed AS (
  UPDATE "plan"
  SET "id" = 'plan-plus', "code" = 'plus', "name" = 'Plus'
  WHERE "code" = 'pro'
  RETURNING 1
)
UPDATE "subscription" SET "plan_id" = 'plan-plus' WHERE "plan_id" = 'plan-pro';
