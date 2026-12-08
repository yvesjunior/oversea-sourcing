-- The trial plan of an organisation account is shown as « Essai Pro » (owner,
-- 2026-12-07), now that the account type itself reads Pro (0068). Only the
-- name moves: the code `org_trial` and the id `plan-org-trial` stay, because
-- the signup looks this plan up by its code (`src/server/auth.ts`).
UPDATE "plan" SET "name" = 'Essai Pro' WHERE "code" = 'org_trial';
