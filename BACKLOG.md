# OSI — Backlog

> **What is done, in progress, and still open.** Everything else — what the
> product is, how a request flows, the data model, architecture, infrastructure
> and configuration — lives in [the README](README.md), which is the single
> reference for the project.
>
> Living document. **Updated in the same commit as every prod push.**

## Status at a glance

| Epic | Scope | State |
| --- | --- | --- |
| **E0** Dev foundations | Postgres, Drizzle, pg-boss, seed | ✅ done |
| **E1** Auth & users | better-auth, signup, guards, verification, reset, **2FA (2026-08-27)**, **verification ENFORCED (2026-08-28)** | ✅ done |
| **E2** Workspaces & tenancy | Roles, invitations, team UI | ✅ Phase B (2026-08-23) + audit journal (2026-08-27); invites are organisation-only; **the platform workspace holds no customer data and cannot be deleted (2026-08-29)** |
| **E12** Plans & quotas | Full ladder, seats, trial cap, Abonnements | 🟡 **soumissions gated by plan (2026-09-14, migration 0044)**; billing provider open |
| **E3** Request core loop | Pipeline, criteria, attachments, dossier | ✅ done |
| **E4** Supplier data | **Web research**, dedup, directory, sources admin | 🟡 **ADR-001 pivot (2026-08-26) → Phase S**; directory is staff-only and buyers see what they are LINKED to (2026-08-29); import/merge open |
| **E5** Matching & scoring | Criteria-aware v1 + breakdown | 🟡 **a grade code now ranks rather than gates (2026-10-11, prod 3026)**; the "32 criteria" + comparison view open |
| **E6** Facilitation | ~~Engagements~~ → **soumissions → dossier de transaction → contrats** | 🟡 **P1-P6 LIVE on prod** (P1-P5 2026-08-29, P6 signatures deploy #26) per [ADR-001 Part II](README.md#adr-001-part-ii); **P7 commandes is next**; old task list RETIRED |
| **E7** Reports | Printable report + PDF export | 🟡 the `document` table exists since 2026-09-12 (P8 slice 1) — the stored PDF report itself is still open |
| **E8** Transactions | Milestones, tracking, paiements | 🔵 **folded into Phase P** by ADR-002 (the `deal` spine); standalone sketch retired |
| **E9** Notifications | In-app + email | 🟡 bell, emitters, **prefs (2026-08-26)** live; Phase P types (`quote_received`, `contract_to_sign`, `contract_signed`) + staff alert on `quotes.requested` (2026-09-07) live; **the bell alerts (2026-09-14)** — count badge, 30 s poll, chime, per-browser mute |
| **E10** Admin surfaces | Verification, imports, ops queue | 🟡 **verification LIVE (S5b/S5c, 2026-08-26)**; imports/ops queue placeholders |
| **R** Custom staff roles | Roles as data + the matrix | ✅ **BUILT 2026-08-29** (migration 0039) — create/delete roles, dynamic matrix, `requests.all` |
| **E13** V6 architecture | Supplier portal · KPI #2 · Partner Hub · Decision Pack | 🔵 **NEW 2026-10-21** — scope opened by the V6 document; diagrams validated 2026-11-14; **34 tasks in seven slices — [Phase V](#phase-v--the-v6-parcours-task-by-task-e13--written-2026-11-14)**; **V01, V02, V04–V11 built 2026-11-14** (settings, contacts, states, fork + shortlist, RFQ batch, window closing, typed answer time + channel, KPI #2 v1, the Decision Pack record, the release queue); V01–V11 **live on prod — V01–V09 since deploy #45 (2026-11-14), V10–V11 since deploy #47 (2026-11-18) — with the pack-flow switch OFF**; **V12–V14 built 2026-11-18** (the buyer's pack page, choosing from it, automatic release built and switched off + the review report) — **slice 1 (V04–V14) is complete** — **live on prod since deploy #48 (2026-11-18), pack flow off, release manual**; **V18–V20 built 2026-11-18** (the clarification, behind `AI_CHAT`, off; the cahier des charges and the KPI profile as versioned records; the buyer's validation before any search, behind `flow.spec_validation`, ON by default) — **slice 3 complete**; **V03 and V15–V17 built 2026-11-18** (external accounts: a supplier is not a customer; the RFQ link that creates a supplier account; the portal where they answer, decline and attach; what suppliers are told and the response funnel) — **slice 2 complete**; **V21–V23 built 2026-11-18** (partners and their adapter; cases opened on an offer and the figures partners add to it; the Partner Hub where a partner's person answers) — **V15–V23 and V03 live on prod since deploy #49 (2026-11-18)**; **V24 built 2026-11-19** (KPI #2 on landed cost per unit, stored exchange rates) — **slice 4 complete**; **V25–V31 built 2026-11-19 — slice 5 (execution) complete** (the Transaction Room: one dossier, four readers; a supplier signs in the portal, behind a setting that is OFF; milestones and proofs — the dossier now moves from contracts to delivered; inspection by the partner and conformity issues; transport and customs by the logistics partners; the buyer confirms reception; staff close and the platform remembers) — **V24–V31 live on prod since deploy #50 (2026-11-19)**; **`AI_CHAT` switched on in prod at that deploy (owner), D16 still unmeasured**. **What is left of Phase V is slice 6 (V32–V34), behind the legal gate** |
| **E11** Settings | Profile, sourcing rules | 🟡 Paramètres + notification prefs live; **password / 2FA / theme / rename (2026-08-27)** live; buyer Abonnement self-service waits for billing |
| **A** Accounts on both sides · a party's contract | One address for both portals, the switch, a supplier opens a buyer space; `party_contract` | ✅ **LIVE on prod since deploy #60 (2026-12-28)** (migration 0072) — owner's list, priorities 3 and 5; never used on prod yet (no supplier account, no dossier) |
| **C** Company details at contract time | Both companies' details before an order contract is signed; supplier's « Mon entreprise »; staff entry | ✅ **BUILT 2026-12-28** (migration 0073) — owner's list, priority 4, as the owner defined it: nothing at sign-up, no approval, no documents. ✅ **LIVE on prod since deploy #62 (2026-12-28)**; never used on prod yet (no dossier, no contract) |
| **F** OSI's commission | Grid by transaction amount, two switches (method, base), units ordered on the dossier, fee statement for buyer and staff, numbered invoice PDF, the finance page | ✅ **LIVE on prod since deploy #64 (2026-12-28)** (migration 0074) — owner's list, priority 7; calculates and invoices, moves no money; taxes, payment tracking and brokers' share not built |
| **L** Legal & consent | Legal pages, read-and-accept, editor, cookie notice, headers | 🟡 **lot 1 BUILT 2026-12-28** (migration 0070) — the texts are placeholders until counsel's are published from Documents légaux; nothing is asked of anyone before that |

**MVP1 = E0–E7 + E10.** Definition of done **restated 2026-08-29 by ADR-002**
(the old one — *"clicks Engager, ops sees it in the queue, the buyer sees
'connected'"* — is retired with the E6 sketch): a real buyer signs up, submits a
real need, gets a real Top-N, **OSI solicits quotes, the buyer accepts one, the
required contracts are signed by every mandatory party, and the commande is
tracked to delivery** — with the PDF report available throughout.

## Resume here (last session: 2026-09-13/14 — docs consolidation, the soumissions plan gate)

### START HERE — handoff, 2026-09-14 (read this first)

**Prod = `8726a63` (deploy #64, 2026-12-28) — OSI's commission: the grid, the
fee statement on the dossier, the numbered invoice.** `main` and prod are
level, bar the commit that records this. Migration **0074** is the last.
Before it: `c1f4de6` (deploy #63, same day) — a Google sign-up creates the
account of the Basic / Pro tab (no migration); `fd1bb14` (deploy #62, same day) — company details from both
parties before an order contract is signed (migration 0073:
`supplier_profile`, and the signatory's name and title on
`organization_profile`); `6382e56` (deploy #61, same day) — one person, one side: the buyer
never acts for the supplier on their own request or dossier; `14a36d8`
(deploy #60, same day) — one address for both portals, and a party's own
contract; `c53064d` (deploy #59, same day) — a supplier is a number to the
buyer until the buyer signs the mandate.

**Deploy #64 verification** — backup first (`osi-20261228-210607.sql.gz`, 31 M,
`gzip -t` clean), run from the worktree; the build check passed. After the
deploy: VM at `8726a63`; `web`, `worker`, `worker-research` recreated, running,
0 restarts, 0 error lines; **75 migrations**; `commission_bracket` and
`invoice` exist, `invoice_number_seq` exists, `deal` has its three `units_*`
columns; 0 brackets (the default grid applies: one bracket at 3 %), 0
invoices, no `fee.*` row; counts unchanged (27 requests, 13 users, 14
workspaces, 3 offers, 0 dossiers, 0 contracts); `/`, `/login`, `/signup` 200,
an unknown address 404, `/interne/finance`, `/interne/parametres`,
`/dossiers/x`, `/transactions` 307 without a session, `/api/invoice-pdf`
**401** without one; the PDF code and `pdf-lib` are in the image and load
under the container's Node 22. **Not seen on prod:** any signed-in screen —
the grid editor, a statement, an invoice. Prod has no dossier, so the first
real statement will be the first dossier a tester opens.

**Deploy #63 verification** — backup first (`osi-20261228-202141.sql.gz`, 31 M,
`gzip -t` clean), run from the worktree; the build check passed. After the
deploy: VM at `c1f4de6`; `web`, `worker`, `worker-research` recreated, running,
0 restarts, 0 error lines in the first minutes; 74 migrations; counts unchanged
(27 requests, 13 users, 14 workspaces, 3 offers, 10 Google accounts); `/`,
`/login`, `/signup` 200, an unknown path 404, `/demandes` 307. On the public
site: the sign-up page carries « Le compte sera créé en Basic. »;
`/signup?error=signup_disabled` and `?error=COMPANY_NAME_TAKEN` carry their
messages; a sign-up start for Google on the Pro tab with no company name is
answered 400 `COMPANY_NAME_REQUIRED`, and one with an account type that is
not ours 400 `INVALID_ACCOUNT_TYPE` — neither writes anything. **Not done on
prod: a real Google sign-up.** No account was created to try it.

**Deploy #62 verification** — backup first (`osi-20261228-195648.sql.gz`, 31 M,
`gzip -t` clean), run from the worktree; the build check passed. After the
deploy: VM at `fd1bb14`; `web`, `worker`, `worker-research` recreated, running,
0 restarts, 0 error lines in the first minute; 74 migrations, the
`supplier_profile` table and the two signatory columns there; counts unchanged
(27 requests, 13 users, 14 workspaces, 3 offers, 0 dossiers, 0 contracts,
0 supplier links); 0 company profiles on either side — nobody has filled one
yet; `/`, `/login`, `/signup` 200, an unknown path 404, `/demandes`,
`/parametres`, `/portail` and `/portail/entreprise` 307 to the sign-in page.
**No signed-in screen was looked at on prod**, and no contract exists there:
the rule has only ever run on the copy.

**Deploy #61 verification** — backup first (`osi-20261228-190808.sql.gz`, 31 M,
`gzip -t` clean), run from the worktree; the build check passed. After the
deploy: VM at `6382e56`; `web`, `worker`, `worker-research` recreated, running,
0 restarts, 0 error lines in the first minutes; 73 migrations; counts unchanged
(27 requests, 13 users, 14 workspaces, 3 offers, 0 dossiers, 0 contracts,
0 supplier links); `/`, `/login`, `/signup` 200, an unknown path 404,
`/demandes` and `/portail` 307, a `POST` with no session on the portal upload
route 401, a well-formed unknown invitation link 200 with « Ce lien n'est pas
valide ». **Seen in passing, older than this deploy:** an invitation link cut
shorter than 20 characters fails the input check and shows the generic error
page with a 500 instead of « lien non valide » — cosmetic, not fixed.

**Deploy #60 verification** — backup first (`osi-20261228-184822.sql.gz`, 31 M,
`gzip -t` clean), run from the worktree (the main checkout still lacks the
font package — **`npm install` there is still owed**). The build check passed
before anything reached the VM. After the deploy: VM at `14a36d8`; `web`,
`worker`, `worker-research` recreated, running, 0 restarts, 0 error lines in
the first minutes; 73 migrations, `contract.file_id` and
`contract.provided_by` there; counts unchanged (27 requests, 13 users — 12
`individual`, 1 `organization` —, 14 workspaces, 3 offers, 0 dossiers,
0 contracts, 0 supplier links); `/`, `/login`, `/signup`,
`/legal/conditions-fournisseur` 200, an unknown path 404, `/demandes`,
`/portail` and `/portail/acheteur` 307 to the sign-in page, a `POST` with no
session on either upload route 401. **Not looked at on prod:** any signed-in
screen — nobody can be signed in from here; the screens were checked on a
copy of prod the same day (below). **Nothing on prod can use either feature
yet**: there is no supplier account and no dossier.

**A Google sign-up follows the Basic / Pro tab — LIVE on prod since deploy
#63** (built 2026-12-28 after deploy #62) (owner: "why google signup land as basic, i never
asked for thst" → "there is a tab to choose either basic or pro, depending of
where you are trying to create the account, the type is assigned"). No
migration.

- **The fault** — « Continuer avec Google » sent nothing about the account,
  and the server filled the blank with Basic (commit `1fb0318`, 2026-08-26,
  the day the Basic / Pro choice was added to the form). On prod: 10 accounts
  made through Google, 10 Basic.
- **What changes** — from the sign-up page the button sends the tab and the
  company name, checked before Google and again when the account is made.
  From the sign-in page Google no longer creates an account: an unknown
  address is sent to the sign-up page with a line saying why. README, "The
  tab decides the account".
- **Checked** — types clean, lint 0 errors, 1221 tests (26 new), build check
  passed. The round-trip replayed against a copy of prod (that day's backup,
  migrated), Google's token and identity answers stubbed, nine cases: Pro tab
  → `organization` account, `enterprise` workspace named after the company,
  plan `org_trial`; Basic tab → `individual`, `free`; sign-in page + unknown
  address → `/signup?error=signup_disabled`, no account; Pro with no name →
  400 `COMPANY_NAME_REQUIRED`, not sent to Google; a name already used
  (other letter case) → 400 `COMPANY_NAME_TAKEN`; a name taken while the
  person is at Google → `/signup?error=COMPANY_NAME_TAKEN`, no account; an
  existing Pro account signs in from the sign-in page; an existing Basic
  account clicking Google on the Pro tab is signed in, unchanged, no second
  workspace; an account type that is not ours → 400. In the browser: the line
  under the button follows the tab; the two company-name errors show on the
  form without leaving the page; the two return notices; an unknown `error`
  value prints nothing.
- **Not checked** — a real Google sign-in, on any environment: there is no
  test Google account, and the stub stands in for Google's two answers only.
  **The first real Google sign-up on prod after the deploy is the real
  test.** The English strings on screen.
- **Open, for the owner** — the ten existing Google accounts stay Basic:
  there is no way in the app to turn a Basic account into a Pro one. And a
  person who reads and ticks the documents on the sign-up form, then clicks
  Google, is still asked for them again on the acceptance page (unchanged).

**OSI's commission — LIVE on prod since deploy #64** (built 2026-12-28,
owner's list, priority 7: "lets continue"; migration **0074**). The owner's four answers: the buyer and staff both read it; how a
bracket applies is a setting ("Staff choose"); the base amount too ("will be
define, if possible define for multiple option to be choose, switching in
parameter"); a statement on the dossier **and** a numbered invoice ("both").
README §1 "OSI's commission" is the description; this is the record.

- **Built.** `src/lib/commission.ts` (the rule, pure: `computeCommission`,
  `commissionBase`, `buildStatement`, `gridProblem`, `suggestUnits`),
  `src/server/commission.ts` (grid, statement, units, invoices, the finance
  overview), `src/lib/commission-fns.ts`, `src/server/invoice-pdf.ts`
  (`pdf-lib`, new dependency), `/api/invoice-pdf`, `CommissionGridEditor` on
  `/interne/parametres`, `FeeStatementCard` on `/dossiers/$id`,
  `/interne/finance` (was an empty page). Tables `commission_bracket` and
  `invoice`, sequence `invoice_number_seq`, `deal.units_ordered` (+ who and
  when). Settings `fee.method` (`whole` | `progressive`) and `fee.base`
  (`goods` | `landed`) replace `fee.rate_bps`, which nothing read.
- **The finding that shaped it.** A dossier had no amount: a unit price and a
  quantity written as a sentence. Staff now confirm the number of units on the
  dossier; without it there is no commission and the page says why.
- **Starts where it was.** Empty grid = one bracket at 3 %, method `whole`,
  base `goods`. Prod stored no `fee.rate_bps` and has 0 dossiers (read
  2026-12-28), so the migration moves nothing there.
- **Checked** (2026-12-28, on a throwaway copy of the dev database with a
  test dossier — 980,00 USD × 5 000 units, FOB, one partner figure in USD and
  one in CAD with no stored rate): types clean, lint 0 errors, **1264 tests**
  (34 new in `commission.test.ts`), `verify-build.sh` passed. In the browser,
  as the owner: the default grid shows 3 %; a three-bracket grid (5 % / 3 %
  from 50 000 / 2,5 % from 200 000) is saved, an empty or duplicate line is
  refused with its reason, the example shows 3 000 vs 4 000 on 100 000; the
  dossier shows « quantité à confirmer » with the grid, suggests 5 000 from
  « 5 000 unités »; once confirmed: whole = 122 500,00 USD on 4 900 000,
  progressive = 124 500,00, landed base = 1 005,00 × 5 000 = 5 025 000 →
  127 625,00, with the CAD line named as left out. Invoice `OSI-F-2026-0001`
  issued as a draft (OSI's details empty), its PDF read; voided with a reason;
  `0002` issued from the finance page once the details were filled — not a
  draft. As the buyer: the same statement, no staff control, own PDF 200. As
  the accountant: the finance page, no dossier link, void from the page.
  Asked of the server directly: a buyer cannot set units, issue or void;
  another workspace reads no statement and gets no invoice; a manager cannot
  issue, an accountant cannot set units; units are locked while an invoice is
  live; three simultaneous issues make one invoice; no session → 401.
  The migration's carry-over of a stored rate was run on temporary tables.
- **Not checked.** A supplier's or partner's account against the PDF route in
  the browser (no such account in the copy — the route's refusal is in the
  source test); the invoice PDF in a real PDF reader other than a render to an
  image; a company name in a non-Latin script (printed as "?" by design).
- **Open, for the owner.** The brackets themselves; whole vs progressive;
  goods vs landed; brokers' share; **taxes** (GST/QST are not calculated — the
  invoice says "before taxes"); OSI's real company details (until then every
  invoice is a draft); whether an invoice is emailed; in which currency the
  grid's thresholds are meant (today: the dossier's, number for number).
- **Relation to slice 6 (V32–V34).** This is the *fee grid* of V32 and the
  *numbered supporting document* of V34, built ahead of the legal gate on the
  owner's decision because neither is on the money path. V32's `settlement`
  record, V33's providers and "issued when the partner remits" stay behind
  the gate, untouched.

**Company details at contract time — LIVE on prod since deploy #62** (built
2026-12-28 after deploy #61; owner's list, priority 4: "Build it"; migration
**0073**). The
owner's rule: "that validation is only require when a contract is about to be
made between party for an order, all parties should provide detailed
information of their company, not needed are account creation time".

- **What it is** — nothing at sign-up. A contract that names both sides
  (purchase order, a party's own contract — not OSI's mandate) is not signed
  by anyone, on any path, until the buyer's and the supplier's companies have
  each given: legal name, company number, tax number, address, city, country,
  phone, signatory's name and title. Given once per company; nobody approves
  them; no document, no bank details. The other side reads them on the
  contract once complete.
- **Where** — customer: Paramètres › Entreprise (the tab now exists on Basic
  workspaces too; `organization_profile` + two columns). Supplier: « Mon
  entreprise » in the portal (`supplier_profile`, new). Supplier without an
  account: staff type them on the contract page.
- **Checked** — types clean, lint 0 errors, 1195 tests (34 new, incl. a
  source test that every way of recording a signature asks the rule), build
  check passed. In the browser, on a copy of prod restored from that day's
  backup and migrated to 0073, Redis on, mail silenced, test accounts: a
  Basic buyer opens her contract → both companies « À compléter », no Sign
  button, the link opens Paramètres on the Entreprise tab; the supplier's
  account sees the same, fills « Mon entreprise » (a half-filled save says
  what is missing), still cannot sign — "the other party has not provided…";
  the buyer fills hers → the supplier gets a second `contract_to_sign`, the
  Sign button appears, she signs (1/2); her second contract finds her details
  already there; staff type a supplier's details from the contract page and
  « Enregistrer la signature » appears only then; OSI's mandate shows no
  company block, the purchase order does. The server rule asked directly:
  `other_company_details` for the buyer, `company_details` for staff, and
  `signAsSupplier` refused with `own_company_details`, the line still pending.
- **Not checked** — the supplier's own signature in the portal once both are
  in (the rule and its tests cover it; not clicked); the English strings on
  screen; the emails; a non-owner member of a workspace reading "only the
  owner can enter them".
- **Open, for the owner** — the meeting list also asked for documents, bank
  details and an OSI approval ("Under Review" / "Verified"): none is built,
  by the owner's defaults of 2026-12-28. The V6 demo snapshots in dev predate
  this: signing a purchase order live will ask for both companies' details.

**One address for both portals, and a party's own contract — LIVE on prod
since deploy #60** (built 2026-12-28). The owner's list, priorities 3 and 5
("build 3 and 5"). Migration 0072 (`contract.file_id`,
`contract.provided_by` — two nullable columns, nothing to backfill). No
setting to switch: it is on. README: *One address, both sides* and *A party brings its own
contract*.

- **3 · one address, both sides.** A customer who follows an RFQ link is no
  longer refused: after the supplier terms, the supplier is attached to their
  account (`canAnswerForSupplier` — never OSI staff, never a partner). The
  top bar shows « Espace fournisseur », the portal « Espace acheteur ». A
  supplier account opens a buyer space from the portal (`/portail/acheteur`,
  Basic or Pro, client terms) — `openBuyerSpace`, the one place an account's
  type changes; the workspace comes from `provisionWorkspace`, now shared
  with the public signup.
- **5 · a party's own contract.** Type `party_contract`: the buyer (dossier
  page) or the supplier's person (portal dossier) uploads a PDF, it goes out
  **sent, with no staff review**, each side signs its own line the existing
  way, OSI is not a party. Only after the mandate is signed
  (`partyContractGate`); PDF only, 10 MB. Staff are told in the bell
  (`contract_provided`).
- **Checked** — types clean, lint 0 errors, 1150 tests (14 new, on the gate,
  the upload check and the type's rules). In the browser, on a copy of prod
  restored from that day's backup and migrated to 0072, mail silenced, with
  test accounts: a staff address on an RFQ link → refused; a customer address
  → attached after the supplier terms, the three acceptances recorded; the
  two switch buttons; the card's "after the mandate" message on a dossier not
  yet revealed and `409 mandate_first` from the endpoint; a file that is not
  a PDF → 415; a buyer's upload → contract `sent`, the buyer signs, the
  supplier reads the PDF through the portal route (200; 404 through the
  workspace route), signs → `signed` 2/2; a supplier's upload → the staff
  page, the file link, the two bell entries; a supplier account opening a
  buyer space, **once more with Redis on** (the session cache prod has) →
  lands on the dashboard, can open Demandes, keeps the portal. The copy, its
  Redis and the fixture were removed afterwards.
- **Not checked** — the English strings on screen (the key-parity tests
  pass); the emails themselves (mail was silenced: `contract_to_sign` reuses
  the existing template); an account created through Google attaching a
  supplier; a signed-in screen on prod.
- **One person, one side — LIVE on prod since deploy #61** (built 2026-12-28
  after deploy #60; owner: "Block it"). Deploy #60 left one person able to be the buyer *and*
  the supplier's person on the same dossier and sign both lines. Now, on a
  request or dossier of a workspace the account is a member of, the supplier
  side is closed to it (`onOwnSide`): RFQs, dossier, messages, milestones,
  contracts, uploads; the RFQ link itself is refused with its own message;
  the buyer's own people are neither told to sign for the supplier nor
  counted as "can sign in the portal". No migration. Checked: types, lint,
  1161 tests (11 new, incl. a source test that every supplier-side module
  reads `ownWorkspaceIds`); in the browser on a copy of prod (Redis on): a
  buyer linked to her own dossier's supplier sees in the portal only the
  *other* client's dossier; her own answers "introuvable" for the dossier,
  its contract, its file (404), an upload (404) and a proof (404), while she
  still reads and signs it as the buyer; staff see « Peut aussi signer dans
  son portail » on the other client's contract and not on hers; a link sent
  to the request's own client shows the refusal. Not seen on a screen: the
  portal's RFQ list leaving out an own request (the copy had no RFQ sent
  through a round) — that one rests on the code and the source test.
- **Guides** — the buyer guide and the staff training were updated the same
  day, after the deploy.

**Deploy #59 verification** — backup first (`osi-20261228-153001.sql.gz`, 31 M,
`gzip -t` clean). The build check failed in the main checkout before anything
reached the VM: its local `node_modules` lacks `@fontsource-variable/outfit`
(added with the fonts, never installed there) — nothing to do with the change.
The same check passed in the worktree, at the same commit, and the deploy ran
from there. **`npm install` in the main checkout is owed before the next
deploy from it.** After the deploy: VM at `c53064d`; `web`, `worker`,
`worker-research` recreated, running, 0 restarts, 0 error lines in the first
minute; 72 migrations (`request_supplier_alias` there and empty,
`deal.supplier_revealed_at` there); counts unchanged (27 requests, 13 users,
14 workspaces, 3 offers, 112 matches, 0 dossiers, 0 contracts); `/`, `/login`,
`/signup`, `/legal/confidentialite` 200, an unknown path 404, `/demandes` and
`/demandes/3039` 307 to the sign-in page. **Not looked at on prod:** a buyer's
screen — nobody can be signed in from here; what a buyer reads was checked on
a copy of prod the same day (below).

**Supplier names are hidden from buyers — LIVE on prod since deploy #59**
(built 2026-12-28, migration 0071). Owner's three decisions: the reveal is the buyer's signature
on the OSI mandate; before it the buyer reads « Fournisseur N », the country,
the verified badge, the scores and the offer's terms; an offer's files are
counted, not handed over. The buyer's identity now reaches the supplier at the
same signature, not when the dossier opens, and the purchase order can be
neither seen by the buyer nor sent by staff before it. Detail in the README,
"A supplier is a number until the buyer signs the mandate".
- **Checked in the browser on a copy of prod** (request 3039, a Free
  workspace): five numbered suppliers and no name in the page or its data on
  12 buyer pages; two offers asked, one entered by staff with a note naming
  the supplier, accepted; the email, the bell, the timeline, the journal and
  the transaction file all said « Fournisseur 2 »; the mandate text carried the
  number; sending the purchase order was refused; after the buyer signed, the
  name, its site, the purchase order and the suppliers page appeared, the four
  other suppliers stayed numbered, and both `buyer_disclosed_at` and
  `supplier_revealed_at` were set.
- **And on a copy of the demo** (request 3049, pack flow): the released pack
  showed numbers, « 1 document joint … consultable dès que vous avez signé le
  mandat OSI », no file link, and the file's address answered 404.
- **Not checked:** the supplier's portal page before and after (only the
  column); the English screens (keys present in both files, not looked at);
  a manual or in-portal signature path (same function, one path exercised).
- **Version 2 of the client and supplier terms — PUBLISHED on prod 2026-12-28**
  at the owner's request, by a script on the VM under his account (I cannot
  sign in there), after a backup (`osi-20261228-154139.sql.gz`) and a rehearsal
  on a copy. Both identities are now said to be exchanged when the buyer signs
  the mandate; the client terms gain a paragraph saying a supplier is a number
  until then. Floor set to 2 (a change of substance), which asks nothing of
  anyone today: `legal_acceptance` held 0 rows. Read afterwards:
  `/legal/conditions` and `/legal/conditions-fournisseur` show « Version 2 »
  and the new sentences, in French, and the client page in English; two
  `legal.published` audit entries. **Not looked at:** the acceptance page a
  signed-in account is sent to.
- **Version 2 of the privacy policy — PUBLISHED on prod 2026-12-28**, at the
  owner's request, same method (backup `osi-20261228-154336.sql.gz`, rehearsal
  on a copy, script under his account). One sentence changed, in its section on
  who receives what: the buyer's identity goes to the selected supplier when
  the buyer signs the mandate, and the supplier's to the buyer at the same
  moment. Floor 2; `legal_acceptance` still held 0 rows. Read afterwards:
  `/legal/confidentialite` shows « Version 2 » and the new sentence in French
  and in English; one `legal.published` audit entry. Prod now carries the two
  terms and the privacy policy at version 2, the cookies page and the legal
  notice at version 1. **Still owed in a later version:** the company's legal
  form, registration number, address and the server's location.
- **Seen in passing, not touched:** the top bar is wider than a 375 px screen
  on the request page (the page scrolls sideways by ~75 px).

**Acceptance is ON on prod since 2026-12-28** — a data change, not a deploy.
Owner: "publish the texts in prod for me". Version 1 of `terms_client`,
`terms_supplier` and `privacy` was written to `legal_version` by a script on
the VM, under the owner's account and with the note « Première publication,
faite par script à la demande du propriétaire » — this session cannot sign in
on prod, so the editor was not used; the script wrote what `publishVersion`
writes (the three rows, floor 1, three `legal.published` audit entries) and
refuses to run twice. Backup first (`osi-20261228-143347.sql.gz`, 31 M,
`gzip -t` passed), and the script rehearsed on a copy of it, where the three
pages and `/signup` were looked at in the browser. Read on
https://osi-solutions.com afterwards: the three pages show « Version 1 · en
vigueur depuis le 28 déc. 2026 » in French and English, `/signup` lists the
client terms and the privacy policy, the cookies page and the legal notice
still read « Version provisoire, non publiée », no error in `web`'s log.
**Not done on prod: an actual sign-up or acceptance.** The ten non-staff
accounts will be stopped at their next visit. Detail in "Legal pages,
read-and-accept, and the editor in the dashboard" below.

**Everything that was off on prod is ON since 2026-12-28** — a data change,
not a deploy. Owner: "please stop set prod on default on feature we build,
the idea is to have them rigth away not hide", then "Switch all on". Written
by a script on the VM under the owner's account (this session cannot sign in
on prod), each with the audit entry the product would have written; backup
first (`osi-20261228-144658.sql.gz`, 31 M, `gzip -t` passed) and the script
rehearsed on a copy of it.
- `flow.pack_enabled` **on**. `rfq.reply_to` set to
  **contact@osi-solutions.com** with it, because a batch refuses to leave
  while that is empty — the address the product already gives buyers; nobody
  confirmed in this session that the mailbox is read. The 27 existing
  requests are all `report_ready` and stay there.
- **Every plan includes supplier offers** (owner: "Yes, all plans"). Until
  then only `plan-internal` did among the plans in use (4 workspaces), so the
  pack flow reached nobody else. `plan.quotes_enabled` set to true on `free`
  and `org_trial` — 9 and 1 workspaces — with a `plan.updated` audit entry
  each; backup first (`osi-20261228-145146.sql.gz`, `gzip -t` passed),
  rehearsed on a copy where a free, a trial and an internal workspace all
  resolved to "forks to the pack flow". This sets aside, on prod, the
  2026-09-14 decision that offers are a paid feature; migration 0044 still
  applies it to a fresh database. **Side effect:** the two existing requests
  of a free and a trial workspace are on the report flow, and their buyers
  can now ask the suppliers in their report for offers themselves — real mail
  to real suppliers (Resend is live on prod).
- `contracts.supplier_signature` **on**. The reason it shipped off — whether
  a signature given in the platform by an external party is sufficient
  evidence — **has not been put to counsel**. No contract exists on prod yet.
- Cookies page and legal notice **published**, version 1. The cookies page is
  the built-in text. The legal notice is new and short: operator, contact
  address, hosting, intellectual property, governing law — no legal form,
  enterprise number or address, like the other texts.

Read afterwards: the five `/legal/*` pages show « Version 1 » in French, the
two new ones in English too; three `platform_setting` rows and five audit
entries; no error in `web`, `worker` or `worker-research`. **Not exercised on
prod: a request through the pack flow, or a supplier signing** — the settings
page was not opened either (no sign-in). `pack.release_mode` is still
`manual`, a mode and not a switch. The code defaults are unchanged (`off`).

**Deploy #58 verification** — backup first (`osi-20261228-142642.sql.gz`, 31 M,
`gzip -t` passed; uploads archive 85 B, not opened). Nothing in progress on
prod at that moment: 26 requests, all `report_ready`, no pg-boss job `created`,
`active` or `retry`; 0 `file` rows. Build gate: 1096 tests; `verify-build.sh`
run by the script (192 SSR chunks, no cycle, boot check passed). Read on the VM
afterwards: `git log` at `6985dc7`; still 71 migrations, `migrate` exited 0;
`web`, `worker`, `worker-research` recreated and up with 0 restarts and no
error line in their logs, `database` and `redis` left running; the running
build contains `deleteStoredFiles`; 26 requests, 13 users, 14 organisations,
3 quotes, 14 subscriptions — the same counts as before.
https://osi-solutions.com/, `/login`, `/signup` and `/legal/confidentialite`
answer 200, an unknown address 404, `/demandes` redirects to sign-in. **Not
exercised on prod: the deletion itself** — no workspace was destroyed there,
and prod holds no uploaded file to lose.

**Before it: `94d07b0` (deploy #57, 2026-12-28) — the legal pages,
read-and-accept and the legal editor are live, and ask nothing of anyone
yet.** Migration **0070** ran: three new
tables, all empty. **No document is published on prod**, so no sign-up form
shows a terms block and no account is stopped: the owner turns each document on
by publishing its first version from Documents légaux, with counsel's text.
Detail in "Legal pages, read-and-accept, and the editor in the dashboard" below.

**Deploy #57 verification** — backup first (`osi-20261228-140230.sql.gz`, 31 M,
`gzip -t` passed; uploads archive 85 B, not opened). Nothing in progress on
prod at that moment: 26 requests, all `report_ready`, no pg-boss job `created`,
`active` or `retry`. Before the deploy, the migration run by the real command
on a copy of that backup (70 → 71, the three `legal_*` tables). Build gate:
1096 tests; `verify-build.sh` run by the script. Read on the VM afterwards:
`git log` at `94d07b0`; 71 migrations applied; `legal_version`, `legal_draft`,
`legal_acceptance` exist with 0 rows each; `migrate` exited 0; `web`, `worker`,
`worker-research` recreated and up with 0 restarts, `database` and `redis` left
running; 26 requests, 13 users, 3 quotes, 14 subscriptions — the same counts as
before. On https://osi-solutions.com: `/`, `/login`, `/signup`, the five
`/legal/*` pages, `/sitemap.xml` and `/robots.txt` answer 200; `/legal/nope`
and `/nope/xyz` answer 404; `/demandes`, `/acceptation` and
`/interne/documents-legaux` redirect an anonymous visitor to sign-in; the six
security headers arrive through Cloudflare; the pages reference no Google font
host and the stylesheet's own font file answers 200 `font/woff2`; the legal
links are in the footer of `/` and `/signup`; `/legal/conditions` reads
« Version provisoire, non publiée »; `/signup` shows no terms block. **Not
seen on prod: the editor, the acceptance page, or any signed-in screen** — this
session cannot sign in there.

**Before it: `60fc083` (deploy #56, 2026-12-07) — the trial plan is named
« Essai Pro ».**
Migration **0069** ran: name only, code `org_trial` kept. Detail in "Account
types shown as Basic and Pro" below.

**Deploy #56 verification** — backup first (`osi-20261207-202005.sql.gz`, 31 M,
`gzip -t` passed; uploads archive 85 B, not opened). Nothing in progress on
prod at that moment: 24 requests, all `report_ready`, no pg-boss job `created`,
`active` or `retry`. Before the deploy, the migration run by the real command
on a copy of prod taken after #55. Build gate: 1060 tests; `verify-build.sh`
run by the script (182 SSR chunks, no cycle, boot check HTTP 200). Read on the
VM afterwards: `git log` at `60fc083`; 70 migrations applied (69 before); the
row `plan-org-trial` / `org_trial` reads « Essai Pro » and keeps its one
subscription, no subscription without a plan; `web`, `worker`,
`worker-research` recreated and up with 0 restarts, `database` and `redis`
left running; 24 requests, 13 users, 3 quotes, 0 deal, 14 subscriptions — the
same counts as before. https://osi-solutions.com/, `/login` and `/signup`
answer 200. **Not seen on prod: any screen that shows the plan's name** — this
session cannot sign in there.

**Before it: `da1d85f` (deploy #55, 2026-12-07) — account types read Basic and
Pro, the individual plan Pro is now Plus.** Migration **0068** ran: the plan is `plan-plus` /
`plus` / Plus. Detail in "Account types shown as Basic and Pro" below.

**Deploy #55 verification** — backup first (`osi-20261207-200134.sql.gz`, 31 M,
`gzip -t` passed; uploads archive 85 B, not opened). Nothing in progress on
prod at that moment: 24 requests, all `report_ready`, no pg-boss job `created`,
`active` or `retry`; the plan to rename held no subscription. Before the
deploy, on a copy of prod's 18:02 dump with the migration applied by the real
command (`npm run db:migrate`, twice — the second run does nothing): signup of
both account types, the plan card on Abonnements, assigning Plus to a
workspace from Clients, the buyer's Abonnement tab on Plus, and the upgrade
message on a trial account. Build gate: 1060 tests; `verify-build.sh` run by
the script (182 SSR chunks, no cycle, boot check HTTP 200). Read on the VM
afterwards: `git log` at `da1d85f`; 69 migrations applied (68 before); the plan
row reads `plan-plus` / `plus` / Plus, no subscription without a plan; `web`,
`worker`, `worker-research` recreated and up with 0 restarts, `database` and
`redis` left running; 24 requests, 13 users, 3 quotes, 0 deal, 14
subscriptions — the same counts as before the deploy.
https://osi-solutions.com/, `/login` and `/signup` answer 200, and the signup
page served by prod shows « Type de compte » Basic | Pro. **Not seen on prod:
the staff screens (Abonnements, Clients)** — this session cannot sign in there.

**Before it: `289f679` (deploy #54, 2026-12-07) — an accepted offer closes the
Top-N to soliciting.** A request with an accepted offer could still be solicited from its
Top-N; found by walking the soumission flow end to end on a copy of prod, the
same day. The walk, the fix and what it left open are in "The soumission flow,
walked end to end" below. One code change, no migration.

**Deploy #54 verification** — backup first (`osi-20261207-180240.sql.gz`, 31 M,
`gzip -t` passed; uploads archive 85 B, not opened). Nothing in progress on
prod at that moment: 23 requests, all `report_ready`, and no pg-boss job
`created`, `active` or `retry`. Build gate: 1060 tests on the same tree before
the commit; `verify-build.sh` run by the script (182 SSR chunks, no cycle, boot
check HTTP 200). Read on the VM afterwards: `git log` at `289f679`; `web`,
`worker`, `worker-research` recreated and up with 0 restarts, `database` and
`redis` left running; https://osi-solutions.com/ and `/login` answer 200; the
running bundle holds the new rule (`requestQuotes.some(` in
`.output/server/_ssr/quote-fns-*.mjs`); 23 requests, 3 quotes (all
`requested`), 0 deal. **The fix itself was not exercised on prod:** no request
there has an accepted offer, and this session cannot sign in on prod. It was
exercised in the browser on a copy of prod before the commit.

**Before it: `ad4fd6a` (deploy #53, 2026-12-07) — the supplier search works
again on `balanced` and `best`.** Every search on the `balanced` tier had returned nobody since
2026-11-20 (a tester reported it: "0 fournisseur" on each request for two
weeks) — cause and fix in "The search cap that ate the results" below.
**Requests 3036–3040 were relaunched the same day, on the owner's instruction**
("relance les"), and each now holds a Top-N: 5, 3, 5, 5 and 5 matches from 13,
3, 5, 7 and 14 candidates. Done one at a time by a script run inside prod's
`worker-research` container, with the steps of `rerunResearchFn` and no
session: the empty `succeeded` run marked `failed` (its `error` says why),
`report_ready → searching`, a `research.rerun` event, an audit row (actor
"ops script (search incident 2026-12-07)"), then the research queue. About 70 s
and $0.16–$0.19 each, $0.85 in all; five `report_ready` notifications went to
the requester, as on any relaunch. This is also the end-to-end check the two
deploys lacked: dossier state → research worker → pipeline → matches, on prod.
The script was removed from the container afterwards; it is not in the repo.

**Deploys #52 and #53 verification** — a backup before each
(`osi-20261207-140245.sql.gz` and `osi-20261207-141529.sql.gz`, 31 M each,
`gzip -t` passed; uploads archives 85 B, not opened), and no research run
`running` on prod at either moment. Build gate passed locally both times
(1052 then 1053 tests; `verify-build.sh` run by the script, boot check on the
dev database, HTTP 200). No migration. Read on the VM after #53: `git log` at
`ad4fd6a`; `web`, `worker`, `worker-research` up; https://osi-solutions.com/
answers 200. **The search itself, run inside prod's `worker-research`
container** — the deployed code and prod's key, on request 3040's brief, with
no read or write to the database: after #52, `balanced` 15 suppliers but only
through the direct-call retry (the scripted pass was cut off at `max_tokens`);
after #53, `balanced` **14 suppliers in 61 s** ($0.16) and `best` **10
suppliers in 103 s** ($0.42). The queue end to end was checked afterwards, by
the relaunch of 3036–3040 (above) — on `balanced` only; no request has run
through the queue on `best`.

**Before it: `c02e3b3` (deploy #51, 2026-12-01) — the public home page is live.**
`main` and prod are level, bar the commit that records this. The designer's prototype (`osi-new-design`, revision
`c6edf9a`) is now the anonymous face of `/`, inside the app — no separate
server. `PublicHome.tsx` + `src/landing.css` + `public/landing/` (five files,
3.3 MB, the globe film is 2.1 MB of it); `landing.*` keys in both locales;
`AppShell` renders `/` without chrome when there is no session; the `/` loader
fetches nothing for an anonymous visitor. No migration, no new route, no new
public path. **Owner's scope, same day:** home page only — the `reseau-osi`
variant ignored, and no link that leaves OSI (the fictional demo, its "Essayer
avec un exemple" links and the three government links are out; the financing
text stays, unlinked), and no pause button on the globe film: it plays on
its own, except for a visitor who asked for reduced motion or reduced data,
who keeps the still picture. **What it removes:** the anonymous request form and the
zero-value stat tiles on `/`; the form is at `/demandes` only, behind an
account. `HeroPrompt`'s `user: null` branch is now unreachable from a route
and was left in place. **Checked in dev:** French and English, 1024 px and
375 px, sign-in and sign-out switching between the two faces; 38 elements
measured against the prototype at the same width, identical. **Not verified —
the owner's to confirm:** the usage rights for the three photographs and the
globe film; the three statements about government programmes (ESSOR volet 2,
the Canada Small Business Financing Program, the CBSA's duty relief), which
come from the designer and now stand without a source link; the English text,
which is a translation written here, not the designer's. The page title is
French in both languages, like every other page title.

**Deploy #51 verification** — backup `osi-20261201-194857.sql.gz` (31 M,
`gzip -t` passed) + its uploads archive (85 B, not opened), taken at 19:48:57
local, **before** `deploy.sh` was started. Build gate passed locally (1049
tests; `verify-build.sh` run by the script, its boot check pointed at the dev
database). No migration. Read on the VM before: `git log` at `70abbdc`,
working tree clean bar untracked `.env` copies. Read after: `git log` at
`c02e3b3`; `web`, `worker`, `worker-research` up; `migrate` exited 0;
`__drizzle_migrations` still holds 68 rows; no line containing "error" in
`web`'s log since the restart. **Read on https://osi-solutions.com after:** `/`
answers 200 with the new page (title « OSI Solutions — Import-export
industriel », one `.osi-landing`, no `noindex`); its links are `#main`, `/`,
`/#methode`, `/#reseau`, `/#financement`, `/login`, `/signup` and nothing
else; the film, its poster and the three photographs answer 200 with the
byte sizes of the committed files; `/login` and `/signup` answer 200; with
the `osi-lang=en` cookie the page is served in English. **Not done on prod:**
no sign-in — the dashboard behind `/` was checked in dev only, and the page
was not opened in a browser on the live site (the film playing, the layout).
**Data, counted after only:** 19 requests, 13 users, 67 suppliers, 3 quotes
(17 requests at deploy #50; the deploy runs no migration and writes no row,
and the dump above holds the state before it).

**Before it: `70abbdc` (deploy #50, 2026-11-19)** — Phase V tasks V01–V31:
slices 1 to 5 complete. **Deploy #50 carried eight tasks and one correction: V24** (KPI #2 on landed cost; migration **0063**,
additive — two nullable columns), **V25** (the Transaction Room;
migration **0064**, additive — three tables, seven nullable or defaulted
columns), **V26** (a supplier signs in the portal; no migration; behind
`contracts.supplier_signature`, **off** by default — nothing changes until
someone switches it on, and the legal question comes first), **V27**
(milestones and proofs; migration **0065**, additive — one table, one
nullable column), **V28** (inspection and issues; migration **0066**,
additive — one table), **V29** (transport and customs; no migration),
**V30** (the buyer confirms reception; no migration) **and V31** (closing and
supplier performance; migration **0067**, additive — one table). Eight tasks
in all: **slices 4 and 5 are complete.** The one thing among them that moves
a number buyers see is V31: once a dossier is closed, its supplier's KPI #1
score carries that history on the next request. Prod had no dossier (0 deals
read after the deploy), so no score moved.
**Plus one correction: contract template version 2**
(2026-11-19, no migration): the purchase order and the mandate state the
accepted offer's amount as a unit price instead of a total, a stale draft
says so on its page, and the screens label that amount « Prix unitaire »;
see P5.
**What is left of Phase V is slice 6 — V32, V33, V34: the settlement record,
the providers, the fee's document. All three wait on the legal opinion
(README §2c: "for anything financial: do not build it yet"). Nothing else in
Phase V is open.** Deploying them changed no ranking on prod (no round, no partner
figure, no pack) and opened no dossier (prod holds no deal); what a user
should see is « Commandes » enabled in the menu, leading to an empty list —
**not opened on prod.**

**⚠ TWO THINGS DEPLOY #50 DID BESIDE THE CODE.**
(1) **`AI_CHAT` is `true` on prod (owner, 2026-11-19).** Changed in the VM's
`.env` (line 25), which is not in the repo. « Préciser avec l'assistant » and
the assistant on a draft are now offered to buyers, and each turn calls the
model of the buyer's plan — **D16: nobody has measured a turn on `balanced`
or `best`.** The owner was asked after the switch, with D16 named, and
answered « Keep it on » (2026-11-19). To go back: `AI_CHAT=false` in the VM's `.env`, then
`docker compose -f docker-compose.prod.yml up -d`.
(2) **Editing `.env` restarted Postgres.** Every service that reads
`env_file: .env` is recreated when the file changes, the database included:
its container was recreated at 20:04:13 UTC and Postgres was accepting again
at 20:04:28 — about fifteen seconds down, volume untouched. An `.env` edit
on the VM is never free; the same will happen when `AI_CHAT` is put back.

**Deploy #50 verification** — backup `osi-20261119-150219.sql.gz` (31 M) +
its uploads archive (85 B — the same size as #49's; not opened) taken at
15:02:19 local, **after `deploy.sh` had started** and while the VM was still
building the image; the `migrate` container started at 15:04:33, so the dump
predates the migrations. That order was luck, not procedure: take the backup
BEFORE starting the script. Build gate passed locally (1049 tests,
`verify-build.sh`, run again by the script). Five migrations (0063–0067).
Read on the VM before: `git log` at `dc0964b`, `AI_CHAT=false` in web and
both workers. Read after: `git log` at `70abbdc`; `web`, `worker`,
`worker-research` up; `migrate` exited 0; `__drizzle_migrations` holds 68
rows; `deal_issue` and `supplier_performance` exist; `AI_CHAT=true` in web
and worker. **Data across the deploy:** 17 requests, 13 users, 14
workspaces, 67 suppliers, 3 quotes; no deal, contract, partner or
`platform_setting` row — every setting is at its default (pack flow off,
validation on, release manual, supplier signature off). No line matching
`error` in the web log at 17 seconds of uptime. `/` answers 200 on the VM
(the script's own check) and over the tunnel.
**Not checked on prod:** no page was opened in a browser — not the
assistant that was just switched on, not « Commandes », not a dossier or a
contract (there is none); the workers' logs; the other routes #49 probed.

Deploy #49 carried eleven tasks at once — V18, V19, the search-model
fix, V20, V03, V15, V16, V17, V21, V22, V23 — and eight additive migrations
(**0055–0062**). In one line each: the assistant on a draft (behind `AI_CHAT`,
`false` on prod then, so invisible — **`true` since deploy #50**); the specification and the weights as
versioned records; searches follow the plan's model tier; the buyer validates
before any search; a supplier account type that is not a customer; the RFQ
link that creates one; the portal where suppliers answer; what they are told
and the response funnel; partners as records; cases and the figures partners
add; the Partner Hub.
**⚠ TWO THINGS CHANGED FOR EVERY BUYER ON PROD WITH DEPLOY #49.**
(1) **Validation before search (V20).** `platform_setting` holds no row on
prod, so `flow.spec_validation` is at its default, **on** (owner,
2026-11-18): a new request no longer starts its search on submit. It waits
(« À valider ») until its buyer reads the specification and presses
« Valider … et lancer la recherche ». The 17 requests already there are
untouched. To go back: `/interne/parametres` → Demandes → Validation du
cahier des charges → off.
(2) **Searches cost more.** The supplier search now uses the plan's
`model_tier` (it was stored and never read; every search ran on
`ANTHROPIC_MODEL` = `cheap`). Read on prod right after the deploy: `free`,
`internal`, `org_trial` = `balanced`; `pro`, `business`, `enterprise` =
`best`. So the next search leaves Haiku for Sonnet — the plans page prices
that at ~$0.21 a request against ~$0.06. **The tiers were NOT edited before
the deploy.** They are edited live on `/interne/plans`, no deploy needed.
**What is live but dormant:** the supplier portal and the Partner Hub change
nothing anyone sees until an RFQ is sent or a partner is created — RFQs are
only sent on the pack flow, which is OFF on prod, and prod holds no partner.
**`AI_CHAT` WAS switched on in prod at deploy #50 (owner, 2026-11-19), and
D16 was not settled first:** the clarification
honours the plan's `model_tier`, and every cost figure we have was measured
on `cheap`. Prod's plans are on `balanced` and `best` (read 2026-11-18). **Before the pack flow is switched on, `rfq.reply_to` must be set
to a mailbox someone reads.**

**Deploy #49 verification** — backup `osi-20261118-215201.sql.gz` (31 M) +
its uploads archive (85 B) taken first. Build gate passed locally (892
tests, `verify-build.sh`). Eight migrations (0055–0062), all additive. On the
VM: `git log` at `dc0964b`; `web` / `worker` / `worker-research` started
together at 02:54:59 UTC (2026-11-19), restart count 0 when read a few
minutes later; `__drizzle_migrations` 55 → 63; `partner_enrichment`,
`criterion_proposal`, `rfq_invitation`, `kpi_profile` exist. **Data unchanged
across the deploy:** 17 requests, all `report_ready`; 3 quotes, all
`requested`; 155 request events; 13 users (12 `individual`, 1
`organization`), 14 workspaces; no RFQ round, deal, decision pack or
`platform_setting` row. The new tables are empty: no partner, case,
partner invitation, `supplier_user` or `request_spec` row. Zero lines
matching `error|unhandled|fatal|failed` (case-insensitive) in the web log
and in both workers'; the pipeline worker is listening; `AI_CHAT` reads
`false` in the web container. On the VM: `/` 200; `/demandes`,
`/soumissions`, `/interne/partenaires`, `/partenaires`, `/portail` 307; the
partner invitation page with a made-up token 200. Over the tunnel: `/` 200,
`/partenaires` 307.
**Not checked on prod:** signing in; submitting a request and seeing it wait
for validation; a search on the new model tier; any page of the supplier
portal or the Partner Hub behind a session (prod has no RFQ and no partner).
Every live check of V15–V23 was done in dev (see each task below).

**Deploy #48 verification** — backup `osi-20261118-184727.sql.gz` + its
uploads archive (85 B) taken first. Build gate passed locally (690 tests).
One migration (0054, additive: `deal.decision_pack_id`, nullable, FK
`ON DELETE SET NULL`). On the VM: `git log` at `e61b229`; `web` / `worker` /
`worker-research` started together at 23:50:01 UTC, restart count 0 when
read 45 s later; `__drizzle_migrations` 54 → 55; `deal.decision_pack_id` and
its foreign key exist. **Data unchanged across the deploy:** 17 requests,
all `report_ready`; 3 quotes, all `requested`; 155 request events; no RFQ
round, no deal, no decision pack, no pack event, no `platform_setting` row.
Zero lines matching `error|unhandled|fatal|failed` (case-insensitive) in the
web log and in both workers' after the restart; the pipeline worker is
listening. Over the tunnel: origin 200; `/demandes`, `/soumissions`,
`/interne/packs` and `/interne/parametres` 307. The web container's build
carries `getPackReviewReportFn`, `pack_auto_released`, `introAutomatic`,
`packReport`, `releaseAutomatically` and `autoReleaseHold`; the worker's
source carries `releaseAutomatically` in `rfq-window.ts`.
**Not checked on prod:** signing in; the report page after its fix; the
settings page offering the two options; the buyer's pack page and the
« Ce que la revue a changé » tab (prod has no pack to show). Every live check
of V12–V14 was done in dev (see each task below).

**Deploy #47 verification** — backup `osi-20261118-153024.sql.gz` + its
uploads archive (85 B) taken first. Build gate passed locally (621 tests).
Two migrations (0052–0053), additive but for one relaxation
(`decision_pack_item.rank_shown` loses NOT NULL — on a table that was empty).
On the VM: `git log` at `b146484`; `web` / `worker` / `worker-research` all
20 s old; `__drizzle_migrations` 52 → 54; `decision_pack`,
`decision_pack_item`, `decision_pack_event` exist and are empty;
`request.unfulfilled_reason`, `decision_pack.released_at` and
`decision_pack.assigned_to` exist; `rank_shown` is nullable. **Data unchanged
across the deploy:** 17 requests, all `report_ready`; 3 quotes, all
`requested`; 155 request events; no RFQ round. Zero error lines in the web
log and in both workers' after the restart; the pipeline worker is
listening. Over the tunnel: origin 200; `/demandes`, `/soumissions` and
`/interne/packs` 307. The served bundles carry `approvePack`,
`decision_pack_event`, `packQueue` and `request_unfulfilled`.
**What prod showed about deploy #46 before this one replaced it:** three new
requests (3033–3035, created 2026-11-15) went through the pipeline to
`report_ready` on the code where status changes became conditional — the
end-to-end run the review could not make in dev. `pgboss.job` holds ten jobs
for the last five days (five `request.pipeline`, five `request.research`),
all `completed`, none retried. **One line** in the old worker logs matched
`StaleTransition|FAILED|fatal` (case-insensitive); it was counted, not read,
and the redeploy replaced the containers and their logs — so what it said is
not known.
**Not checked on prod:** signing in and opening `/interne/packs` by hand.

**Deploy #46 verification** — backup `osi-20261114-191920.sql.gz` + its
uploads archive (85 B) taken first. Build gate passed locally (573 tests).
Code-only, no migration. On the VM: `git log` at `04b5019`; `web` / `worker`
/ `worker-research` all 12 s old; `__drizzle_migrations` still 52. **Data
unchanged across the deploy:** 14 requests, all `report_ready`; 3 quotes, all
`requested`; 129 request events. Zero `__exportAll` / `TypeError` / `Error:`
lines in the web log and zero `failed` / `fatal` lines in either worker's;
the pipeline worker is listening. Over the tunnel: origin 200, `/demandes`
and `/soumissions` 307, `/api/files/<unknown id>` 401 without a session. The
web bundle carries `StaleTransitionError`, `openFileStream` and
`rfq_not_sent`, and no `getFileStream`; the worker containers' source carries
the request lock in `closeRound` and the shared-hosts list.
**Not checked on prod:** signing in; a real request through the pipeline
since status changes became conditional (it needs a research run); a
download of a file whose bytes are missing (prod holds no file at all).

**Deploy #45 verification** — backup `osi-20261114-180556.sql.gz` (31 M) + its
uploads archive (85 B) taken first. Build gate passed locally. Six migrations
(0046–0051), all additive. On the VM: `git log` at `7cfd46f`; `web` / `worker`
/ `worker-research` all 13 s old; `__drizzle_migrations` 46 → 52;
`platform_setting`, `supplier_contact`, `rfq_round`, `kpi_result` exist and
are empty; `quote.channel`, `quote.round_id`, `rfq_round.closed_at`,
`mail_outbox.reply_to`, `source_record.contact_email` exist. **Data unchanged
across the deploy:** 14 requests, all `report_ready`; 3 quotes, all
`requested`, none answered (so the `channel` backfill had nothing to set);
129 request events. Zero `__exportAll` / `TypeError` / `Error:` lines in the
web log and zero `failed` / `fatal` lines in either worker's; the pipeline
worker is listening and its round sweep has not complained. Over the tunnel:
origin 200, `/demandes`, `/soumissions` and `/interne/parametres` 307. The
served bundles carry `flow.pack_enabled`, `rfq_window_closed` and
`answered_after_close` — the new code is what is serving.
**Not checked on prod:** signing in and opening the new pages by hand — every
live check of V01–V09 was done in dev (see each task below).
**Before the pack flow can ever be switched on:** slice 1 must be complete
(V10–V13), `on` must be made selectable in the registry, and
`rfq.reply_to` must be set to a mailbox someone reads. *(2026-11-18: the
slice is complete and `on` is selectable since V14 — live since deploy #48.
The mailbox is still to set.)*

**Deploy #40 verification** — backup `osi-20260914-184919.sql.gz` (31 M) +
uploads archive taken first. Code-only. On the VM: `git log` at `8f40d1e`,
`web` / `worker` / `worker-research` all 14 s old, zero `__exportAll` /
`TypeError` lines in the web log, origin 200; inside the `web` container the
client bundle carries the bell's mute key and the server bundle
`getUnreadCountFn` — i.e. the new bell is what is serving, not a stale image.

**Deploy #39 verification** — backup `osi-20260914-183833.sql.gz` (31 M) + its
uploads archive (85 B, still the empty tar) taken first. Build gate passed
locally; on the VM: `git log` at `52cf854`, `web` / `worker` /
`worker-research` all 17 s old (the #37 check — containers AND commit, not the
exit code), `plan.quotes_enabled` present and seeded free=f · org_trial=f ·
pro=t · business=t · enterprise=t · internal=t, zero `__exportAll` /
`TypeError` lines in the web log, origin 200 and `/demandes` 307 over the
tunnel.

**What the docs became.** One document: the README holds the decision record
(§1 Part I, §2b Part II, the parcours, the standing constraints, §9 the open
questions). The separate ADR file is gone; `ADR-001 §N` / `ADR-002 §N` anchors
in code comments still mean those README parts. Everything documentation sits
at the **repo root** — `README.md`, `BACKLOG.md`, `BRIEF-portail-entreprise.md`,
`osi-decision-record.html` (source of the one published page) — plus
`archive/` with three superseded pages kept verbatim. There is no `doc/` folder
any more; the memory notes were updated to match.

**Soumissions are a paid feature (owner, 2026-09-14)** — see README *Plans &
quotas* and the E12 entry below. `plan.quotes_enabled`; `free` and `org_trial`
refuse; `requestQuotesFn` returns `plan_required`; the dossier and the
Abonnement panel say why and point at the plan change; Abonnements has the
switch. Dev-verified in the browser as Camille (Atelier Boréal, `org_trial`).

**Owner requests recorded 2026-09-14, none started** — each has an entry in
the epic it belongs to, marked *(recorded 2026-09-14)*:

- **Vendeur / rabatteur programme** — independent representatives who bring
  buyers to the platform and take a commission on the deals of the companies
  they brought; a *representative code* on the account gives OSI visibility of
  which customers each one manages. → new section **Growth** below.
- **Promotion / onboarding video** explaining to a buyer how to use the
  platform. → **Growth**.
- **Static data source with AI extraction** — staff upload any data file as a
  source, and the AI does the analysis to extract supplier records. → **E4**.
  *Design decisions still needed before code — see the entry.*
- **A customs-agent / freight-forwarder staff role** owning the logistics half
  of a dossier; the logistics steps are to be analysed and the features decided
  later. → **E10** and **P7**.

**Still waiting on the owner:** the "Marquer comme envoyée" question from the
2026-09-12 handoff below (README §9, question 7).

### Previous handoff — 2026-09-12

**Prod = `bcbd99d` (deploy #38).** `main` and prod are level.

⚠️ **Deploy #37 had to be run twice.** The first attempt lost its SSH pipe
mid-build and exited 0 anyway, leaving prod in a MIXED state: the repo pulled
and **migration 0043 applied**, while `web`/`worker` kept running the previous
build for another 18 hours. It was harmless only because 0043 is three nullable
columns old code ignores. **Do not trust `deploy.sh`'s exit code alone** —
check `docker compose ps` for container ages and compare the VM's `git log` to
what is serving. The second run finished cleanly (containers 43 s old).

**One decision is waiting on the owner, and it is small:** whether to REMOVE the
"Marquer comme envoyée" button on a quote. The owner said *"when an offer is
recorded, user received a notification, it will be by app and email … so [no]
need for marker as sent"* — but those are two different mechanisms and the
answer changes what to do:

- The **buyer notification already exists and is untouched**: recording an
  offer fires `quote_received` in-app and by email.
- The **button is outbound**: it records that OSI emailed the SUPPLIER. Its
  only purpose is that `responseHours` measures from the send rather than from
  the buyer's ask. Remove it and response time goes back to including OSI's own
  lag, which is the number ADR Part I §6 calls unscrapable.

Ask before deleting it. If the answer is "remove", the change is: drop the
button and `markQuoteSentFn`, keep `sent_at` (rows already carry it) or drop
the column too, and revert `responseHours` to `requested_at`.

**What shipped in this session (deploys #31-#35):**

1. **#31** — the empty-state button stopped being a dead end.
2. **#32** — `/interne/facilitation` deleted and greyed; it only ever listed
   requests, which `/demandes` already does for staff.
3. **#33** — **sign-ins and failed sign-ins are audited**; a missing i18n key is
   now LOUD in dev and guarded by a registry test; `quote.accepted` labelled.
4. **#34** — quotes record **why** they were declined and **whose clock** the
   response time is on (migration 0040).
5. **#35** — **P8 slice 1: Documents is live** (migration 0041) — staff read the
   buyer's need beside the offer form, attach the supplier's PDF/PNG/JPG, and it
   lists on `/documents` naming and linking both the request and the quote.
   Plus: a mistyped price can be corrected.

**Read these before touching the areas they describe:**

- **"A missing i18n key is the quietest bug here"** — four shipped in one week.
  Locale parity is useless against it; two guards now stand on it and both are
  load-bearing.
- **"The quote table: two fields that exist to protect the moat"** — and the
  four items still open on that table.
- **"P8 · Documents"** — what slice 1 does and what it deliberately leaves out.
- **"Document retention"** below.

### Previous handoff — 2026-09-07

**Prod = `380f5a5` (deploy #35, migrations 0040-0041).** One change: the research agent now
**retries a search pass that never searched**, and a collection pass in which
every source failed is recorded as `failed` instead of `succeeded`. Full story
in **"A research pass that never searched"** below — read it before touching
`src/server/ai/research.ts`, because the fix looks like a retry and is really
about a request being sealed forever.

Prod now holds **exactly one request: 3019** (`report_ready`, 5 suppliers,
Renaud's workspace). Request 3018 — the incident — was deleted at the owner's
instruction; its `source_run` row survives with `request_id` NULL, so the
audit that a collection ran on 2026-08-30 and found nobody is still there.

Nothing else changed. The tenancy rules, Phase P and Phase R notes in the
2026-08-29 handoff below are all still current.

### Previous handoff — 2026-08-29

**Prod = `75631f2` (deploy #27).** `main` is 3 commits ahead, and **none of
them changes the running app**: the deploy gate (`scripts/verify-build.sh`,
`scripts/check-bundle-cycles.mjs`, `deploy.sh` calling them) plus docs. Deploy
when convenient — there is nothing waiting that a user would see.
Rollback point for the whole day: tag `deploy-11-baseline`.

**There is now exactly ONE ADR** (consolidated 2026-09-07, owner's
instruction): [the decision record in README §1](README.md#adr-001-part-i).
It merges the former ADR-001 (supplier provisioning) as **Part I** and ADR-002
(the transaction dossier) as **Part II**, keeps only what is built or still
live, and preserves the section anchors — so the ~90 code comments citing
`ADR-001 §4`, `ADR-001 S6` or `ADR-002 §5` still resolve. **Historical
sentences below that say "ADR-002" are left alone on purpose**: ADR-002 is the
document that took those decisions, and rewriting them would falsify the record.
The two original files are in git history at `8dd740d`.

**Before writing any code, in this order:**
1. **[The decision record](README.md#adr-001-part-i)** (accepted) — Part II is the
   transaction dossier and contract centre, which is most of what shipped on
   2026-08-29. The owner-validated 16-step parcours is the artifact linked
   from it.
2. **"Contracts a next session must NOT re-derive differently"** below — the
   invariants list. It is long because it is load-bearing; skim all of it.
3. **"The prod bundle has a latent chunk cycle"** under "Things that will bite
   you" — and then actually run the build check it describes. A deploy went
   down today for exactly this.

**Deploying is `./scripts/deploy.sh`, and it now verifies itself.** It runs
`./scripts/verify-build.sh` first — production-preset build → chunk-cycle
detector → boot the result and curl it — and refuses to ship if any of the
three fails. `SKIP_VERIFY=1` bypasses it for a docs-only push. You can run the
same check any time with `npm run verify:build`.

This exists because `npm run dev` cannot see the failure it catches, and a
plain `npm run build` cannot either: that produces the Cloudflare Worker
preset, while the container forces `node-server`. Deploy #24 went down for
exactly that gap.

---

**Session ended here (2026-08-29, evening).** Everything below is current; the
next session can start at "What REMAINS" and needs no other context.

#### 1 · What this session changed, in three paragraphs

The morning was a design pass on the owner's `.docx` brief for the **Portail
entreprise B2B**; the afternoon built the first five phases of it. OSI no
longer stops at `report_ready`: a buyer picks which of their Top-N to approach,
OSI solicits them, staff record the offers, the buyer compares and accepts one,
that opens a **dossier de transaction**, and the contracts it requires are
drafted with their own text, their parties and a signature indicator. Along the
way the search was repaired (relevance became a gate, not a score component)
and both the search and the pool became bilingual.

The evening was about **who sees what**, and it found three rules that were
true in the docs and false in the code: OSI's own workspace held no customer
data only by habit (a staff owner could file a request there), the platform
workspace was **one API call from deletion** (the org plugin ships its own
`/organization/delete`, which never touched our guarded fn), and the
platform-global supplier directory was being shipped to every signed-in
browser. All three are enforced server-side now. The ops lists gained
per-account and per-period filtering, sessions open in the personal workspace,
and both databases were cleared for a cold test.

The night finished **Phase R** (staff roles are data, and the visibility they
gate became the permission key `requests.all` instead of a hardcoded role list
behind 22 call sites) and **P6** (signatures — in-platform for buyer and OSI,
manual upload for everyone else, reminders, the contract trail, and `esign.ts`
as the external-path seam), reviewed the owner's visual dossier mockup and took
the five things it gets right, removed the Économies tile as uncomputable, and
finally **gated the deploy** on the bundle check that deploy #24 had cost. One
deploy failed mid-session and prod was rolled back; see #24.

#### 2 · Deploys (all verified on prod, backup taken before each)

| # | Commit | Migrations | What |
|---|---|---|---|
| 12 | `95812c8` | — | intake form moved to `/demandes`; home became the dashboard; merged nav (15 → 20 entries) |
| 13 | `2565e64` | — | **i18n hydration fix** — language server-rendered from a cookie |
| 14 | `0508475` | 0032 | **two designs**, light/dark, switchable from the header |
| 15 | `1cccd7e` | — | a pending draft never spends money on its own |
| 16 | `cf83c39` | — | drafts expire after 1 h |
| 17 | `bf62dac` | 0033-0035 | P1 spine · **relevance gate** · English-first search + bilingual pool |
| 18 | `2374713` | 0036 | cross-language criteria (`value_en` + `translation_memory`) |
| 19 | `c149858` | 0037 | **P1 + P2 + P3** + per-request country origin |
| 20 | `754ae36` | — | **P4 · the contract centre** — `/contrats` list + fiche, derived filters, N/M indicator, `OSI-2026-0000` numbering |
| 21 | `b85c0c8` | 0038 | **P5** — contract templates (text frozen at draft time, in the request's language) + the missing-contract gap on the dossier; **timestamps pinned to one zone**, killing the hydration mismatch |
| 22 | `4b638c4` | — | staff lists **name their customer account and narrow to one**; **OSI's own workspace holds no customer data** (request creation refused there, intake form and "Mes données" tabs gone) |
| 23 | `5b90649` | — | **the platform workspace can no longer be deleted** — the org-plugin's own `POST /organization/delete` bypassed `destroyWorkspace`; guard moved into a `beforeDeleteOrganization` hook |
| 24 | `95b825a` | — | **filters on all four ops lists** (multi-account + week/month/year/custom period) · **the global supplier directory is staff-only** · the DB cleared for fresh testing. *First attempt (`77d37b0`) took prod down — see the chunk-cycle note* |
| 25 | `b7481d6` | — | **"linked supplier" widened to four traces** (matched · quoted · dealt · contract party) · **a session opens in your PERSONAL workspace** when you have one · the discovery store cleared for a cold research test |
| 56 | `60fc083` | 0069 | **The trial plan « Essai Organisation » is named « Essai Pro ».** Name only — the code `org_trial` stays, the signup looks the plan up by it. Run first on a copy of prod with the real migrate command; on prod, 70 migrations applied, the plan keeps its one subscription. Screens not seen on prod |
| 55 | `da1d85f` | 0068 | **Account types read Basic and Pro; the individual plan Pro is now Plus.** Labels on signup, Abonnements and Clients in both locales; migration 0068 renames the plan's name, code (`plus`) and id (`plan-plus`) and moves its subscriptions in one statement. Run first on a copy of prod with the real migrate command; on prod, 69 migrations applied, no subscription without a plan, the public signup page shows Basic \| Pro. Staff screens not seen on prod |
| 54 | `289f679` | — | **An accepted offer closes the Top-N to soliciting.** `requestQuotesFn` read only the quotes of the suppliers being asked, so a request already decided still took a new `requested` quote and alerted staff; the rule (`planSolicitation`) now reads every quote of the request, and the request page shows ranks and the refusal sentence once a dossier exists. Found on a copy of prod; not exercised on prod itself (no accepted offer there) |
| 53 | `ad4fd6a` | — | **The search is called directly on every tier.** `allowed_callers: ["direct"]` on `web_search_20260209`, the search's `max_tokens` 8,000 → 16,000, a pass cut off before naming anyone is a failed run (`IncompleteSearchError`); #52's budget prompt, doubled cap and retry removed. Run inside prod's research worker on request 3040's brief: `balanced` 14 suppliers in 61 s, `best` 10 in 103 s. |
| 52 | `833dcd4` | — | **The search cap no longer kills the model's search script.** Every search on `balanced` had returned nobody since deploy #49 (requests 3036–3040): `max_uses` aborts a script that asks for one search too many, with the results it had fetched. Budget stated to the model, cap doubled, direct-call retry, findings logged when they name nobody. Superseded the same day by #53, after a pass was cut off at `max_tokens` on prod. |
| 51 | `c02e3b3` | — | **The public home page.** The designer's prototype is the anonymous face of `/`, inside the app: `PublicHome.tsx`, `src/landing.css`, `public/landing/` (3.3 MB), `landing.*` keys in both locales. Home page only (the `reseau-osi` variant set aside), no link that leaves OSI, no pause button on the globe film (owner, 2026-12-01). The anonymous request form and the zero-value stat tiles leave `/`; the form is at `/demandes`, behind an account. Signed-in users keep the dashboard. Open, the owner's to confirm: usage rights for the photographs and the film; the three statements about government programmes, now without a source link. |
| 50 | `70abbdc` | 0063–0067 | **Slices 4 and 5 complete (Phase V · V24–V31), and the contracts stop calling a unit price the total.** KPI #2 on landed cost per unit, stored exchange rates · the Transaction Room · a supplier signs in the portal (`contracts.supplier_signature`, OFF) · milestones and proofs · inspection and conformity issues · transport and customs · the buyer confirms reception · staff close and the supplier's history feeds KPI #1 · contract template version 2 (« Prix unitaire convenu », no total printed), the stale-draft notice, « Prix unitaire » on the contract screens and for insurance and customs partners. **Also at this deploy, outside the repo:** `AI_CHAT` set to `true` in the VM's `.env` (owner) — D16 not settled. **Expected to be visible to today's users — not opened on prod:** the assistant on the request form and on a draft · « Commandes » enabled in the menu (prod holds no dossier) |
| 49 | `dc0964b` | 0055–0062 | **Slices 2 and 3, and slice 4 up to V23 (Phase V · V18–V20, V03, V15–V17, V21–V23) plus the search-model fix.** Recorded in the handoff above, « Deploy #49 verification »; this row was added on 2026-11-19 so the table has no gap |
| 48 | `e61b229` | 0054 | **The buyer's side of the Decision Pack, and the end of slice 1 (Phase V · V12–V14) — the pack-flow switch stays OFF, release stays MANUAL.** The buyer's pack page (ranked offers, landed-cost lines, why each rank) · choosing an offer from the pack opens the dossier, and the deal remembers its pack · automatic release, built and selected by nobody: a pack leaves at the close of its round only if the mode stored on it says so, the round brought an offer, and no person has touched it · « Ce que la revue a changé », a second tab on `/interne/packs` · wording that no longer claims a review nobody made. **Visible to today's users:** the owner can now select « Activé » (pack flow) and « Automatique » (release) in the platform settings — both left at their defaults · the fix that makes `/demandes/$id/rapport` show the report instead of the dossier (seen in dev; not checked on prod) · the label for India |
| 47 | `b146484` | 0052–0053 | **The Decision Pack and its release queue (Phase V · V10–V11) — still behind the pack-flow switch, which stays OFF.** A pending pack is built when a round closes into the review (frozen copies of the offers, computed and shown ranks, one pending pack per request) · `/interne/packs`, the desk: what waits, since when, on whose desk · approve, correct, relaunch, refuse — each locked against a concurrent decision and kept in `decision_pack_event` · a relaunch keeps the offers in hand (D5 as its default), so the ranking and the offer target span a request's rounds · a refusal tells the buyer why and the suppliers holding offers that it is closed. **Visible to today's users:** a new INTERNE entry « Decision Packs » for staff holding `deals`, showing an empty queue; « Envoi du Decision Pack » is no longer marked not-applied in the platform settings |
| 46 | `04b5019` | — | **The review of Phase V, and a download that answered nothing.** Request status changes are conditional (a buyer's cancel is no longer overwritten by the pipeline, the fork or an RFQ send) · a round on a cancelled request is always withdrawn · the research re-run is refused on the pack flow · two leaks of "the buyer sees no supplier" closed (the supplier-list count, the file download) · a marketplace's address is no longer taken for a supplier's own · three things staff could do on the pack flow against the round's rules are refused · `/api/files/:id` answers 404 when a file's bytes are missing instead of dropping the connection. Code-only |
| 45 | `7cfd46f` | 0046–0051 | **Phase V, tasks V01–V09 — the pack flow is built up to the ranked offers and SWITCHED OFF** (`flow.pack_enabled` = off, and `on` cannot be selected until slice 1 is complete). Platform settings and `/interne/parametres` · supplier contacts · the two request flows and their states · the fork and OSI's internal shortlist · RFQ rounds and the batch send · the window closing (target, deadline, early, withdrawal) · KPI #2 v1. **What changes for today's users with the switch off:** the offer form asks when the supplier answered (« Réponse reçue le ») and shows why an entry is refused; each offer shows its channel; criteria are frozen server-side once the search has answered; research keeps a supplier's contact address when it is on the supplier's own domain |
| 44 | `a520006` | — | **SendGrid removed** — Resend is the only provider. The dual dispatch existed to make the cutover safe; once Resend was proven it was a second contract (202 vs 200, two error vocabularies) guarding a path that cannot work, since the account is dead rather than dormant. Dead `SENDGRID_API_KEY` also removed from both prod `.env` files (this project and prestigelocations) |
| 43 | `f288716` | — | **email is no longer a single point of failure for ACCESS** — staff can mark an address verified and issue a real one-hour password-reset link to hand over by phone, from `/interne/utilisateurs`. Both gated on `users`, both audited. Neither weakens the rule it rescues: a human vouches instead of a link that cannot arrive, and the person still chooses their own password |
| 42 | `f387358` | 0045 | **mail is alive again, and can no longer be lost** — SendGrid's trial had ended (401 "Maximum credits exceeded", unfixable in code), so sending moved to **Resend free**, chosen by which key is set so the cutover was one line in `.env`. A refused message now lands in `mail_outbox` and the worker retries it instead of dropping it on the floor. Also **raised Happy Eyeballs' per-address timeout to 2 s** — Node's 250 ms default is shorter than this VM's connect time to every Cloudflare-fronted host, which would have made Resend fail no matter how DNS was set up, and is very likely the real cause of the 2026-08-17 Google sign-in hang |
| 41 | `73ab858` | — | **a grade code ranks the Top-N instead of emptying it** — prod request 3026 crash-looped in `searching` for 90 min; `haystackTokens` collapses separators on the supplier side, a missing grade is a half-credit `partial` on the primary row only, and an empty Top-N no longer throws. On deploy the sweep re-adopted 3026 and it ranked **Kaneka first at 75 % (`matched`)**, four alternatives at 48 % (`partial`) · **quotes expire** — one month by default, staff set the date when recording, expiry derived at read time, an expired offer cannot be accepted and the buyer re-asks from the dossier · **the bell's badge is red** · README's nightly-`pg_dump` claim corrected: backups are manual |
| 40 | `8f40d1e` | — | **the bell alerts** — count badge on the icon and in the tab title, 30 s poll of the unread count while the tab is visible, WebAudio chime when it rises, per-browser mute switch in the menu (owner request, 2026-09-14) |
| 39 | `52cf854` | 0044 | **soumissions need a paid plan** (`plan.quotes_enabled`; free and org_trial refuse, the dossier and the Abonnement panel say why, Abonnements has the switch) · **all documentation at the repo root**, the ADR folded into the README, `doc/` gone · four owner requests recorded for later |
| 38 | `bcbd99d` | — | **retention windows settled**: a loose document keeps **36 months** after losing its request and quote; an archived workspace keeps **6 years**. The recovery screen shows the customer a date, not a duration |
| 37 | `e7fff21` | 0043 | **a workspace carrying money is archived, never erased** — refused outright when a contract or deal exists, every route redirects to `/recuperation`, and its owner restores it by signing in. Makes ADR Part II §4's "signature evidence is never FK-cascaded away" true for the first time, without changing a foreign key |
| 36 | `9edf1ac` | 0042 | **document retention** — then six months after a document loses its request and quote, **raised to 36 months on 2026-09-13**, then the row, the `file` row and the bytes go; the first time `storage.deleteFile` has ever run on a user file · **asking a supplier again actually asks them again** (`declined`/`expired` reopen; the screen says created / reopened / skipped instead of "0 approached") |
| 35 | `380f5a5` | 0041 | **P8 first slice — Documents is live**: staff read the buyer's need beside the offer form, attach the supplier's PDF/PNG/JPG to the quote, and it lists on `/documents` naming AND linking both the request and the quote · **a mistyped price can be corrected** |
| 34 | `c14a011` | 0040 | **quotes record WHY they were declined** (`supplier_declined` / `no_response` / `lost`) and **whose clock the response time is on** (`sent_at`, stamped by staff) · **sign-ins and failed sign-ins are audited** |
| 33 | `b642a5b` | — | **the audit trail covers the commercial spine** (13 new actions, rows attributed to the account) · the **journal is for every user**, not only organisations · **a missing i18n key is now loud in dev** and guarded by a registry test · `quote.accepted` labelled — a buyer accepting an offer had been reading the raw code on their own dossier |
| 32 | `14597b2` | — | **/interne/facilitation deleted and greyed** — it only ever listed requests, which `/demandes` already does for staff; the staff "Voir tout" repointed there, the INTERNE nav learned to grey an entry, and its i18n keys went with it |
| 31 | `570ac3b` | — | **the empty state stopped being a dead end** — "Décrire un besoin" pointed at `/`, which stopped being the intake form on 2026-08-29; it now goes to `/demandes`, and is gone from `/demandes` itself where the form is already open above it · the **single consolidated ADR** (both parts, the runtime, the parcours) replacing two records and three diagrams |
| 30 | `615d7e0` | — | **staff are told when a buyer asks for quotes** (email + in-app, `deals` holders only, one per action) · event labels stopped printing `{{count}}` on the dashboard · the prefs panel labels its last four notification types |
| 29 | `5f6f44c` | — | **a failed research says so and offers a re-run** on `/demandes/$id` — only `failed` (a search that found nobody is an answer); `report_ready → searching` became legal so the re-run's suppliers actually reach the Top-N |
| 28 | `8b66fa5` | — | **a search pass that never searched is retried, and a pass whose every source failed is recorded `failed`** — so the `already_ran` guard stops sealing a request that never got searched (prod 3018) |
| 27 | `75631f2` | — | the **Économies tile removed** (uncomputable) · the visual dossier's wins: signature columns + Voir, breadcrumb, **Activités récentes**, **Dossiers récents as a table** with a Soumissions count · Phase P event labels |
| 26 | `918a189` | 0039 | **Phase R** — staff roles are data, and `requests.all` replaces the hardcoded visibility list · **P6** — signatures in-platform and by manual upload, reminders, the contract trail, `esign.ts` · **`backup.sh` now archives the uploads volume** |

**Deploy #27 verification** — backup `osi-20260829-202233.sql.gz` + its uploads
archive. Code-only. Prod-preset build served locally before the push; after:
`/` 200 and three gated routes 307 over the tunnel, five containers up, zero
`__exportAll` / `TypeError` lines.

**Deploy #26 verification** — backup `osi-20260829-195410.sql.gz` **plus the
first-ever `osi-files-*.tar.gz`** (85 B, a valid empty archive — prod holds no
files yet, which is exactly what it should say). Migration 0039 applied
(`platform_role` present). Prod-preset build served locally before the push;
after: `/` 200 and four gated routes 307 over the tunnel, five containers up,
zero `__exportAll` / `TypeError` lines.

**Deploy #25 verification** — backup `osi-20260829-190019.sql.gz`, code-only.
The prod-preset build was run and served locally BEFORE the push (200, no
`__exportAll`) — the check that #24 taught us. After: `/` 200 and the four
gated routes 307 over the tunnel, five containers up, zero `__exportAll` /
`TypeError` lines, and the slate still clean (0 requests · 0 suppliers ·
0 quotes · 0 contracts · 0 discovery-store records · 10 users).

**Deploy #24 verification** — backups `osi-20260829-182909.sql.gz` (pre-deploy)
and `osi-20260829-182123.sql.gz` (pre-clear). Code-only.
**The first attempt failed:** `77d37b0` built and served fine under
`vite dev`, then returned 500 `__exportAll is not a function` on every SSR
request in the container. Prod was rolled back to `42afdac` inside a few
minutes (checkout + rebuild on the VM, verified 200), then the failure was
reproduced locally with the prod preset and bisected to ONE file —
`src/routes/transactions.tsx`, where REMOVING an import flipped a pre-existing
circular chunk pair into the failing evaluation order. `95b825a` keeps that
file as it was and ships everything else. Verified after: `/` 200 and the four
gated routes 307 (auth redirect) over the tunnel, five containers up, zero
`__exportAll`/`TypeError` lines in the web log.

**Deploy #23 verification** — backup `backups/osi-20260829-180148.sql.gz`
taken first; code-only. The guard is in the deployed SERVER bundle
(`.output/server/_ssr/auth-*.mjs`) and absent from the client bundle, which is
what you want for an auth hook; the internal workspace row is intact and the
site answers 200. The endpoint itself was **not** exercised against prod: that
needs an authenticated staff session, and the only truthful probe (deleting a
throwaway internal-typed workspace) is one typo away from deleting the real
one. The behavioural evidence is the dev probe, before and after, on the same
image.

**Deploy #22 verification** — backup `backups/osi-20260829-174954.sql.gz`
taken first; code-only, no migration. Five containers up, the site answers
200 over the tunnel, and the internal workspace holds **0 requests** on prod,
so the new rule needed nothing cleaned up behind it. Prod carries ten
individual customer accounts and no enterprise one yet, which is what the
per-account filter is for once their soumissions start arriving.

**Deploy #21 verification** — backup `backups/osi-20260829-173150.sql.gz`
(31 M) taken first. Migration 0038 applied (`contract.content` present on
prod); five containers up; the public home loads over the tunnel with a clean
console; the pinned zone is in both halves of the deployed build
(`.output/server/_ssr/instant-*.mjs` and the client bundle). Data intact:
10 users · 67 suppliers · 8 requests · 0 quotes · 0 deals · 0 contracts —
prod has still not run the transaction flow, so nothing needed backfilling
with template text.

**Deploy #20 verification** — backup `backups/osi-20260829-160239.sql.gz`
(31 M) taken first. Migrate exited 0 with nothing to apply (P4 is code-only);
five containers up; `/` returns 200 over the tunnel and no error line appears
in the web log since restart. The P4 chunks are present in the deployed build
(`.output/server/_ssr/contrats-*.mjs` and `.output/public/assets/contrats-*.js`)
— worth checking that way, because the auth guard 307s an unknown route
exactly as it 307s a real one, so an HTTP probe cannot tell a shipped route
from a missing one. Data intact: 10 users · 67 suppliers · 8 requests · 0
quotes · 0 deals · 0 contracts — prod has still not run the new flow, as at
\#19.

#### 3 · What is DONE and live

**Phase P — the facilitation half, P0 through P6:**

- **P0 · shell & designs** — two designs (light/dark, server-rendered from a
  cookie, no flash), home IS the dashboard, the intake form lives on
  `/demandes`, merged 20-entry nav.
- **P1 · spine** (mig 0033) — `quote` · `deal` · `deal_event` · `contract` ·
  `contract_party` · `contract_event` + `contract_number_seq`, and the pure
  state machines in `src/lib/deal-status.ts`.
- **P2 · soumissions** — the buyer ticks suppliers on their Top-N, staff send
  and record. Per-request country origin shipped with it (mig 0037).
- **P3 · comparison & acceptance** — one transaction: quote accepted, siblings
  declined, deal opened, matches `selected`/`rejected`, timeline + audit.
- **P4 · contract centre** — `/contrats` list with five DERIVED filters and the
  N/M indicator, `/contrats/$id` fiche, parties table, `OSI-2026-0000`
  numbering.
- **P5 · templates** (mig 0038) — the two v1 contracts render their own text,
  frozen at draft time in the REQUEST's language; a missing mandatory contract
  surfaces on the dossier, visible to the buyer, actionable only by staff.
  **Template version 2 (2026-11-19, live since deploy #50):** the price is stated as a
  unit price and no total is printed — version 1 called it the total.
- **P6 · signatures** — send · sign in-platform · record an offline signature
  (optional countersigned PDF) · remind. `src/lib/signature.ts` (pure rules,
  19 tests), `src/lib/signature-fns.ts` (the only writer), `src/server/esign.ts`
  (external path only), `/api/contract-file`, the contract's own history on the
  fiche, and two notification types.

**Phase R — custom staff roles** (mig 0039): `platform_role`, a matrix column
per role with create/delete, both assignment dropdowns, and `requests.all`
replacing the hardcoded visibility list.

**The tenancy/ops wave:** OSI's own workspace refuses customer data · the
platform workspace cannot be deleted · the global supplier directory is
staff-only and "linked" means matched OR quoted OR dealt OR contract party ·
per-account (multi) + per-period filters on the four ops lists · sessions open
in the personal workspace · timestamps pinned to one zone ·
**`backup.sh` now archives the uploads volume**.

**Also fixed today:** the search relevance gate (product-first), English-first
search with a bilingual pool, cross-language criteria (mig 0036), the i18n
hydration fix, drafts that never auto-spend and expire after 1 h.

#### 3b · The visual dossier (owner's mockup, reviewed 2026-08-29)

The owner's `PORTAIL ENTREPRISE — DOSSIER VISUEL` mockup was compared against
what is built. **Most of it already matches** — the contract list's columns and
five filters, the parties-and-signatures table, the activity trail and the nav
are shipped. What it changed:

- ✅ **Adopted:** the parties table gained **Signé par** and **Date de
  signature** as columns (the two facts a signature is FOR, previously buried
  beside the status chip) and a **Voir** link on a row whose signature came
  with a document; the fiche gained a **breadcrumb**; the reminder action is
  now worded **Envoyer rappel**; the dashboard gained **Activités récentes**
  (merged from `request_event` + `deal_event` + `contract_event` — no fourth
  store, so the feed and the timeline it links to cannot disagree) and turned
  **Dossiers récents into a table** with a **Soumissions** count.
- ✂️ **Dropped:** the **Économies totales** tile — see the gaps below.
- ⏸️ **Not yet:** pagination on the contract list (matters at volume);
  **+ Nouveau contrat** (the ADR's "staff may add a contract the mapping did
  not predict" affordance — legitimate, unbuilt); *Documents associés* (P8);
  the two spend charts (P9 — there is no spend in the model at all).
- ❌ **Not adopted, and why:** the mockup's **sidebar profile card** would
  revert deploy #11, which deliberately moved it to the header menu (owner
  confirmed 2026-08-29: leave it); **Inter** as the type family — we ship
  Outfit + DM Sans, and swapping is a whole-app change, not a detail;
  **DocuSign / Adobe Sign** — no vendor (G1), and the intended successor is a
  private signing link, not a vendor; **Next.js / AWS S3** are graphic-designer
  notes already resolved in ADR-002 conflict #10. The mockup also treats
  *Actif* as a stored contract STATUS — ours derives the five filters at read
  time, which is why the indicator and the status cannot drift; do not adopt
  its vocabulary.
- ⚠️ Its *Demandes récentes* table has **Quantité** and **Date limite**
  columns. Neither exists: quantity is free text inside the structured intake
  (the buyer's own wording, deliberately not computable) and there is no
  deadline field. The table shows what the row actually knows.

#### 3c · Working rules a cold session needs on day one

**Environment.** Dev is `./scripts/dev.sh -d` → http://localhost:3010 (six
containers, same topology as prod). `./scripts/db.sh -c "…"` talks to the dev
database; add `prod` ONLY on the VM. Migrations must run INSIDE the container:
`docker compose -f docker-compose.dev.yml exec -T web npm run db:migrate` — from
the host it reports success and changes nothing.

**Quality gates before any commit:** `npx tsc --noEmit`, `npx eslint src/`,
`npm test` (355 tests as of 2026-09-13). Then the prod-preset build check at the top of this
handoff. Markdown is NOT prettier-formatted in this repo — do not reformat the
docs, it buries the diff.

**Server-fn shape.** `createServerFn().inputValidator(z…).handler()` with
server-only modules **dynamically imported INSIDE the handler** — a top-level
`@/server/**` import leaks into the client bundle. Every mutating fn re-reads
membership through `requireWorkspaceRole`; every staff-gated fn checks
`effectiveHasPermission(session, key)` and **never `user.platformRole`**.

**i18n.** Every user-facing string is a key in BOTH `fr.json` and `en.json`,
and **new keys need `docker restart osi-web-1`** or SSR renders raw keys. Check
for orphans: a key nothing renders is a key someone re-adds a feature for.

**Verify in the browser before committing**, signed in as the role that matters
— unit tests cannot see the ops half. Open a NEW tab first: the console buffer
is per tab and survives navigation, and it produced three wrong diagnoses
today. After `docker restart` of web, RELOAD the tab before calling a server fn
from the console, or a new fn reports `Invalid server function ID`.

**Deploys.** Only when the owner explicitly asks. Always: push → `./scripts/backup.sh`
→ `./scripts/deploy.sh` → verify (routes, containers, SSR log, data counts) →
write the deploy record in the SAME docs pass. Docs are a release gate here.

**Rollback, if a deploy is bad:** on the VM, `git checkout <last-good-sha>` then
`docker compose -f docker-compose.prod.yml up -d --build web`, and confirm 200
before diagnosing anything. That took ~4 minutes today.

#### 4 · What REMAINS, in order

**Phase P — P1 through P6 are DONE and live. What is left:**

1. **P7 · commandes.** Needs a new `order_milestone` table (deal_id, kind,
   status, planned_at, completed_at, note, updated_by + name snapshot) —
   designed against the screen, not guessed now. Kinds per the brief: dépôt,
   production, inspection, transport, douanes, livraison. Staff update, the
   buyer reads. Replaces the showcase constants in `src/data/osi.ts`
   (`etapesTransaction` finally dies) and rewrites `transactions.tsx`, which
   is also how item 5 below gets fixed for free.
   **Still unanswered by the owner:** who updates milestones — is every
   production update an email to OSI then a manual entry? That is the real
   cost of "no supplier access".
2. **P8 · documents — slice 1 SHIPPED (deploy #35, migration 0041), the rest
   open.** Built: the `document` table (kind `offer | other`), staff attaching
   a supplier's PDF/PNG/JPG to a quote, the `/documents` list naming and
   linking both the request and the quote, and the 36-month retention sweep
   (0042). Still open: documents hanging from a deal or a contract, the
   fuller kind vocabulary (facture, douane, B/L…), versions, and E7's stored
   PDF report. **No longer blocked:** the uploads volume has been in the
   backup since 2026-08-29.
   **Owner, 2026-08-29:** *"document will be saved in remote backend or local
   storage depending on env var, we will discuss our options later."* The seam
   already exists — `src/server/storage.ts` is an S3-shaped adapter over a
   local volume, so a remote backend is a second implementation behind the same
   four functions, chosen by env var, and no domain code changes. **The choice
   itself is not made yet**; do not pick a provider unilaterally. Note it
   interacts with the backup: an object store would make
   `osi-files-*.tar.gz` redundant, a local volume keeps it essential.
3. **P9 · paiements** (ledger, track-only) · **P10 · messages** ·
   **P11 · rapports** (the « économies » tile still cannot be computed
   honestly — no baseline price exists in the model).

**Carried over, small, none blocking:**

4. **`transactions.tsx` still shows a "Mes données" tab.** Every other surface
   lost it; this one could not, because deleting its `EmployeeTabs` import is
   exactly what broke deploy #24. P7 rewrites the page anyway.
5. **The chunk cycle is GATED, not eliminated** — `./scripts/deploy.sh` now
   refuses to ship without `./scripts/verify-build.sh` (prod-preset build →
   `check-bundle-cycles.mjs` → boot and curl). Four fix attempts are recorded
   as failures with their diagnosis, so nobody retries them blind. Eliminating
   it at source means dropping the namespace-import pattern in ~20 handlers,
   which is a real refactor and not urgent now the gate exists.
6. **`matchCount` means two different things** — platform-wide on the staff
   directory, caller-scoped on the linked list. Deliberate, but the field
   comment in `SupplierView` still describes only the first.
7. ~~**No document retention policy**~~ — **answered**: **36 months** after a
   document loses its request and quote (6 on 2026-09-12, raised 2026-09-13),
   then the row, the `file` row and the bytes go. `storage.deleteFile` is
   finally called. Account deletion answered too — see the archive rule.

#### 5 · Gaps and open questions a next session must not lose

- ✅ **The three `internal`-plan accounts are STAFF, and that is correct**
  (checked 2026-08-29): Yves Bationo is the platform **owner**, henrik bergeron
  and Renaud Lacoursiere Theroux are **managers** — each a member of the OSI
  internal workspace with a personal workspace beside it, and it is the
  personal workspace that carries the plan. **No customer holds `internal`**;
  every one of the seven customer accounts is on `free`, so nothing leaks.
  The one caveat to keep in mind rather than fix: a staff member testing the
  buyer journey in their own workspace gets unlimited requests and 10
  suppliers, so *"it worked for me"* does not prove it works for a Free
  customer, who gets 1/day, 2 lifetime and 5. Capping them would make testing
  impossible (2 lifetime requests), which is why they stay as they are.
- ~~❗ **Three prod accounts hold the `internal` PLAN**~~ — henrik bergeron,
  Renaud Lacoursiere Theroux, Yves Bationo — which is unlimited requests,
  unlimited lifetime and 10 suppliers returned, against `free`'s 1/day, 2
  lifetime, 5 suppliers. Rights leak through the PLAN, not only through the
  role: a test account on `internal` does not behave like a customer, so
  whatever it proves is not what a customer will see. Owner has not said which
  should move; moving one to `free` caps it at 2 lifetime requests, which may
  cut a live tester off mid-test.
- ✅ **A failed collection now SAYS so, and offers a re-run** (2026-09-07) —
  the card on `/demandes/$id`, see **"Re-running a failed research"**. What is
  still missing is the other half: a search that ran and genuinely found nobody
  looks like an ordinary empty Top-5, with nothing telling the buyer that the
  web was actually asked.
- ⚠️ **The verification registry stores are still full** (prod 393 474
  registry-ca rows; dev 1.8 M across qc/sg/ca/jp) while the DISCOVERY store is
  empty. That is deliberate — only discovery can warm a search — but it means
  "the store was cleared" is true of research and false of verification.
- ✅ **The `osi-uploads` volume IS backed up since 2026-08-29** — `backup.sh`
  writes a second artifact (`osi-files-<stamp>.tar.gz`) beside the dump,
  tarred from inside the `web` container. This was P8's blocker and P6's:
  a countersigned contract living only in a volume no backup covers is not a
  record. **P8 is unblocked.**
- ✅ **Document retention answered: 36 months after the document loses its
  request and quote** (6 on 2026-09-12, raised 2026-09-13), then the row, the
  `file` row and the bytes go
  (`ec6c063`, migration 0042, deploy #36 — see "Document retention" below). `storage.deleteFile` is finally called on user files.
  ✅ **Account deletion answered 2026-12-28**: a destroyed workspace now takes
  its files' bytes with it — see "A destroyed workspace takes its files with
  it" below.
- ❓ **Three parcours questions still unanswered by the owner:** may OSI nudge
  a buyer who never picks suppliers (step 05)? is signature-before-deposit the
  right order (step 12)? who updates production milestones (step 14) — every
  update is an email then a manual entry, which is the real cost of "no
  supplier access".
- ✅ **The « économies » tile is GONE** (owner, 2026-08-29 — "remove that
  Économies totales"). Nothing in the model can compute a saving: there is no
  baseline — no target price, no market price, no earlier quote for the same
  need — to compare an accepted offer against, so the tile showed 0 $ and the
  visual dossier's confident "348 750 $" would have had to be invented.
  Removed with its stat, its delta, its icon and its i18n labels, plus the
  dead `kpisAnalyses` constants that carried three more invented figures and
  had no consumers. It comes back the day intake captures a target price
  (the ADR's open questions; the old conflict-table entry went with the
  2026-09-07 consolidation), and not before.
- ❓ **Plan dimension**: nothing stops a Free-trial workspace reaching
  contracts and payments.
- ⚠️ **~40 suppliers predate the bilingual pool** and have no `description_en`;
  a one-off backfill is ~$0.02 if cross-language reuse matters sooner.
- ⚠️ Page `<title>`s are static French strings in each route's `head()` and do
  not follow the language.
- ✅ **`/demandes/$id` hydration mismatch — FIXED 2026-08-29**
  (`src/lib/instant.ts`). The dossier timeline formatted timestamps with no
  explicit zone, so the server rendered the container's **UTC** and the
  browser re-rendered the visitor's zone (18:29 vs 14:29 on an EDT machine)
  and React threw "Hydration failed", discarded the server HTML and
  re-rendered the subtree client-side. Confirmed pre-existing by stashing the
  P5 work and reproducing on `754ae36`; it fired on a request with no deal,
  so it was never Phase P's. **Every instant is now formatted in one pinned
  zone (`OSI_TIME_ZONE`) on both sides** — the mismatch is impossible by
  construction rather than patched per component. It hit DATE-ONLY renderings
  too: 01:30 UTC is the previous day in Toronto. The `useMounted` workaround
  on `/interne/sources` (which rendered `…` until hydration, and whose comment
  already named this exact cause) is gone with it.

#### 6 · Lessons this session paid for — do not re-learn them

- **After `docker restart` of the dev web container, RELOAD the browser tab
  before calling a server fn from the console.** The open tab holds the old
  client module graph, and a fn added since the restart fails with
  `Invalid server function ID …` — which reads like a broken export and is
  just a stale tab.
- **An empty backup artifact can be the correct answer.** The first
  `osi-files-*.tar.gz` came back at 85 bytes; that is a valid tar of an empty
  directory, because prod holds no uploads yet. Check `tar -tzf` before
  concluding the archiving failed.
- **A green dev run says nothing about the production bundle.** Deploy #24
  passed tsc, eslint, 113 tests and worked in `vite dev`, then 500'd on every
  SSR request in the container. `npm run build` alone would not have caught it
  either — that builds the **Cloudflare Worker** preset, while the container
  forces `node-server`. Run the prod-preset build and actually SERVE it before
  any deploy; it takes 90 seconds and it is now the only thing standing between
  a route-import edit and a broken prod.
- **A guard in our own server fn is not a guarantee.** `destroyWorkspace`
  refused to delete the internal workspace and the docs called it
  indestructible — while the better-auth organization plugin's own
  `POST /organization/delete` bypassed it entirely and worked. Whenever a rule
  is "this can never happen" for a workspace, put it in an `organizationHook`,
  where the plugin's routes and ours both pass. Ask the same question of every
  plugin-backed entity: what endpoints ship that we did not write?
- **Withholding in the UI is not withholding.** `getSuppliersFn` returned the
  whole platform-global pool to every signed-in caller; the page merely did not
  render it for buyers. Shipping data a page will not display is still shipping
  it.
- **"Clear the store" is two different acts.** `source_record` is
  overwhelmingly VERIFICATION registries, not discovery: prod held 393 474
  registry rows against 67 discovery ones. Only discovery can make a search
  warm, and the QC/JP registries are staff FILE UPLOADS — wiping those is not a
  re-pull, it is data loss. Read the split before deleting.
- **The console-buffer trap bit twice more.** A stale 403 from a delete probe,
  and a stale hydration error, each looked like a fresh failure on an unrelated
  page. It is per-tab and survives navigation: open a NEW tab before concluding
  anything.
- **Every Phase P surface needs its OPS HALF.** Quotes live in the buyer's
  workspace while staff stand in the internal one, so the first cut of
  `/soumissions` showed staff an empty page and they could not do their job.
  `getAllQuotesFn` + `EmployeeTabs` fixed it; `getContractsFn` was written
  that way from the start. Unit tests cannot catch this — sign in as Owner.
- **The browser console buffer is per tab and survives navigation.** One stale
  hydration error looked like it reproduced everywhere, including on a tag
  checkout, and produced two confidently wrong diagnoses. Open a NEW tab
  before concluding anything from the console.
- **Reading a debug global that was never installed returns `[]`**, which
  reads exactly like "no errors".
- **`npm run db:migrate` from the host cannot reach the database** — it
  reports success and changes nothing. Run it inside the container:
  `docker compose -f docker-compose.dev.yml exec -T web npm run db:migrate`.
- **A justification can be plausible and false.** The cross-language work was
  first justified with Singapore's 613k English registry descriptions —
  registries are verification-role and never enter matching. Corrected in the
  code comments and docs rather than left to mislead.

#### 7 · Owner decisions taken today (all implemented)

**Evening wave (tenancy & ops):** OSI's own workspace is for internal action
only — no customer data, no intake form, no "Mes données" · the platform
workspace **can never be deleted** · staff **keep** their personal workspace
and switch to it to act as a buyer · a session **opens** in the personal
workspace when one exists (reversing 2026-08-27) · outside the platform
workspace you see only what you are **involved in**, and "involved" means
matched OR quoted OR dealt OR a contract party · staff lists **name the
customer account** and filter by account (multi-select) and period (week /
month / year / custom) · a test buyer account has **no more rights than any
customer** · both databases **cleared** for a cold test, discovery store
included.

Facilitation first (reversing "foundation before facilitation") · the E6/E8
sketches retired, a **quote is the unit of facilitation** · **no supplier
platform access** — parties are rows, staff mediate · **the buyer picks** who
to solicit · **no splitting** (one accepted offer per request, enforced by a
partial unique index) · **closure is two acts** (buyer validates and rates,
then staff close; `delivered → closed` is illegal) · contracts v1 = two types
· signing is a permission key, owner-only by default · **no e-signature
vendor** (in-platform for accounts, manual upload for the rest) · two designs,
user-switchable · drafts expire after 1 h and never auto-spend · search in
English first · **request country overrides org, falls back when unset**.

---

### Previous session digest (2026-08-27/28 — the logging + foundation-gaps session)

**Digest 2026-08-27/28 — the deploy #6-#11 wave:**

**Prod state: see the deploy markers on ②l–②q below — FIVE deploys this
session (#6 `67b4b5d` migs 0028–0030 · #7 `31f8a4c` · #8 `49d6521` mig
0031 · #9 `5eb82cb` · #10 `10998d9`), plus #11 (the ②q wave — the deploy
record on the entry states the commit). Migrations through 0031 applied
everywhere; every deploy verified (origin 200, containers, data) with a
pre-deploy backup in `backups/`.**

**The one-paragraph state of the world (2026-08-28 EOD):** the buyer loop
runs end to end on prod with enforced email verification (prod-only —
dev opts out via `REQUIRE_EMAIL_VERIFICATION=false`), opt-in 2FA, personal
themes, org-only invitations, and readable-formats-only uploads. Staff
access is a live permission matrix (owner always-on; manager currently
holds facilitation/finance/plans/source-toggle per the owner's grants);
staff powers exist only inside the OSI workspace; every lifecycle/admin
action lands in a deletion-proof, purgeable, two-tier journal. Sources
are presented as SEARCH (global_web, the default) vs VERIFICATION
(registries — platform switch is the single control, honored by the
battery since #9). Team on prod: Yves (owner) + Henrik & Renaud
(managers, OSI-enrolled, internal-plan personal workspaces). **The next
code task is pick-up item ⓪ (the search relevance gate); the next design
task is the E6 facilitation discussion.**

**What shipped (details in ②l / ②m below):**
- **Deploy #6** (`67b4b5d`, migs 0028–0030): the Logging surface
  (own nav entry, range pagination, cascading org→user + time-range
  filters), deletion-proof audit (tombstone ids — history survives
  account/workspace deletion; actor captured on member actions), the
  Profil personal hub (password change · **2FA** · personal accent
  theme), workspace rename with live badge refresh, owner-exclusive
  platform-role grant that enrolls into the OSI org, and
  **individual workspaces cannot invite** (org-only, both layers).
- **Deploy #7** (`31f8a4c`, code-only): journal **purge** (owner-only,
  entries older than `AUDIT_RETENTION_MONTHS = 3`, self-auditing) and
  **two-tier journal access** — staff see all on /interne/logging; an
  organisation's OWNER sees their own org's rows on Paramètres →
  Journal (scope forced server-side; shared AuditJournal component).
- **Live plan edit (no deploy)**: internal plan `model_tier → cheap`
  on dev AND prod (~$0.07 vs ~$0.20 per staff test request).
- Measured per-request AI cost (6 real dev runs, cheap tier): ~30k in /
  ~1.3k out tokens, 3–5 searches, **≈ $0.07–0.09 all-in**; store-hits $0.

**Pick-up list (next session):**
⓪ **SEARCH ACCURACY — diagnosed 2026-08-28, fix designed and VALIDATED
  with the owner, NOT yet implemented.** Root cause: quality points
  masquerade as compatibility — the scorer awards `10 base + 20×conf +
  12 verified − risk` INDEPENDENT of relevance, so a verified supplier
  scores ~40-41 with ZERO criteria matched. Evidence (dev): request
  #2540 "Composants électroniques" — the whole Top-5 is pump/bearing
  companies, every criterion `missed`, each at 40-41%; #2536 textiles
  carries ITALPOMPE at rank 5 on the same floor. WORSE: the floor
  clears `STORE_MIN_SCORE=40`, so `countQualifyingCandidates` lets a
  pool of ≥2×N verified irrelevant suppliers STORE-HIT any request —
  new categories never trigger web research and get served the old
  pool. Amplifiers: Top-N pads with ineligibles (`slice(N)`), and
  all-numeric-criteria requests get a free 0.5 coverage midpoint (+27).
  **The agreed fix — relevance is a GATE, not a component:**
  ① a candidate with zero matched CHECKABLE criteria is ineligible
  (excluded from ranking AND from store-first qualification) whenever
  the request has ≥1 checkable criterion — quality points then order
  suppliers WITHIN the relevant set only; ② Top-N presents fewer than N
  rather than padding (empty relevant set ⇒ store-first falls through
  to live research — exactly what research is for); ③ the all-numeric
  midpoint keeps ranking but never counts toward store-hit
  qualification. Implementation surface: `scoreSupplier`/
  `createMatchesForRequest` (matching.ts) + `countQualifyingCandidates`
  (research.ts); the A7 unit tests cover both — extend them with the
  #2540 shape (verified supplier, zero matches ⇒ ineligible).
① **Owner's manual pass** on the password-gated flows: change a
  password once; run 2FA enable → confirm code → sign out →
  /2fa sign-in (everything else is live-verified; agents cannot type
  passwords).
② ~~S4 lazy enrichment~~ **DEFERRED 2026-08-28** (design review with the
  owner: its driver died with S5a — see the Phase S entry for the
  revive triggers). **Next substantial step: the E6 facilitation design
  discussion** (MVP1 blocker, the real moat per ADR-001's deal loop).
③ Small offer on the table: persist `usage` + `estimated_cost` onto
  `research_run` (one migration) so per-request spend survives log
  rotation.
④ **Source doctrine (owner, 2026-08-28)**: sources are presented as two
  categories — **SEARCH** (feed matching; `global_web` is and stays the
  default) and **VERIFICATION** (registries; per-candidate checks,
  never matched). **Bills-of-lading/customs data joins the SEARCH
  category wherever a genuinely FREE route exists (free bulk or free
  API — the no-paid-data constraint stands unchanged);** the US routes
  investigated 2026-08-26 are all paid → still closed, but the category
  is open to free BoL routes in other jurisdictions when found.
  /interne/sources now groups its tabs by category (Recherche |
  Vérification); the role label "Découverte" was renamed "Recherche".

**Known nit:** the internal workspace badge follows the user's personal
accent theme (the shield icon still marks it) — pin it to gold if that
ever bothers.

### Previous session digest 2026-08-26/27

**DEPLOY #6 (2026-08-27 evening, commit `67b4b5d`, migrations
0028–0030) — the ②l foundation wave is LIVE.** Backup first:
`backups/osi-20260827-225516.sql.gz` (31M). Verified on prod: public
origin 200 · five containers up (migrate exited clean) · `two_factor`
table + `user.two_factor_enabled`/`theme_color` present ·
`audit_log` has ZERO foreign keys (tombstone ids live) · data intact
(9 users / 9 orgs / 67 suppliers / 7 requests). The request count
dropped 8→7 since deploy #5 — **the prod audit journal itself explained
it**: the platform owner destroyed their own personal workspace at
21:07 (request cascaded, then re-registered) and verified a supplier at
21:11 — the journal's first real catch. Rollback = `git checkout
1436e0e` + rebuild + restore if needed. NOTE for the owner: prod logins
now honor 2FA once enabled; the enable/verify loop still wants one
manual pass (recorded in ②l).

**EVENING WAVE (2026-08-27) — DEPLOYED AS #5, commit `d603dd7`,
migration 0027, verified (origin 200, audit_log live, data intact —
9 users / 67 suppliers / 8 requests; prod signups are happening).**
Backup first: `backups/osi-20260827-210338.sql.gz`. Three features:
- **Staff powers follow the internal workspace** (`effectivePlatformRole`
  in workspace-guard — the ONLY way to gate staff powers server-side;
  never test raw `user.platformRole`). Staff sessions default to the OSI
  workspace at login; in any other workspace a staff member is exactly a
  buyer (no INTERNE, no Vue globale, cross-tenant reads refused).
  Org members were already sealed from org data in personal spaces (B1).
- **The audit journal** (②i): `audit_log` (mig 0027, FK + name-snapshot
  double storage), emitter `src/server/audit.ts` (the one door), ~20
  lifecycle/admin actions wired, viewer filterable PER ESPACE / PER
  UTILISATEUR — **moved 2026-08-27 to its own nav entry "Logging"
  (`/interne/logging`, feature `logging`, owner/manager) with range
  pagination (25/50/100 per page, offset+count server-side — the log is
  never listed in one shot), cascading org→user filters, and
  deletion-proof tracking (mig 0028: tombstone ids, no FKs; actor captured
  on member.removed/.role_updated via a root after-hook)** — see ②i.
- **Owner/manager split CLOSED** (②j): owner combines ALL rights;
  manager is operate-only (no plan editing/assignment, no source
  enable/disable, no wipe, no Finance). Enforced server-side.

**Updated pick-up list (next session):** ① ~~settings/account small
gaps~~ ✅ ALL DONE 2026-08-27 (②l below: password change · workspace
rename · 2FA · personal theme color); ② ~~cosmetic follow-ups~~ ✅ DONE
2026-08-27 (②l: badge refresh · remove-member warning copy · role grant
enrolls into the OSI org); ③ S4 lazy enrichment (Phase S) when
foundation feels done; ④ E6 facilitation stays LAST before financial
features (owner priority). ~~Prod = main = `d603dd7` (deploy #5)~~ —
**SUPERSEDED: deploys #6 (`67b4b5d`, migs 0028–0030) and #7
(`31f8a4c`) shipped 2026-08-27; see the 2026-08-27/28 digest above.**

②q **DONE 2026-08-28 — header profile menu + search-accuracy diagnosis
documented — DEPLOYED as #11 (commit `8c374fa`, code-only; backup
`backups/osi-20260829-100827.sql.gz`; verified: origin 200, VM on
`8c374fa`, five containers up)**:
- **UserMenu** (`src/components/osi/UserMenu.tsx`, owner: "add in the
  header top right user profile for deconnexion and listing of profile
  information, instead of having that in nav bottom"): top-right avatar
  (initials on the gold accent — follows the personal theme) → dropdown
  with name, email, staff-role badge (staff only), Paramètres link,
  Se déconnecter. The sidebar-bottom profile block is REMOVED — the
  sidebar is navigation only (anonymous keeps its "Se connecter"
  button). *Live-verified: menu renders with the profile info; sign-out
  through it lands on the public hero with the session cleared.*
- **Search-accuracy finding** written up as pick-up item ⓪ (diagnosis +
  the owner-validated three-part fix, implementation surfaces, test
  guidance) and as a ⚠️ block in README → §2 Scoring. NOT implemented
  yet — deliberately the next session's first code task.

②p **DONE 2026-08-28 — upload block + email-verification enforcement —
DEPLOYED as #10 (commit `10998d9`, code-only; backup taken pre-deploy;
verified: origin 200, VM on `10998d9`, five containers up, auth endpoint
answering normally)** (owner: "BLOCK THEM" · "AT REGISTRATION EMAIL SHOULD
VERIFY"):
- **`.docx`/`.xlsx` refused at upload** (server MIME allowlist → 415 +
  the picker's `accept` filter) — they were stored but unreadable, a
  silent lie to the buyer. Re-allow only with a real reader. Readable
  today: PDF, images, TXT, CSV.
- **Email verification ENFORCED at login — PROD-ONLY** (owner
  follow-up: "not for dev" — `REQUIRE_EMAIL_VERIFICATION`, default
  enforced; docker-compose.dev.yml sets `false`, dev-verified: an
  unverified account signs straight in) (`requireEmailVerification`
  + `sendOnSignIn` — a blocked attempt re-sends the link, so
  pre-enforcement accounts self-heal). AuthForm: dedicated
  EMAIL_NOT_VERIFIED message (form + quick-login) and a post-signup
  "check your inbox" notice (no session until verified). The seed marks
  demo accounts verified (quick-login would die otherwise) — dev DB
  updated the same way. *Live-verified END TO END in dev:* unverified
  buyer → blocked with the right message → verification mail logged →
  link followed → flag flipped → login succeeds. **Prod impact on
  deploy: existing unverified testers will be blocked once, get the
  email, click, continue** — closes the E12 free-tier multi-account
  hole (a trial now costs a real inbox).

②o **DONE 2026-08-28 — source categories surfaced + S4 deferred + small
polish — DEPLOYED as #9 (commit `5eb82cb`, code-only, no migrations;
backup `backups/osi-20260828-131325.sql.gz`; verified: origin 200, VM
on `5eb82cb`, five containers up; no prod behavior change on
verification checks — its registries are disabled and empty)**: ① `/interne/sources` tabs grouped into
**Recherche | Vérification** (the S5a `data_source.role`, now visible;
label "Découverte" renamed "Recherche"; no schema change) — doctrine in
the pick-up list ④: free-only BoL joins SEARCH when found, global_web
stays the default; ② **S4 enrichment DEFERRED** after a design review
with the owner (see the Phase S entry — driver died with S5a; revive
triggers recorded); ③ the workspace switcher no longer names the role
on individual workspaces (always the owner — zero information);
④ **verification sources honor their platform switch** (owner rule
2026-08-28: "if a verification datasource is enabled in the platform it
is used by default everywhere, user has no control"): `checkExistence`
now consults ENABLED verification sources only — the catalogue switch
is the owner's single control (it previously ignored `enabled` and read
any warmed store); workspaces still never see or choose them (S5a).
Dev consequence: CA+QC enabled → their checks unchanged; SG/JP/IN
disabled → their countries read `country_not_covered` until switched
on. Prod unchanged (all registries disabled AND stores empty). The
/interne/sources verification explainer states the rule.

②n **DONE 2026-08-28 — staff access is DATA: the Rôles & accès matrix —
DEPLOYED as #8 (commit `49d6521`, migration 0031; backup
`backups/osi-20260828-103953.sql.gz`; verified: origin 200, VM on
`49d6521`, 24 matrix rows seeded, the owner's four manager grants
re-applied on prod + audited). Also on prod the same day: Henrik
Bergeron and Renaud Lacoursiere Theroux granted MANAGER (role + OSI-org
enrollment + audit rows, by SQL on owner request — effective at their
next sign-in; their personal workspaces stay on Free, the known E12
item).** (owner pivot: "maybe it should be a role table where we
can track/activate access for those staff roles, create sub tab in user
page"):
- **`platform_permission` table (migration 0031)**: one row per
  capability × staff role (manager | accountant), seeded with the
  pre-2026-08-28 hardcoded behavior. Keys = the 9 nav features + 3
  fine-grained capabilities (`sources.toggle`, `sources.wipe`,
  `logging.purge`). **The OWNER is never a row — always has everything
  (no self-lockout); role granting stays owner-only hardcoded forever**
  (a manager who can grant roles can promote himself).
- **Resolution**: `src/server/permissions.ts` (30s in-process cache,
  busted on update; missing row falls back to the roles.ts defaults).
  Server fns check via `effectiveHasPermission(session, key)`
  (workspace-guard); the session ships the resolved set
  (`platformFeatures`) so nav + route guards follow automatically
  (`hasSessionFeature` in auth-guard). The old per-role nav greying
  (disabledForRoles) is gone — granted = live link, ungranted = hidden.
- **UI**: /interne/utilisateurs now has sub-tabs **Équipe | Rôles &
  accès** (matrix visible to the owner only); every toggle writes a
  `permission.updated` audit row.
- **Three pre-existing raw-role bugs fixed in the sweep** (checked
  `user.platformRole` instead of the effective role, violating ②h):
  store wipe (source-admin-fns), analytics (stats-fns), and
  /api/source-upload.
- **Owner's four grants applied as data (dev)**: manager now has
  facilitation (nav un-greyed — the page has the real ops list),
  finance, plans (Abonnements edit + assignment) and sources.toggle.
  *Live-verified as Manager: all 8 INTERNE entries live, the source
  enable/disable switch renders; grants + audit rows in the DB.* NOTE:
  prod gets the matrix at the next deploy — its seed carries the OLD
  defaults, so re-flip the four switches on prod after deploying (or
  ask for it with the deploy).

②m **DONE 2026-08-27 — journal lifecycle + org-owner access — DEPLOYED
as #7 (commit `31f8a4c`, code-only, no migrations; backup
`backups/osi-20260827-234130.sql.gz`; verified: origin 200, VM on
`31f8a4c`, five containers up, internal plan on cheap tier)** (owner rules: "we can delete a log older than 3
month" · "platform owner can see all logs, but org owner is limited to
his own org related logs"):
- **Purge**: `purgeAuditLogFn` (platform-owner-EXCLUSIVE) deletes
  entries older than `AUDIT_RETENTION_MONTHS = 3` — the recent window is
  never deletable; the purge writes its own `log.purged` row (count +
  cutoff). Button on /interne/logging. *Live-verified: two seeded
  4/5-month rows deleted, recent kept, purge row written.*
- **Two access tiers on `getAuditLogFn`**: platform staff (feature
  `logging`) read everything; otherwise the OWNER of a non-individual
  workspace reads THEIR org's rows — scope FORCED server-side (any
  client-sent organizationId is overridden), actor options scoped too.
  Surface: Paramètres → **Journal** tab (non-individual, owner-gated
  disabled-not-hidden), reusing the extracted
  `src/components/osi/AuditJournal.tsx` (the /interne/logging route
  keeps the org filter + purge). *Live-verified: Camille sees exactly
  Atelier's 4 rows, no OSI-internal rows, no org filter, no purge.*
- Old-log coverage note (owner): pre-journal history is NOT expected —
  no backfill; emitters only cover actions from when they shipped.
- **Internal plan → cheap tier** (owner, 2026-08-27): staff test
  requests run on haiku (~$0.07 vs ~$0.20/request) — a plans-are-rows
  live UPDATE applied on dev AND prod, README table updated. Editable
  anytime from Abonnements.

②l **DONE 2026-08-27 — the foundation-gaps wave** (owner: "remaining
foundation items, all small… 2fa can be enable on user profile · each
user has a profile with parameters, personal info and this 2fa thing,
with password · each user can define its own thematic color"):
- **Profil is the personal hub now**: name/email/language + **password
  change** (better-auth `/change-password`, other sessions revoked) +
  **2FA** (better-auth `twoFactor` plugin, issuer OSI, migration 0029:
  `two_factor` table + `user.two_factor_enabled`; enable = password →
  secret + backup codes shown ONCE → a first TOTP code confirms; login
  with 2FA on redirects to the public bare **/2fa** page — TOTP or
  backup code; `twoFactorClient` in auth-client does the redirect) +
  **personal theme color** (migration 0030 `user.theme_color`, 5
  accents in `src/lib/themes.ts`; styles.css gradients/shadow now
  derive from `--gold` via color-mix so ONE variable pair retheming
  works; applied by __root from the session additionalField, saved via
  updateProfileFn which purges the Redis session cache). *Live-verified:
  emerald theme applied + survived navigation; password/2FA sections
  render; the enable/verify password loop needs one manual pass.*
  Known nuance: the internal workspace badge follows the personal
  accent (the shield icon still marks it).
- **Workspace rename** (`renameWorkspaceFn`, enterprise + owner only,
  unique-name check, audited `workspace.renamed`) — a RenamePanel atop
  the Organisation tab. *Live-verified as Camille, incl. the audit row.*
- **Badge refresh** — WorkspaceSwitcher refetches on every navigation
  (fixes stale badge after invitation accept) and on the
  `osi:workspaces-changed` window event (fired by rename).
  *Live-verified: rename updated the badge without a reload.*
- **Remove-member warning copy** now states the UC-6 account deletion.
- **Individual workspaces cannot invite** (owner rule 2026-08-27:
  "individual account cannot invite member, only in a org"): the
  Utilisateurs tab is hidden on individual workspaces (same treatment
  as the Organisation tab), and `beforeCreateInvitation` refuses
  `INVITE_NOT_ALLOWED_INDIVIDUAL` server-side so a direct endpoint call
  cannot bypass it. *Live-verified: Buyer (individual) has no
  Utilisateurs tab; Camille (enterprise) keeps it.*
- **Platform-role grant UI** (`setPlatformRoleFn`, owner-EXCLUSIVE):
  grant-by-email panel + per-row role select on /interne/utilisateurs;
  granting **enrolls into the OSI org** (②b follow-up closed), revoking
  removes that membership, re-points stale sessions and purges the
  Redis session cache; audited `platform_role.updated` {from,to}.
  *Live-verified: buyer@osi.dev granted accountant (role + membership +
  audit) then revoked clean (membership gone, sessions re-pointed).*


**One session changed the product's strategy AND its account model —
and it is LIVE: DEPLOYED TO PROD 2026-08-27 (deploy #4, commit `52b1827`,
migrations 0017–0026 applied cleanly).** 26 commits past the tag
`adr-001-baseline` (= `e6e2d1b`, the rollback point), everything
dev-verified live in the browser before shipping.

**Deploy #4 verified on prod:** public origin 200 · five containers up
(migrate exited clean) · data intact (7 users · 63 suppliers · 35 matches
· 7 requests) · the staff org "Oversea Sourcing Intelligence" created with
yves enrolled (1 member) · all six sources present, registries flipped to
`verification` role, global_web the sole discovery source · plans ladder
carries `org_trial` · the signup account-type fork renders on
osi-solutions.com/signup (with the prod-only Google button). Backup taken
minutes before: `backups/osi-20260827-111706.sql.gz` (30M). Rollback =
`git checkout adr-001-baseline` + rebuild on the VM + restore if needed.

**Strategy (ADR-001, ACCEPTED then AMENDED — the governing document):**
[the decision record in README §1](README.md#adr-001-part-i)
(pretty version with diagrams: the Claude artifact linked inside it).
Supplier provisioning pivoted to the **demand-pull supplier graph**;
registries became **verification infrastructure** (never matched, never
workspace-selectable, ~6-month store refresh); the **no-paid-data
amendment is a HARD owner constraint** — no paid subscription to any data
provider, EVER (customs/BoL closed; never re-propose paid options).
Built from it (Phase S below): S5a source-role split (mig 0018) · S1
taxonomy (78 nodes, `src/lib/taxonomy.ts`) · S2 structured request form
as primary intake (mig 0019, searchable category combobox) · S5b
verification battery (mig 0020 — evidence rows, derived tiers, OFAC list;
`server/verification.ts` is the ONLY writer of `verification_status`) ·
S5c the `/interne/verification` review screen (Vérifié OSI = earnable).
Still open in Phase S: **S4 lazy enrichment** (deprioritized behind the
foundation track) · S3 (only when a discovery store grows big) · S6
(gated with E6).

**Account model (owner decisions, all implemented + live-verified):**
- **PRIORITY: foundation before facilitation** — E6 is deliberately LAST
  before financial features; do not propose it.
- `organization.type` = `internal | individual | enterprise` (mig 0022);
  ONE staff workspace **"Oversea Sourcing Intelligence"** (slug `osi`,
  internal plan, all staff enrolled).
- **Signup forks** Individuel | Organisation (mig 0023): organisation
  signups get an enterprise workspace named after the company on the
  seeded **`org_trial`** plan (Free-like, 3 seats) and **NO personal
  workspace** (Q1 extended; Q3 staff-assisted-only SUPERSEDED).
  **Organisation names are unique** (case-insensitive, mig 0025).
- **UC-6 re-interpreted**: removal from your ONLY workspace **deletes the
  account** (re-register to return); the tenant keeps the work —
  `request.created_by` / `file.uploaded_by` nullable set-null (mig 0024),
  displayed via the `created_by_name` snapshot ("Créé par …" survives
  deletion, mig 0025).
- **Workspace-owner lifecycle powers**: billing (owner-only when Stripe
  lands) + **account destruction** — Paramètres "Zone de danger"
  (typed-name confirm; internal workspace indestructible). ALL account
  deletions go through **`src/server/account.ts`** (Redis session purge
  included) — never delete users any other way.
- **Organisation profile** tab (org info + tax info, mig 0026): owner
  edits, members read-only.
- **Staff views scoped**: `/interne/utilisateurs` = the INTERNAL team
  only; customer ACCOUNTS (individual|organisation tabs) + plan
  assignment (audience-filtered) live on **`/interne/clients`**; the
  workspace badge in the top bar is always visible and color-coded
  (gold internal · emerald enterprise · neutral individual); Imports nav
  REMOVED entirely.
- **Notification preferences** shipped (mig 0021; prefs gate ONLY
  notify.ts; transactional mail never silenceable).

**Dev accounts (all password `osi-demo-1234`, quick-login grouped
INTERNE/CLIENTS):** staff owner/manager/accountant@osi.dev + buyer@osi.dev
(individual customer) + the seeded fake customer org **"Atelier Boréal
Fabrication"** — camille@atelier-boreal.dev (owner) and
marc@atelier-boreal.dev (buyer, invited, no personal workspace). The seed
recreates all of it idempotently through the REAL signup/invitation paths.

**Open decisions awaiting the owner:** ① ~~owner-vs-manager split~~
✅ DECIDED 2026-08-27 (owner combines all rights; manager operate-only —
②j); ② taxonomy anchor
(in-house tree is live; HS mapping shipped — formal choice recorded as
"in-house mapped", revisit only if it pinches).

**Known nits (cosmetic, unfixed):** the workspace badge doesn't appear
until the next page load after accepting an invitation (switcher fetches
memberships on mount only); the remove-member button has no
"this deletes their account" warning copy yet.

~~A future prod deploy carries migrations 0017–0026~~ **SHIPPED as deploy
#4 (see above).** No new env vars were required (DATA_GOV_IN_API_KEY
remains optional for registry-in whenever the owner creates the key).

### Previous session context (2026-08-25/26 — sourcing waves)

**(Superseded by deploy #4 above — kept for history.)**
**Production was at commit `8177522` (deploy #3, 2026-08-26).**
Deploy #3 shipped the registry-qc wave (file-fed machinery: streamed
`PUT /api/source-upload`, `SearchBrief.fileKey`, `meta.requiresFile` +
`downloadUrl`, fflate ZIP tooling, shared `sources/csv.ts` +
`sources/file-tools.ts`) **and the Asia wave** (registry-sg autonomous,
registry-jp file-fed), migrations **0015 + 0016**. Prod's catalogue is
five sources: `global_web` (enabled) + CA/QC/SG/JP registries (ALL
disabled, stores empty — staff warms them: CA/SG autonomously, QC/JP by
ZIP upload from the links on their tabs). Display names shortened per
owner request: Web mondial · Registre Canada · Registre Québec · Registre
Singapour · Registre Japon · Registre Inde (i18n `sourceNames.*`).
**Main is ahead of prod by the India source** (`registry-in` + migration
**0017**, additive) — sixth catalogue entry, deploy on request.

**Dev wiped clean of buyer-interaction data (owner request, 2026-08-26,
after S2 shipped):** 0 requests / suppliers / matches / criteria /
research runs / notifications — a buyer-untouched base for testing the new
intake. Kept intact: the 4 demo accounts + workspaces, plans,
sourcing_rules, data_source catalogue, **all 1 821 915 store records**
(supplier links nulled by the Phase D FK, as designed) and the source_run
audit.

**Dev store state at session end (2026-08-26):** registry-ca 393 339 ·
registry-qc 814 921 (real archive) · registry-jp fixture-only (2) ·
registry-sg **613 653** (full pull
succeeded 2026-08-26 after two interrupted attempts — 618 889 candidates
across its 27 datasets) · registry-in empty, awaiting
`DATA_GOV_IN_API_KEY` (owner signup) for its first 2.6M-row pull.

**Dev source-store state (2026-08-25):** `global_web` enabled, store empty —
wiped during the Phase D disposability test, refills request by request
(suppliers/matches untouched, by design). `registry-ca` **enabled in dev**,
393 339 records. `registry-qc` **disabled, store warmed with the REAL
archive**: the staff flow was exercised for real — actual Registraire ZIP
downloaded in a browser, uploaded on the tab, parsed at full scale:
**830 419 candidates → 814 921 records in 65 s** (batched upserts held up;
activity descriptions populated — these records are matchable). Enabling
either registry for customers is the recorded product call (bare names for
CA; QC records carry activities and clear the bar honestly).

**⚡ ADR-001 ACCEPTED 2026-08-26 — supplier provisioning pivoted to the
demand-pull supplier graph.** Full decision record:
[the decision record in README §1](README.md#adr-001-part-i).
It SUPERSEDES the enrichment decision gate (resolved below) and the
availability-driven connector roadmap; registries become **verification
infrastructure** (never matched, never workspace-selectable, stores kept as
local verification tables on a ~6-month refresh). Implementation plan =
**Phase S** below.

**Phase S progress (2026-08-26, same day as acceptance):** S5a (source-role
split, migration 0018) + **S1 (taxonomy, 78 nodes)** + **S2 (structured
request form, migration 0019)** are BUILT and dev-verified — see the Phase
S entries. Baseline tag before any of it: `adr-001-baseline`.

**PRIORITY ORDER (owner, 2026-08-26): foundation before facilitation.**
E6 (staff-as-middleman on orders) is deliberately the LAST step before
financial activities (E8/billing) — do not propose starting it; S6 waits
with it. First: user management, organisation setup, settings.

**Where to pick up next session (foundation track) — updated 2026-08-27:**
① **remaining settings/account gaps**: password change in Profil ·
workspace rename (owner) · 2FA (E1) — ~~account deletion~~ ✅ (danger
zone, ②g) and ~~create-enterprise flow~~ ✅ (signup fork, ②d) are done;
② ~~the platform owner-vs-manager split~~ ✅ DECIDED + BUILT 2026-08-27
(②j: owner combines all rights; manager = operate-only);
③ ~~E2 audit log~~ ✅ DONE 2026-08-27 (②i);
④ **small follow-ups**: platform-role grants should enroll into the OSI
org (manual SQL meanwhile) · workspace-badge refresh after invitation
accept · warning copy on remove-member ("deletes their account");
⑤ **S4 lazy enrichment** when the foundation track clears;
⑥ ~~deploy when asked~~ ✅ **deploy #4 shipped 2026-08-27** — prod = main
= `52b1827`. Read "Contracts a next session must NOT re-derive
differently" before writing code.

**History of the foundation waves (2026-08-26/27), newest first:**
②j **DONE 2026-08-27 — the owner/manager split, CLOSED** (owner: "owner
combined all the rights"): the platform OWNER holds everything; the
MANAGER is operate-only. Owner-exclusive now: **plan limit editing +
plan assignment (feature `plans` → owner)**, **source enable/disable**
(toggleSourceFn checks effective role; managers see the state, not the
switch), store wipe (already), Finance (owner+accountant). Manager
keeps the operations: facilitation, verification approvals, clients
view (plan shown as a read-only chip — empty plans list = no select),
users + audit journal, source refresh/uploads, record/supplier bans,
analytics. All of it auditable via ②i. *Verified live as Manager:*
lands in the OSI workspace, no Abonnements nav, static "Activée" text
instead of the source switch, plan chip on Clients.
②i **DONE 2026-08-27 — the audit journal** (owner: "actions are logged,
keep track of activities — per org, per user"): migration **0027**
(`audit_log`: actor + workspace stored as FK *and* name snapshot, so
history survives account deletion and workspace destruction; indexed per
org / per actor / by time). Emitter `src/server/audit.ts` (`logAudit` —
failure-tolerant, one door). **Wired actions:** account.created/.deleted,
workspace.destroyed, member.removed/.role_updated, invitation.created/
.accepted, ownership.transferred, plan.assigned/.updated,
supplier.verified/.verification_revoked/.banned/.unbanned,
source_record.banned/.unbanned, source.enabled/.disabled/
.refresh_triggered/.store_wiped, sourcing.updated, org_profile.updated.
(Requests keep their own request_event trail — the journal is lifecycle/
admin actions.) **Viewer:** "Journal d'activité" — own nav entry
**"Logging"** at `/interne/logging` since 2026-08-27 (feature `logging`,
owner/manager; was a section of /interne/utilisateurs), **range-paginated**
(25/50/100 rows per page, server-side offset + count — verified live with
62 rows across two pages), filter selects PER ESPACE and PER UTILISATEUR
(options from the log itself; **cascading since 2026-08-27** — choosing a
workspace narrows the user list to ITS actors and resets the user choice),
action labels via `auditActions.*` i18n with raw-code fallback, detail
JSON in the tooltip.
**Deletion-proof since 2026-08-27** (owner: "even when the user got
deleted we should be able to track"): migration **0028 drops the audit_log
FKs** — actor_id/organization_id are TOMBSTONE ids that survive account
deletion and workspace destruction (the FK set-null was erasing exactly
the trail the journal exists for), display coalesces live name → snapshot.
Every emitter now writes BOTH name snapshots (`requireWorkspaceRole`
returns `userName` for this). **member.removed / member.role_updated
finally carry the ACTOR**: the org-plugin hooks never see the acting
session, so those two rows are written by a root `hooks.after` in auth.ts
(session via `getSessionFromCtx`), merged with what only the org hook can
still read (previous role, target email — gone after the mutation) via the
`stashAuditContext` seam in server/audit.ts. *Verified live:* Camille
role-changed then removed Marc (UC-6 deleted his account) → both rows
carry actor "Camille Tremblay" + org + his email; the org/user filters
still list them. The stale-fetch race on rapid filter changes is also
guarded (cancelled-effect flag). *Verified live:* source toggle
on/off produced two rows with actor + target + timestamps; E2's
"audit log on auth/membership mutations" is covered and checked off.
②h **DONE 2026-08-27 — staff powers follow the internal workspace** (owner
decision: "staff in their personal workspace should not have access to
global view" — and org members already can't reach org data from personal
spaces, by the B1 scoping). One concept: **`effectivePlatformRole`**
(workspace-guard) — your platform role only exists while STANDING IN the
internal workspace; anywhere else you are exactly a buyer. Client side:
getSessionFn ships the EFFECTIVE role (presentation only — every server fn
re-derives), so sidebar/INTERNE/Vue globale/route guards all follow the
badge with zero per-component logic. Server sweep: sources/users/
verification/clients/plans admin fns + getAllRequestsFn + both foreign
dossier reads + global stats + supplier discovery gate + /api/files
cross-tenant read. Staff sessions now DEFAULT to the internal workspace
at login (personal = a deliberate switch). *Verified live:* Owner login →
lands in the gold OSI org with INTERNE; switch to personal → INTERNE and
Vue globale gone, direct /interne/clients bounces home; switch back →
restored.
②b **DONE 2026-08-26 — the staff org + explicit account types** (owner
decisions): migration **0022** adds `organization.type`
(`internal | individual | enterprise`, default individual) and seeds the
one staff workspace **"Oversea Sourcing Intelligence"** (slug `osi`,
type internal, internal plan) with every platform staff member (the
platform owner as workspace owner, other staff as buyers). Existing
workspaces backfilled `individual` (no enterprise exists yet anywhere).
*Verified in dev:* 3 staff members seeded, switcher shows the org.
**Follow-up:** granting a platform role on /interne/utilisateurs should
also add OSI-org membership (manual SQL meanwhile); signup UX for the
individual-vs-organisation choice is the open design question;
②g **DONE 2026-08-27 — owner lifecycle powers + staff-view scoping**
(owner decisions): ① **workspace-owner account destruction** — Paramètres
"Zone de danger" (Organisation tab for enterprises, Profil for
individuals; internal workspace indestructible, server+UI): typed-name
confirm → `destroyWorkspace()` deletes the org (all scoped data cascades)
and applies the UC-6 rule to members (only-workspace members lose their
accounts, org-signup owners included). Account-deletion MECHANICS
centralized in `src/server/account.ts` (incl. the Redis session purge) —
the one place users die. Billing = the other owner-only capability,
recorded for when Stripe lands. *Verified live:* Camille destroyed
Atelier Boréal through the UI → org + both accounts gone → one db:seed
recreated it (seed now provisions the fake org via the real
signup+invitation paths; quick-login grouped INTERNE/CLIENTS covers it).
② **/interne/utilisateurs rescoped to the INTERNAL team only** ("from
the users nav we should not see other orgs' users") — customer people
are their workspace owner's business; **plan assignment moved to
/interne/clients** (an account action, audience-filtered options).
②f **DONE 2026-08-26 — the org-account polish wave** (owner requests,
all live-verified): ① request **creator attribution** everywhere
("Créé par …" on cards + detail) via a `created_by_name` SNAPSHOT
(migration 0025, backfilled) — display resolves live name → snapshot →
"utilisateur supprimé", so it survives account deletion; ② **unique
organisation names** (case-insensitive partial index on
enterprise+internal, 0025) + a clear signup error; ③ **organisation
profile tab** in Paramètres (org info + tax info; owner edits, members
read-only; `organization_profile`, migration 0026, updated_by trail);
④ **personal settings confirmed user-scoped** (Profil + Notifications
follow the person across workspaces — already true by design);
⑤ `/interne/clients` now excludes staff-owned personal workspaces (was
mirroring /interne/utilisateurs); ⑥ **Imports nav removed** (superseded
by the sources model). Two defects found live and fixed: **SECURITY —
deleting a user left their Redis-cached session usable** (afterRemoveMember
now purges session tokens + active-sessions from secondary storage;
gotcha: NEVER delete users by raw SQL without purging the cache), and
**org-signup sessions could land with a NULL active workspace**
(hook/session race) — requireWorkspaceRole self-heals by adopting the
first membership and purging the cached session.
②e **DONE 2026-08-26 — removal from the only workspace deletes the
account** (owner decision; kills the orphan-login deadlock — a user with
no workspace would loop between login and the auth gate forever). UC-6
re-interpreted: **the tenant keeps the work, the person doesn't need to
exist** — migration **0024** makes `request.created_by` and
`file.uploaded_by` nullable `set null`; the org-plugin `afterRemoveMember`
hook deletes the user when no membership remains (never platform staff;
an individual-first user just falls back to their own workspace). The
report_ready notifier skips null creators. *Verified in dev:* deleting a
user left their request intact with `created_by` null. Re-joining =
re-registering (fresh account) — recorded as accepted.
②d **DONE 2026-08-26 — the signup account-type fork** (owner confirmed
the three choices: self-serve organisation signup — supersedes Q3's
staff-assisted-only rule for the entry tier; org trial = Free-like + 3
seats; NO personal workspace for organisation signups — Q1 extended):
migration **0023** adds `user.account_type`/`company_name` (signup
intent, kept as audit) and seeds the **`org_trial`** plan (1/day, 2
lifetime, 3 seats, pooled, audience organization — owner-editable live).
Signup form: Individuel | Organisation segmented choice + company-name
field; better-auth additionalFields carry the intent; the before-hook
validates it (organisation requires a company name); the user-create
hook provisions EITHER the personal workspace (unchanged) OR an
`enterprise` workspace named after the company on org_trial. Social
signups default to individual. `assignPlanFn` now enforces
audience ↔ organization.type (internal audience stays a free staff
call — prod precedent). *Verified live in dev end to end:* organisation
signup → "Nordik Manufacturing Inc." (type enterprise, plan org_trial,
exactly ONE membership), emerald badge in the top bar, intent audited
on the user row; test account removed after.
②c **DONE 2026-08-26 — prominent workspace badge + /interne/clients**
(owner requests): the top-bar workspace indicator is always visible and
color-coded by type (gold = OSI staff org, emerald = enterprise, neutral
= personal; type named in tooltip + dropdown subtitles); new staff
screen **Clients** (feature `clients`, owner/manager) lists every
non-internal account in two tabs (individuels / organisations) with
owner, plan, members, lifetime requests, created date — account-centric
counterpart of /interne/utilisateurs. Also fixed: /interne/verification
un-greyed for managers (real screen since S5c). Gotcha for posterity:
interpolating a drizzle column into a raw sql`` correlated subquery
renders it UNQUALIFIED ("id" — ambiguous); qualify identifiers by hand;
~~The workspace/organisation design revisit~~ ✅ HELD 2026-08-26/27 —
this session WAS the revisit: the account model is now settled and
implemented (see the digest and the ②b–②g entries above).

### DECISION GATE — the source enrichment agent — ✅ RESOLVED 2026-08-26

> **Resolved by ADR-001:** Option 3 (lazy per-request, the ~3×N candidates a
> live request surfaces) is PRIMARY; Option 2 (keyword-scoped batches) is the
> staff-aimed secondary; Option 1 (blind capped batches) is dead. And
> **registry records are never enriched at all** — they carry the
> verification role now, out of matching entirely. The implementation seams
> at the end of this section remain the guide (→ Phase S task S4). Original
> discussion kept below for history.

**Agreed flow (validated in discussion, diagrammed):** staff triggers from
`/interne/sources` → worker pulls the registry data into the store (built)
→ **an AI agent enriches store records in the worker** (web search per
company: website, what they make, confidence — written back onto
`source_record`; the app's own ANTHROPIC_API_KEY, never a Claude Code
session) → enriched records visible in the store browser → matching ranks
them → Top-N promotion (built). Only the enrichment stage is unbuilt.

**The open decision is enrichment SCOPE + budget** (~$0.01–0.03 per record
at cheap tier; stores now hold 393k CA + 815k QC — enriching everything is
$12k+, not a thing):
- **Option 1 — capped batches**: each trigger enriches the next N
  un-enriched records. Bounded spend, blind targeting.
- **Option 2 — scoped by keyword** *(recommended first)*: staff enters a
  category ("pompes hydrauliques"), agent enriches the name/activity-matching
  records (a search on the QC store's activity text makes this precise).
  One more control on the source tab; staff aims the spend.
- **Option 3 — lazy per-request** *(recommended follow-up)*: when a buyer
  request matches store records, enrich those few inline. Zero waste, adds
  request latency/cost.
Implementation seams when decided: enrichment fields update `source_record`
(description/website/confidence + an `enriched_at` column — small
migration), an `enrich` job on the research queue, agent module beside
`ai/research.ts`, per-run `source_run`-style audit with token cost.

### ~~IN FLIGHT~~ ✅ DONE — notification preferences (E9/E11, 2026-08-26)

**Shipped as planned below** (foundation track, after the owner's
facilitation-last priority call): migration **0021** (`notification_pref`,
user uq, prefs jsonb), `notify.ts` gates BOTH channels through
`channelEnabled()` (fail-open: a prefs read failure never mutes anything),
`get/updateNotificationPrefsFn` (zod keys restricted to registered types;
undefined flags stripped), and the Paramètres → **Notifications** tab (all
roles, per-user): one row per registry type, in-app + email switches
(email only where the type sends one), the "transactional mail is always
sent" note, save + Enregistré ✓. *Verified live in dev:* email toggled off
for report_ready → row `{"report_ready":{"email":false}}` → `notifyUser`
wrote the in-app row and sent NO mail (dev logs every send — none
appeared). Transactional-mail boundary untouched. Original plan kept
below for history.

Design settled, one file landed:
- ✅ `src/lib/notification-types.ts` (committed): the type registry
  (`report_ready` in-app+email, `invitation_accepted` in-app only),
  `NotificationPrefs` = `{[type]: {inApp?, email?}}`, missing = ON,
  `channelEnabled()` helper. **Boundary decided: prefs gate ONLY
  `notify.ts` emissions — transactional auth mail (verification, reset,
  invitations via mail.ts) is never silenceable.**
Remaining to build:
- `notification_pref` table: `user_id` uq FK, `prefs` jsonb, updated_at
  (migration 0016 — pure create, no prompt).
- `notify.ts`: load the row, skip in-app insert if `inApp === false`, skip
  email if `email === false` (stay failure-tolerant).
- `getNotificationPrefsFn` / `updateNotificationPrefsFn` in
  `notification-fns.ts` (session user; zod record limited to known types).
- Paramètres: new "Notifications" tab (all roles, per-user) — one row per
  registry type, Switch per channel (email switch only where the type has
  email), save button; i18n `settings.tabNotifications` +
  `settings.notifTypes.*`; remember the dev gotcha: new i18n keys need a
  web-container restart.
**Deploy #2 (evening)** shipped the sourcing-admin wave on top of the
morning's `b187039`: the `registry-ca` static connector + catalogue row
(migration 0014, **seeded DISABLED on prod** — its store is empty until
staff triggers the full pull), the `/interne/sources` tabs layout with
localized source names, store-browser search + range pagination +
rows-per-page, grouped panel sections, the dynamic-only request-fallback
guard, and C2b (big-store SQL prefilter — registry safe to enable;
product call recorded below keeps prod's switch off until enrichment).
The full backlog since `d4f93a2` shipped in one go: the sourcing engine
(Phase A), six-service topology (worker-research + redis first-class,
one-shot migrate), all of Phase B (roles, switcher, invitations, Paramètres,
plan ladder), E1 verification/reset emails, E9 notifications, C1
`/interne/sources`, the two source kinds, and **Phase D** (source_record
stores + promotion, migrations 0008–0013). Verified post-deploy: six
containers up (redis healthy), public origin 200, **7 users · 63 suppliers ·
35 matches intact, 63 records backfilled all-promoted** (prod had grown
51→63 during the day — the backfill caught everything), plans ladder
correct, SENDGRID_API_KEY + MAIL_FROM live in the containers (no
MAIL_SILENT). Backups on hand: `backups/osi-20260824-004821.sql.gz` and
`-192042` (taken minutes before the deploy). Rollback = `git checkout
d4f93a2` + rebuild on the VM.
**Still unverified on prod:** a real outbound email (needs a real signup or
password reset — watch SendGrid the first time one fires).

**After the deploy, same day:** `registry-ca` built and loaded in dev (C2
entry in Phase C — 393k records, enabled=false behind gate C2b; NOT yet on
prod, ships with the next deploy — pulling the store on prod is one click
on `/interne/sources` afterwards). **Parked mid-flight: notification
preferences** (Paramètres tab, E9/E11) — the type registry
`src/lib/notification-types.ts` is drafted (uncommitted); remaining:
`notification_pref` table + fns + notify.ts gating + the tab. Transactional
auth mail must stay ungated (boundary documented in that file).

**2026-08-22 was a design day, not a code day.** The SaaS platform design was
specified and validated end to end — it all lives in the README: the account
model (Individual/Enterprise, three populations, rights matrix, UC-1…11,
decisions Q1–Q6 settled except Q4 pricing), and the sourcing engine
(data-source catalogue → independent pull-only connectors → workspace
activation → **store-first flow with a quality fallback** → per-source
stores/bans → manual admin refresh → Vérifié/Recommandé tiers → banded
ranking). Two items deliberately stay open: **cross-source search order +
fallback thresholds** (DISCUSS task in E4) and **enterprise pricing** (Q4).
An architecture review page (current vs target, build order) was published as
a Claude artifact for validation.

**Phase A landed the same day (A1–A6 done, dev-verified; deployed 2026-08-24):**
sourcing tables migrated (`data_source`, `supplier_source`, `source_run`,
`sourcing_rules` + supplier ban/freshness columns, `research_run.fingerprint`),
connector contract + `global_web` as connector #1, **store-first flow on a
dedicated `research` queue**, quota advisory lock, store-hit disclosure in the
report. Verified end to end in dev: cold request → research queue → new
suppliers with memberships + `source_run` audit; warm request →
`research.store_hit`, zero AI cost. **Still open in Phase A: A7 (vitest +
connector tests) and A8 (threshold numbers + cross-source order discussion).**
Redis-backed rate limiting also shipped (`deccfd1`).

**The full architecture now runs in dev AND is defined for prod (`0736f1e`):**
six services, identical topology in both stacks — `web`, `worker` (pipeline +
sweep), `worker-research` (collection, always-on — no more `scale` profile),
`redis` (first-class, out of the addons; fail-open counters), `database`,
one-shot `migrate`. Addons hold only ops tools now, attachable to either stack
(`./scripts/addons.sh dev …`). Cross-container handoff verified live:
`worker` → research queue → `worker-research` (collected under a transient
API error, `source_run` audit) → back to `worker` for matching. README §4
documents the containers, dev-vs-prod differences, and the interaction
diagram — containers never call each other; Postgres is the only meeting
point. ~~Prod still runs `d4f93a2`~~ — **deployed 2026-08-24** (`b187039`);
the migration backfilled prod's suppliers automatically as promised.

**Phase B complete (2026-08-23, commits `f905439`…`1b93c19`, all dev-only):**
the SaaS account model is real. B1 role enforcement on every mutating fn
(membership re-read per call) · B2 workspace switcher · B5 Paramètres
(Profil / Abonnement with usage bars / Préférences de sourcing writing
`sourcing_rules` / Utilisateurs) · B8 plan ladder (audiences, Free trial
1/day + 2 lifetime, seats, quota scope, Abonnements tabs — all owner-editable
live) · B3/B4 invitations via the org plugin (seat caps in-flow, SendGrid
adapter, public /invitation page, invited signups get no personal workspace)
· B6 per-member usage · B7 atomic ownership transfer. Platform staff also got
`/interne/utilisateurs` (user management, plan assignment moved there).
Workspace roles simplified to owner | buyer | viewer. All verified live in
dev; **deployed to prod 2026-08-24** (`b187039`).

**E1 shipped 2026-08-23 (`6fec867`):** email verification (sendOnSignUp,
auto sign-in, resend in Profil — **recorded, not enforced**) and password
reset (`/mot-de-passe-oublie` → email → `/reinitialiser?token=`), both through
the SendGrid adapter. Implementation facts in README → "Email verification &
password reset".

**E9 core shipped 2026-08-24 (`91538fc`):** `notification` table (type+params
i18n pattern), `notify.ts` single failure-tolerant emitter, real bell (dot
only when unread, click = read + navigate). First emitters: `report_ready`
(worker, in-app + email) and `invitation_accepted` (→ inviter). Open in E9:
engagement templates (gated with E6); ~~preferences~~ ✅ shipped 2026-08-26.

**E6 is GATED (user decision):** no facilitation implementation until the
flow is defined together — statuses, actors, what "connected" means. Open
that discussion before touching E6.

**C1 `/interne/sources` shipped 2026-08-24** (deployed same day): the data-source admin screen — catalogue with enable/disable,
per-source store browser, per-source + global bans with a who/when/why trail,
and the admin "Mettre à jour" running on the research queue. Completes the
three 🟡 E4 partials. Details in the Phase C entry below.

**2026-08-24 — the sourcing model was settled AND built** (README → "The two
kinds of source, and the store→supplier promotion model"): dynamic vs static
sources (admin refresh is static-only full pull; `global_web` is request-fed
only), and **Phase D** — stores hold raw candidate records
(`source_record`, migrations 0012/0013), suppliers are created only at
promotion (Top-N), stores are wipeable without impacting the platform. All
dev-verified live, including a full store wipe with dossiers intact. C2
investigation also done (registries = verification, not discovery — README
§9). **Note:** the pinned deploy branch `release/2026-08-24` predates Phase
D on purpose; 0012/0013 are rehearsed green on a prod dump, so a post-D
deploy point can be re-pinned whenever wanted.

**Where to pick up next session:** ① the E6 flow discussion (unlocks MVP1),
② backpressure pair (server-fn rate limits + queue-depth guard), ③ E10
verification workflow (the federal registry API from C2 slots in here).
Read "Contracts a next session must NOT re-derive differently" below before
writing any code.

### Contracts a next session must NOT re-derive differently

- **Quota**: two ceilings in `checkRequestQuota(orgId, userId)` — lifetime
  checked BEFORE daily; refusal reasons `lifetime` (upgrade pitch) vs `daily`
  (reset time); scope from `plan.quota_scope`; all under the per-workspace
  advisory lock in `createRequestFn`.
- **Roles**: workspace = `owner | buyer | viewer` (admin schema-valid, ranks
  like buyer, never minted). Rank helper `src/lib/workspace-roles.ts`; every
  mutating fn calls `requireMember` (membership re-read per call). One owner
  per workspace — moved only by `transferOwnershipFn` (atomic swap → buyer).
- **Plans are rows**: every limit (incl. `max_requests_total`,
  `max_members`, `quota_scope`, `audience`) edits live on the Abonnements
  screen; never hardcode a limit.
- **Seats**: enforced inside the org-plugin flow (`organizationHooks` →
  `assertSeatAvailable`) — invite counts pending, accept counts members.
  Never enforce seats only in UI or in a wrapper fn.
- **Invitations**: org-plugin endpoints + our hooks; invited roles
  buyer|viewer only; public `/invitation/$id` (id = capability); invited
  signups get NO personal workspace (user-create hook checks pending
  invitations).
- **Mail**: everything goes through `src/server/mail.ts` (fetch, no SDK).
  Modes: no key → log; MAIL_SILENT=true → log; else send. Mail failures
  return, never throw.
- **Sourcing**: store-first before any collection; connectors are pull-only
  modules behind `src/server/sources/types.ts`; dedup/provenance/confidence
  applied ONLY in `src/server/research.ts`; source+country scope are hard
  match-time filters; effective sources = enabled ∩ activated (null = all).
- **Clearing "the store" is two different acts.** `source_record` is mostly
  VERIFICATION registries, not discovery: on 2026-08-29 prod held 393 474
  registry-ca rows against 67 `global_web` ones, dev 1.8 M registry rows
  against 108. Only the **discovery** store can make a search warm, so a cold
  research test needs `ds.role = 'discovery'` deleted and nothing else.
  Wiping the registries would disable the existence check in the verification
  battery until re-pulled — and the QC/JP stores are **staff file uploads**,
  so for those it is not a re-pull, it is data loss.
- **Two source kinds** (2026-08-24, `src/lib/source-kind.ts`): dynamic
  (`global_web`) is fed ONLY through requests — never admin-triggered;
  static (`registry`/`import`) is admin-triggered as a FULL PULL, no scope —
  dedup makes every trigger idempotent. The request-time fallback collects
  from DYNAMIC sources only — a static connector must never fire mid-request.
- **Big stores are SQL-prefiltered** (C2b): candidate loading for sources
  above `BIG_STORE_THRESHOLD` filters by request-criteria name tokens using
  the scorer's OWN vocabulary (`src/lib/match-tokens.ts` — keep them shared,
  or the prefilter drops records the scorer would have matched).
- **Stores are disposable; suppliers are promoted** (2026-08-24, Phase D —
  BUILT): collections write `source_record` rows only; `supplier` rows are
  created ONLY by promotion in `createMatchesForRequest` (Top-N). Never
  write suppliers from a connector or collection path. Wiping a store must
  never impact requests/matches/reports — keep every load-bearing FK on
  `supplier`, never on `source_record`.
- **Containers never call each other** — Postgres (rows + pg-boss) is the
  only meeting point; worker owns `pipeline`+sweep, worker-research owns
  `research`; Redis is disposable (fail-open, sessions stay in Postgres).
- **Email verification IS enforced at login since 2026-08-28** (owner
  decision) — `requireEmailVerification` + `sendOnSignIn` in auth.ts;
  blocked attempts re-send the link; the seed verifies demo accounts.
- **Account lifecycle (2026-08-26/27)**: user deletions and workspace
  destruction go ONLY through `src/server/account.ts` (session-cache purge
  included). Removal from your only workspace deletes the account (UC-6
  re-interpreted); the tenant keeps the work (`created_by`/`uploaded_by`
  null out; display uses the `created_by_name` snapshot). The internal
  workspace is indestructible — enforced in TWO places since 2026-08-29,
  because one was never enough: `destroyWorkspace` refuses it, AND the
  `beforeDeleteOrganization` org-plugin hook does. The plugin ships its own
  `POST /organization/delete`, our `owner` role inherits `ownerAc`
  (`organization: ["delete"]`), and that route reaches the adapter with no app
  code in the path. Verified as a real hole on a throwaway internal-typed
  workspace — HTTP 200, row and members gone — then closed and re-verified
  (403 `INTERNAL_WORKSPACE_NOT_DELETABLE`, while an ordinary workspace still
  deletes). Deleting a user never deletes an organisation, so there is no
  cascade path. **Any future "cannot be X-ed" rule about a workspace belongs
  in an organizationHook, not only in our own fn** — the plugin's endpoints
  are as public as ours. `verification_status` is written ONLY by
  `src/server/verification.ts` (evidence-derived).
- **Account model (2026-08-26)**: signup forks individual|organization;
  organisation signups get NO personal workspace; organisation names are
  unique (case-insensitive, enterprise+internal); plan audience ↔
  `organization.type` is enforced in `assignPlanFn`; staff see customer
  ACCOUNTS on /interne/clients, never customer-org users on
  /interne/utilisateurs.
- **The transaction spine (P1, 2026-08-29 — migration 0033)**: external
  parties are ROWS, never users — every reference nullable + a NAME SNAPSHOT;
  **no splitting** (one accepted quote per request, enforced by the partial
  unique index `quote_one_accepted_per_request_uq`, and `accepted` is
  terminal); **closure is two acts by two actors** (`delivered → closed` is
  ILLEGAL, it must pass through `reviewed`; buyer owns `satisfaction`, staff
  owns `closed_by`); a contract's status is a FUNCTION of its party rows
  (`statusFromSignatures`) and the N/M indicator counts MANDATORY signatures
  only; expiry and the five list filters are DERIVED at read time, never
  stored, never a cron; `contract_event` is NOT `audit_log` (the journal is
  purged at 3 months, signature evidence must outlive it); money is
  `amount_cents` + `currency` and is NEVER converted.
- **Signatures split by who the party IS**, not by config: a party with a
  `user_id` signs `in_platform`; a party without an account is
  `manual_upload` by staff. No e-sign vendor is bought; `src/server/esign.ts`
  is the seam for the EXTERNAL path only.
- **Every instant is formatted through `src/lib/instant.ts`** (2026-08-29),
  which pins `OSI_TIME_ZONE` on the server and in the browser alike. Never
  call `toLocaleDateString` / `toLocaleString` / date-fns `format` on a
  timestamp directly: the web container has no TZ (so it is UTC), the
  visitor's browser does, and the two strings differ — that is a hydration
  mismatch by construction, and on a date-only stamp it names the wrong day.
  `suppressHydrationWarning` is NOT the fix (it leaves the server's UTC text
  on screen); it stays correct only for the relative "il y a 6 minutes" on
  DossierCard, where the drift is seconds.
- **A session opens in the user's PERSONAL workspace when they have one**
  (owner 2026-08-29, `databaseHooks.session.create.before` in auth.ts) — staff
  included. This **reverses the 2026-08-27 rule** ("staff land in the internal
  workspace; personal is a deliberate switch away"), and the reversal follows
  from the rule below it: the platform workspace now holds no customer data,
  so opening a session there drops staff into the one place they cannot file a
  need or act as a buyer. The elevated view becomes the deliberate act — you
  switch INTO OSI's workspace to do OSI's work. Fallback order is personal →
  internal → first membership, so an organisation signup (which never gets a
  personal workspace) still lands in its own org. Applied at session creation
  ONLY: the switcher writes `activeOrganizationId` on the session row, and
  re-deciding later would undo it.
- **OSI's own workspace holds NO customer data** (owner 2026-08-29): the
  platform workspace is for internal action only. `createRequestFn` refuses
  with `internal_workspace` when the active workspace's type is `internal`
  (`isInternalWorkspace` in workspace-guard) — that is the ONE choke point,
  because it is the only place customer data enters; every other buyer fn is
  already scoped to rows that cannot exist there, and a second guard would be
  the wrong shape the day staff act on a buyer's behalf. The UI stops
  offering what the server refuses: no intake form on `/demandes`, and no
  "Mes données" tab on the dashboard, `/demandes` or `/soumissions` — in that
  workspace it could only ever show zeros. **Staff keep their personal
  workspace** (owner) and switch to it, or to a shared buyer test account, to
  act as a buyer — where `effectivePlatformRole` already makes them exactly a
  buyer.
- **Outside the platform workspace you see only what you are INVOLVED in**
  (owner 2026-08-29). Requests, quotes and contracts were already
  workspace-scoped; the **supplier directory was not** — `getSuppliersFn`
  returned the whole platform-global pool to any signed-in caller, so a staff
  member in their personal workspace (and every buyer) received it. Now gated
  with `canSeeAllRequests(effectiveRole)`, i.e. staff standing in the internal
  workspace only; everyone else gets `getMyMatchedSuppliersFn` — the companies
  shortlisted on THEIR requests. Withheld on the SERVER, not hidden in the UI:
  shipping a directory the page will not render is still shipping it (the same
  rule that already withholds `discoveredByRequestId`).
  *Verified by calling the fns from both workspaces as the same staff user:
  platform → directory 2 · all requests 1; personal → every one of directory,
  matched, all-requests, all-quotes and contracts returns 0.*
  **"Involved" is wider than "shortlisted"** (owner 2026-08-29: *"buyer sees
  what is linked to them somehow"*). `getLinkedSuppliersFn` unions FOUR traces
  — matched on one of their requests · asked for a quote · the accepted deal ·
  a party to one of their contracts. The last three are load-bearing, not
  decoration: **matching is delete-then-insert**, so a re-run replaces the
  `match` rows and a supplier the buyer already solicited — or signed a
  contract with — would silently disappear while their quote still pointed at
  it. Supplier references are nullable on quote/deal/contract_party (the
  tombstone rule), so nulls are filtered before the lookup.
  *Verified in dev with three suppliers: one matched, one linked ONLY by a
  quote, one unrelated with the HIGHEST confidence score. The buyer saw the
  first two and not the third.*
- **Staff lists name their account and can be narrowed to one**
  (owner 2026-08-29): staff stand in the internal workspace and their "Vue
  globale" carries every customer at once, which is right for a queue and
  useless when the question is "where are we with account X". Every
  cross-tenant staff list therefore carries `organizationId` +
  `organizationName` on its rows and uses `AccountFilter` — the control keys
  on the ID (names are only unique by convention), lists ONLY accounts present
  in the data, hides itself below two, and any counts shown beside it must
  follow the selection or they promise rows the list cannot show. A buyer
  never sees it: one account, nothing to choose. **The account filter is
  MULTI-select** (owner 2026-08-29) — comparing two accounts is a real
  question — and an EMPTY selection means "all", so "show everything" and
  "show nothing" never share a representation. **A period filter rides beside
  it** on all four ops lists (`src/lib/period.ts`): semaine · mois · année ·
  plage personnalisée, compared on the OSI-zone CIVIL DATE rather than the
  instant, so a row stamped 23:30 in Montréal cannot fall into the next day's
  bucket for a viewer in Paris while the row on screen still reads otherwise.
  Each list passes the honest date — a soumission filters on when OSI ASKED, a
  request on when it was FILED, a supplier on when it entered the pool — and
  the contracts list's pending-dossiers block deliberately ignores the period,
  because outstanding work is outstanding whatever week it started in.
  Suppliers get **no account filter at all**: the pool is platform-global
  (ADR-001), and deriving an owner from the discovering request would leak
  which customer searched for a given part.
- **No prod deploys unless explicitly requested** — dev is the test ground;
  main accumulates.
- **ADR-001 (accepted 2026-08-26) governs supplier provisioning** —
  registries are verification-only (never matched, never
  workspace-selectable; stores = local verification tables, ~6-mo refresh),
  enrichment is demand-pulled (~3×N per request, never store-sized), the
  connector roadmap is demand-driven over **genuinely free sources only —
  the owner's HARD no-paid-data-subscription constraint (2026-08-26)
  excludes every paid feed/API, permanently (customs/BoL is closed)** —
  and intake goes form-first (category from the S1 taxonomy).
  Backlog/README text predating the ADR is superseded where it conflicts —
  update it, don't follow it.

### Start working

```sh
./scripts/dev.sh -d                 # dev stack → http://localhost:3010
./scripts/db.sh -c "select …"       # dev database (add `prod` for the VM)
./scripts/logs.sh dev worker        # watch the research pipeline
./scripts/deploy.sh                 # ship main to the VM
```

Quality gates are `npm test` (vitest, 355 unit tests as of 2026-09-13),
`npx tsc --noEmit` and `npx eslint src/` — all clean as of this commit.

### An empty Top-N crashed the worker — ✅ FIXED 2026-10-11 (prod 3026)

**A buyer's request sat on "Recherche mondiale" for 90 minutes** while the
worker crash-looped behind it. Reported by the owner; nothing in the product
said anything was wrong.

**What actually happened.** The research pass was a complete success: three
queries, 23 seconds, nine PVC paste resin manufacturers stored. The pipeline
then picked the request up to rank them and threw:

```
pipeline: job … FAILED — Error: values() must be called with at least one value
    at createMatchesForRequest (/app/src/server/matching.ts:360:33)
```

and went on throwing it every 60 s, because the stranded-request sweep is
designed to re-adopt exactly this state. Each retry was free — `already_ran`
skips research — so no money burned, but the dossier never moved.

**Two defects, one visible.**

1. **The crash.** `createMatchesForRequest` guards `candidates.length === 0`
   and then inserts `placed` without checking that anything survived the
   relevance gate. The gate is *designed* to empty the set — "presents fewer
   than N rather than padding" — and Drizzle throws on an empty `VALUES`. The
   guard now skips the insert; `matches.created {count: 0}` is still recorded
   and the request completes honestly.
2. **Why the set emptied**, which is the one that mattered to the buyer. The
   primary criterion was "PVC Paste Resin PSH25". Every digit-bearing token
   must be present (the 2026-08-22 rule that stops "ISO 9001" satisfying
   "ISO 8573-1"), `psh25` is one such token, and **Kaneka — who actually make
   that grade — write it "PSH-25"**. The hyphen split it into `psh` + `25`,
   so the exact manufacturer was discovered and then discarded, along with
   eight other genuine PVC paste resin houses.

**The fix** (owner's call, 2026-10-11: give the buyer all nine with the exact
maker on top). See README → §2 Scoring for the rules. In short: supplier text
is tokenized with separators collapsed as well as split (`haystackTokens`),
the criterion is not; and on the **primary row only**, a missing grade code
yields `partial` — eligible, at half credit — provided at least two
non-numeric words match, which is what keeps a lone "iso" from ever
qualifying.

**Verified three ways**, because unit tests cannot reach an empty SQL insert:

- 6 new tests in `matching.test.ts` (367 total), including the 2026-08-22
  regression re-asserted with the primary flag set.
- **The real pipeline in dev:** a request whose pool could not match it went
  `searching → matches.created {count:0, analyzed:16} → validating →
  report_ready` with no exception, where before it crash-looped.
- **The real request replayed** against the patched scorer: 9 of 9 eligible,
  Kaneka first at 75 % (`matched`), the other eight at 48 % (`partial`).
  An ordinary request re-matched to the identical Top-5 at identical scores,
  so the normal path did not move.

**Worth knowing:** `score_breakdown` now carries `partial` as an outcome and a
`partialCount`. Nothing renders it — checked — so the new enum value reaches
no `t()` call and cannot become the fifth missing-i18n-key bug.

### E13 · What the V6 document opens — 🔵 NOTHING BUILT (2026-10-21)

The *Architecture stratégique et fonctionnelle V6* describes a bigger product
than Parts I and II. Full analysis in [README §2c](README.md); the parcours is
drawn in [the parcours artifact](https://claude.ai/artifact/Bn6QLTgjbCf61ks2ghQm5N),
which carries two drawings since 2026-10-25: the 20 steps, returns and refusal
included, and **the money circuit** underneath. That second one is the piece to
put in front of Zack — it answers in a glance what §8 takes three pages to
state, namely that OSI is never on the money path.
What matters here is the distance to it.

**Both drawings are validated** (owner, reported 2026-11-14). The target is
therefore no longer moving under this epic — the gap table below is measured
against an agreed picture. It changes nothing about what is built, and the
legal reservation on the money circuit stays open until it is explicitly
lifted. A printable copy sits at the repo root: `OSI-Parcours-V6.pdf`.

**The work is cut in Phase V** (2026-11-14), further down: 34 tasks in seven
slices, each written to be executed cold, with the ten questions that are
still the owner's to answer and the default each task takes meanwhile. This
section stays the *why*; Phase V is the *what* and the *in which order*.

**Of V6's twelve "étapes confirmées", five are fully in production.** Four are
partial, three do not exist. Verified against the code, not assumed:

| Step | V6 says | Today |
|---|---|---|
| 02 | the AI clarifies, reformulates, asks what is missing | `parse-criteria.ts` — deterministic regex, *"zero tokens, no AI stage"* |
| 03 | cahier des charges + `KPIProfile v1` | no entity at all |
| 04 | the buyer validates the spec | no state between `draft` and `received` |
| 06 | KPI #1 yields an internal shortlist | one scorer, and its Top-N goes straight to the buyer |
| 07 | suppliers register and answer in a portal | staff email them; answers are typed in by staff |
| 08 | partners enrich the five best offers | no `PartnerCase`, no `PartnerEnrichment` |
| 09 | KPI #2 re-ranks on landed cost and risk | does not exist |
| 10 | release is a **policy, default manual** (owner, 2026-10-22): staff validate and send, automatic built for and switched on later | `demandes/$id.rapport.tsx` shows need, criteria, method, results — no landed cost, no partner data, no trust score, and **no ranking explanation: `score_breakdown` is computed and stored but rendered by no route** |

**The decisions taken on 2026-10-21**, each with what it costs us:

- **The buyer sees no supplier before the Decision Pack** (2026-11-14).
  Between validating the cahier and receiving the pack, the dossier shows
  progress and counts only. So the Top-N the buyer reads today becomes OSI's
  internal shortlist, and *"the buyer picks who is asked"* — ADR-002's first
  acceptance decision, built as P2 — is retired: OSI picks. Phase V, V04–V05.
- **The plan decides who enters the V6 flow** (2026-11-14).
  `plan.quotes_enabled` stays the line: without it a request ends at the
  Top-N report as today; with it, the request goes on to shortlist, RFQ and
  pack. No new plan dimension, and the owner still moves the line from
  Abonnements.
- **Staff send the RFQs** (2026-11-14) — they confirm the KPI #1 shortlist
  and the whole batch leaves in one act. Not automatic on KPI #1 finishing.
  One send means one clock, which is what makes the window's two readings
  agree.
- **Suppliers get accounts.** Reverses Part II §2 and its two-audience
  guarantee, which every tenancy guard was written against. Partitioning
  becomes mandatory: a supplier must never see competitors' prices, rankings
  or identities, nor internal notes or OSI revenue.
- **A silent supplier is excluded, not chased** (2026-10-24). But excluded is
  not unrecorded: `no_response` exists because never answering is the
  strongest negative the platform owns, so a skipped quote must not be left
  dangling in `requested`. And it must not be stamped blindly either — when
  staff release early the supplier never had their full window, and blaming
  them for OSI's timing is the same error `sent_at` was added to stop.
  Distinguish *expired on them* from *we closed first*.
- **Closing early requires a mandatory note** (2026-10-24) — stored with the
  release, not optional. It is what makes a short pack accountable, and the
  corpus of reasons is the only honest evidence for or against automating.
- **The RFQ window closes on 5 offers, the delay (72 h, configurable), or staff releasing early.**
  Nothing exists: no window, no deadline, no reminder, no setting. The one
  piece already in place is `SUPPLIERS_RETURNED`, which defaults to 5.
- **The Decision Pack is a read-model** over `Offer` + `PartnerEnrichment`
  ordered by `KPIResult` — not a document to author. It should store which
  versions were shown, in what order and when, which is what replaying a past
  decision needs.
- **One settlement partner per dossier** (2026-10-25). Globex and escrow.com
  fill the same slot and are chosen per project, never used together — the
  first real case of V6's interchangeable-partner principle, one adapter and
  two providers. Whichever settles a dossier collects **OSI's 3 % fee** and
  remits it, so there is no second route for the fee and nothing to reconcile
  between two money paths. The rate is **configurable and added on top** of
  the transaction amount; OSI never holds the commercial funds.
- **Release is a switch whose default is manual.** Staff validate and send the
  pack; the automatic path is designed in now and turned on later. So build a
  mode resolved like the other sourcing knobs, not an `if` in the pipeline.
  Three pieces of work, none of which exists:
  - ✅ **BUILT 2026-11-14 (Phase V · V01).** a **platform settings store and an internal Paramètres page** — the owner
    wants the mode set from OSI's own Paramètres (2026-10-22), as **one global
    value applying to every client, with no per-client or per-category
    override**, and there is nowhere to put it: of 40 tables the only config stores are
    `sourcing_rules` (per workspace) and `plan` (per plan), and no internal
    settings page exists. Build it once and the knobs still stuck in env vars
    — `SUPPLIERS_RETURNED`, the 72 h window — get a home too;
  - a **staff notification when the window closes** (2026-10-24) — a new
    `NOTIFICATION_TYPES` entry gated on `deals`, following `quotes_requested`.
    Note the repo's own i18n registry test will fail until it carries FR and
    EN labels;
  - a **queue of packs awaiting release** — owner, visible age, so none sits
    on a desk unaccounted for. Still needed alongside the notification: one is
    read and forgotten, the other is a list that does not go away;
  - **four actions on that queue** (2026-10-25): approve, correct, relaunch,
    refuse. Correct needs the computed order stored beside the shown order,
    the same demand V6 already makes of KPI #2. Relaunch reuses the re-ask
    shape from deploy #36 and must say whether held offers survive and whose
    clock restarts. **Refuse adds a terminal state the request machine does
    not have** — `report_ready` is wrong and `cancelled` means the buyer
    withdrew — plus a message to a buyer who has waited through a window and
    a review;
  - **stored release provenance** — when, and whether a person or the system
    did it. An irreversible side effect is stored, never derived;
  - **both routes, everywhere** (2026-10-25) — a supplier may refuse the
    portal, so staff must still be able to key in a quote, upload a signed
    contract and file documents on their behalf. Every supplier-facing feature
    is therefore two features. Two things to get right: `recordedBy` becomes
    "not from the supplier's own hands" rather than "staff keyed it, because
    they have no account" — its schema comment says the latter and is now
    wrong — and `responded_at` must carry the supplier's time, not the hour
    staff got round to typing it, or OSI's lag corrupts the response-time
    signal exactly as it did before `sent_at` was added.
  - **two new surfaces, not two new roles** (2026-10-25) — the supplier portal
    and the Partner Hub are their own views, and the scoping rule behind them
    is new: every guard today asks which workspace the session is in, and a
    supplier belongs to none. They are scoped by the rows they are a party to
    — quotes addressed to them, deals they won, contracts naming them. That is
    where a mistake leaks one supplier's price to another, so it is worth its
    own tests before either surface ships.
  - **external account setup from the invitation link** (2026-10-25) — free,
    and **live immediately: no approval**, since the link is the vouching.
    No moderation queue for this path, and no wait eating the supplier's 72 h.
    Two cautions remain: these accounts sit outside the plan ladder, so
    `plan`/`subscription` must not gate them; and if an unsolicited signup
    route is ever added, *that* one needs a human, because nothing vouches
    for it.
  - **a record of what review changed**, not just that it happened. Switching
    to automatic is only defensible once review has stopped altering packs,
    and that is unknowable unless corrections are captured.
- **The buyer's wait is the sum, not the window.** 72 h of RFQ plus two days
  on a desk is five days from where the buyer sits. Release time belongs
  beside response rate as something measured rather than assumed.

**Blocked on a decision, not on code:**

- ~~Does the invitation let a supplier answer without an account first?~~
  **Decided 2026-10-22: account first.** New work it creates: supplier
  registration from an invitation, and a response-rate measure — if
  suppliers do not register, the 5-offer window closes short and
  `no_response` stops meaning what the schema says it means.
- ~~Does the 72 h run from the RFQ being sent, or from the first offer?~~
  **Decided 2026-10-22: from `quote.sent_at`.** Not `requested_at`, which
  would spend the supplier's window before anyone wrote to them — the same
  reasoning that put `sent_at` in the schema on 2026-09-12. Leaves two
  details: what the window does when `sent_at` is null (it is nullable —
  Phase V, D9), and ~~whether the clock is per supplier or per request~~ —
  **decided 2026-11-14: per round.** One clock per batch, shared by every
  supplier in it; `rfq_round.closes_at` is the only deadline (V06).
- ~~Can escrow.com pay a third party (OSI's fee) from the same transaction?~~
  **Answered 2026-10-25: it collects the fee and remits it**, as Globex does.
  What stays open is the legal half, and only that: whether the partner can
  remit without OSI being deemed to hold the commercial funds — Zack's first
  question, and the reason nothing financial should be built yet.
- ~~Which partners are mandatory before a Decision Pack exists?~~
  **Decided 2026-10-24: none for now.** Step 08 blocks nothing; enrichment is
  opportunistic. Consequence to plan around: with no partner data, KPI #2 has
  no landed cost, duties or transport to score on, so it ranks on the same
  facts as KPI #1 — and the pack's total-cost block, which is most of what
  distinguishes it from today's report, is empty or estimated.

**Unchanged:** the standing constraint on paid data providers, and everything
in Parts I and II that V6 does not contradict.

### Two things deploy #41 uncovered (2026-10-11)

Neither was caused by the matcher fix; both were found while verifying it.

**1 · Outbound mail is DOWN — SendGrid is out of credits.**
✅ **RESOLVED 2026-10-13 (deploy #42)** — moved to Resend; verified from prod
with an incomplete payload, which returned `422 Missing to field`, i.e. it got
past auth and domain verification and only rejected the payload. The paragraphs
below are kept as the record of the diagnosis.
The moment request 3026 finally reached `report_ready`, the notification
failed:

```
mail: SendGrid refused (401) — {"errors":[{"message":"Maximum credits exceeded"}]}
```

The buyer waited 90 minutes and then was never told the report was ready.
The in-app bell did show it — which is exactly the redundancy the bell was
built for — but email is the channel that reaches someone who is not
looking at the tab. **Scope is unmeasured:** the app containers had just
restarted, so their logs begin at the restart and the one refusal above is
the only mail attempt they have seen. Every earlier attempt is gone with
the previous containers. The free tier's quota is the suspected cause, not
a credential fault: 401 with that body is SendGrid's out-of-credits
answer, not a bad key. Decide whether to pay, switch provider, or accept
in-app-only notification — and until then **assume no transactional email
is being delivered**, including password resets and signature invitations.

**What was verified, and what it means.** The key is fine: it carries
`mail.send`, and the account endpoints 403 only because it is a restricted
key. Probed with a deliberately invalid payload, SendGrid answers **401
before it validates anything**, which is account standing, not the request.
This is not a code fault and no code change can lift it. Worth knowing:
**SendGrid retired its free tier in May 2025** — what exists now is a 60-day
trial capped at 100/day, and sending stops dead when the trial ends. A
trial-cap breach resets at midnight UTC; an ended trial does not. Lifting it
needs somebody to sign in and pay, or the adapter pointed at another
provider — which is a one-file change by construction.

**The defect underneath it is fixed.** The outage was not the bug; losing
the mail was. `sendMail` returned `{ok:false}` and four of its five callers
threw the result away. Failed messages now land in `mail_outbox` and the
worker retries them — see README → Mail delivery modes. **When the account
is restored, the backlog drains on its own**, no resend step. Verified end
to end against a real Postgres and a stub reproducing SendGrid's exact 401
body: refused → kept pending · immediate flush → skipped by backoff · due
and still down → attempt 2, still pending · a 403 → abandoned at once, never
retried · credits restored → sent, queue empty · a healthy send → no row at
all. Plus 14 unit tests on the rules (`src/lib/mail-retry.ts`).

**Still open here:** nothing retroactive. The messages lost before this
shipped — 3026's `report_ready` among them — were never recorded and cannot
be recovered. Henrik has an unread in-app notification and no email.

**1b · Email was a single point of failure for ACCESS — ✅ FIXED
2026-10-13.** Separate from losing mail, and worse: verification is enforced
at login and a password reset arrives only by email, so anyone who could not
receive our mail could neither get in nor get back in. The outbox does not
help someone locked out *today*. Staff can now **mark an address verified**
and **issue a real one-hour reset link** to hand over by phone, from
`/interne/utilisateurs` — both gated on `users`, both audited, neither
weakening the rule they rescue (a human vouches instead of a link; the person
still chooses their own password). The link is captured from our own
`sendResetPassword` callback rather than minted, and the capture *waits* for
that callback, since better-auth does not promise to await it.

**2 · Nine suppliers passed the gate; the buyer sees five.** The fix
restored all nine PVC paste resin makers to eligibility, and `TOP_N` —
`SUPPLIERS_RETURNED`, default 5, overridable per plan via
`plan.suppliers_returned` — then presented the top five. That is the
designed behaviour, and worth stating plainly because it is not what
"give them nine" sounds like: the fix changed nine candidates from
*discarded* to *ranked*, and the plan decides how many of those a buyer
actually receives. Raising the number is a plan setting, not a code
change. Open question: whether the dossier should say "5 of 9 shown"
rather than leaving the buyer to assume five is all there was.

### A destroyed workspace takes its files with it (2026-12-28)

Found while writing the privacy policy: the text could not honestly say that
deleting an account erases what was uploaded. Destroying a workspace with no
contract and no deal deleted the organisation row, the cascade took its `file`
rows, and a row is the only thing that knows where its bytes are — so the
uploads stayed on the volume for ever, belonging to nobody. Owner, 2026-12-28:
"Fix the gap".

- `destroyWorkspace` ([`src/server/account.ts`](src/server/account.ts)) now
  reads the workspace's storage keys **before** the cascade, inside one
  transaction that first locks the organisation row — an upload inserts a
  `file` row that references it and waits on that lock, so none slips in
  between the reading and the delete. Then the organisation goes, then the
  bytes.
- **Rows first, bytes second** — the reverse of the retention sweep, on
  purpose. In the sweep a failure must leave a document that still downloads.
  Here the workspace is already gone by its owner's decision, and bytes
  removed before a delete that then failed would leave a live workspace full
  of dead links.
- Removing the bytes never throws: one key that cannot be removed is logged
  and the rest goes on, as does the deletion of the members' accounts.
- The `workspace.destroyed` audit entry now carries `files` and `bytesFreed`.
- **An archived workspace is untouched**: contracts and dossiers keep their
  files.

**Checked** on a copy of prod (backup `osi-20261228-140230`, throwaway
database and a scratch upload folder, both removed): a plain workspace with
two files, one behind a `document` row, is destroyed, its bytes and their
folders are gone, its only member's account is deleted, the audit entry reads
2 files and 24 bytes; a workspace with a deal is archived and keeps its file;
a workspace whose bytes were already missing is destroyed without error;
another workspace's file is untouched. 1096 tests.

**Nothing to clean on prod**: read on 2026-12-28, the `file` table has 0 rows
and the upload volume holds 0 files, although one `workspace.destroyed` entry
exists — that workspace had uploaded nothing that remains.

**The archive rule stays as it is** (owner, 2026-12-28). Asked whether a
workspace that received supplier offers but never accepted one should be kept
too: "no need to keep offer, there is no legal or finance aspect there". So a
contract or a deal archives a workspace, and nothing else does; offers and
their documents go with a destroyed workspace.

**Still open.** Nothing purges an archived workspace at the end of its six
years. A crash between the delete and the removal of the bytes would still
leave them behind; nothing walks the volume looking for files without a row.

### Legal pages, read-and-accept, and the editor in the dashboard (2026-12-28)

Owner, 2026-12-28: "we need to work on cookies and acception with terms and
condition and anything a website should have", then "when create an account
user need to read and accept terms and condition", then, mid-build, "can we
add a way to edit those page from osi dashboard". Three answers fixed the
shape: the editor is built now with the texts in the database; all five pages
are editable; staff choose at each publication whether accounts accept again.
The design is in README §1 "Legal documents — read, accept, and who edits
them"; this entry holds what was checked and what stays open.

**Built** (migration **0070**: `legal_version`, `legal_draft`,
`legal_acceptance`):

- Five public pages under `/legal/*`, linked at the foot of every page — the
  public home, the sign-in pages, the product, the supplier portal (which
  links the SUPPLIER's terms) and the Partner Hub.
- **Documents légaux** (`/interne/documents-legaux`, permission `settings`):
  draft, preview, publish, history, and the "ask accounts to accept again"
  choice.
- Read-and-accept on `/signup`, on the supplier invitation and on the partner
  invitation, each enforced on the server; `/acceptation` for Google sign-ins
  and for accounts older than a publication.
- A cookie notice that informs and does not ask (OSI sets no measurement or
  advertising cookie); the two typefaces served by OSI, no call to Google
  Fonts.
- Security headers on every response; an unknown address answers 404 to an
  anonymous visitor (it redirected to sign-in); `robots.txt` and
  `sitemap.xml`.

**Checked on a copy of prod** (dump `osi-20261207-202005`, throwaway database,
silent mail, test accounts; dropped afterwards). In the browser: nothing is
asked while nothing is published; publishing version 1 of the client terms and
of the privacy policy makes `/signup` list both, the box stays greyed until
each was scrolled to the end and marked read, the account is created and two
rows are written (`signup`, `read_to_end` true, user agent kept); a buyer that
existed before is sent to `/acceptation` from any page, accepts, and lands
where it was going (two rows, `gate`); version 2 published WITHOUT "accept
again" does not interrupt that buyer, version 3 WITH it stops it again and
lists that one document; the staff owner is never asked; a supplier invitation
and a partner invitation each list the privacy policy and record it;
publishing the supplier terms afterwards stops the supplier at its next page.
By direct calls: `/sign-up/email` without the acceptance, or naming an older
version, answers `TERMS_NOT_ACCEPTED`; both invitation redemptions answer
`terms_required` and create no account. 1096 tests; `verify-build.sh` passes
(192 SSR chunks, no cycle, boot 200); the built site references no Google font
host.

**Not checked.** Google
sign-in through the gate (no Google credentials in dev) — it relies on the
same `legalPending` flag as the buyer above. The dark theme and a phone width
were looked at on `/signup` and on two legal pages only.

**Open — owner or counsel.**

1. **The texts.** ~~All five built-in texts are placeholders except the cookies
   page.~~ **Version 1 of the two terms and the privacy policy is published on
   prod (2026-12-28)**, drafted in this session from how the product works,
   in French and English. **They have not been read by OSI's counsel.**
   Choices in them that are the owner's or counsel's to confirm: a liability
   cap of the greater of twelve months' payments or CAD 500 (a flat CAD 500
   for suppliers); a twelve-month non-circumvention clause in both terms;
   thirty days' notice before reducing a paid plan; professional use, with a
   clause that leaves consumer-law rights intact; French prevails; Québec law
   and the courts of Montréal. They name « OSI Solutions, entreprise établie
   au Québec (Canada) » — the legal form, enterprise number, address and the
   server's location were not known and are to be added in a version 2, which
   need not ask anyone to accept again. The privacy policy states six years
   for an archived workspace, and nothing purges one yet. The cookies page
   and a short legal notice were published the same day. **A
   published version cannot be withdrawn**, only replaced.
2. **Existing accounts** are stopped at their next visit once a document they
   owe is published. That includes the testers on prod.
3. **The gate is at the route level.** A server function called directly by an
   account that has not accepted is not refused on that ground.
4. **Deleting an account deletes its acceptances** (`ON DELETE CASCADE`).
   Whether the proof must outlive the account is a legal question.
5. **Partners** accept the privacy policy only; there is no partner contract.
6. **A full Content-Security-Policy** is not set — only the framing rule.
7. `seed.ts` signs accounts up without an acceptance: on a database where the
   terms are published, the seed's sign-ups are refused. Dev has published
   nothing.
8. The supplier and partner invitation pages speak the invitation's language
   while the shell around them (title, footer links) follows the visitor's —
   older than this work, visible now that the footer has words in it.

### Account types shown as Basic and Pro; the plan Pro becomes Plus (2026-12-07)

Owner, 2026-12-07: "Account type: Individual, Organisation become: Basic and
Pro". Asked what to do with the existing plan named Pro, which belongs to
individual accounts: rename it too. Asked which codes: "change the code to
match".

- **Labels** (both locales, same words in French and English): the signup
  choice (`auth.accountTypes.*`), the two tabs of Abonnements
  (`plans.tabIndividual`, `plans.tabOrganization`), the two tabs of Clients
  and the subtitle above them (`clientsAdmin.*`).
- **The plan**: migration **0068** renames the individual paid plan — name
  `Pro` → `Plus`, code `pro` → `plus`, id `plan-pro` → `plan-plus` — and moves
  its subscriptions in the same statement (`subscription.plan_id` has no ON
  UPDATE CASCADE). Nothing in the code looked that plan up by code or id; the
  two upgrade messages that name it (`settings.quotesNotIncluded`,
  `soumissions.planRequired`) now say Plus, Basic and Pro.
- **Unchanged**: the internal values `individual` / `organization`
  (`user.account_type`, `plan.audience`), the word "organisation" where it
  means the company (its name, the Organisation tab of Paramètres, the signup
  hints). The
  dev quick sign-in buttons on `/login` still read "indiv." and "org".

Verified: the migration run on a copy of prod's dump of the same day
(`osi-20261207-180240`), with one subscription moved onto the plan first to
exercise the foreign key — the plan row and the subscription both end on
`plan-plus`, no orphan, and a second run changes nothing. On prod's data that
plan had no subscription (9 on Free, 4 on Internal, 1 on Essai Organisation).
In the browser on dev: signup shows Basic | Pro; Abonnements shows the tabs
Basic · Pro · Interne; Clients shows « Comptes Basic (1) » and « Comptes Pro
(1) ». 1060 tests, `tsc` clean. The plan card reading Plus was then seen on a copy of prod with the migration
applied (see deploy #55's verification). The dev database has not taken the
migration; it will at its next `migrate`.

**Then, the same day (owner: « renomme aussi "Essai Organisation" en "Essai
Pro" »):** migration **0069** renames the trial plan of a Pro account — name
only. Its code stays `org_trial` and its id `plan-org-trial`: the signup looks
the plan up by that code (`src/server/auth.ts`), and the code matches the
internal value `organization`, which did not change either. No text in the
locales named that plan. Run with the real migrate command on a copy of prod
taken after deploy #55 (`osi-20261207-201817`): 69 → 70 migrations, the row
reads « Essai Pro », its one subscription is untouched, a second run changes
nothing. Not opened in a browser: the name is drawn from the row, as Plus is.

### The soumission flow, walked end to end — one hole closed (2026-12-07)

The owner asked whether the steps after the Top-N would work for the tester
whose searches had just been repaired. They had never been run on prod: its
three quotes (requests 3020, 3021, 3025, asked 2026-09-12 to 2026-10-11) are
all still `requested`, none marked sent, none answered. So nobody has recorded,
compared or accepted an offer there.

**The walk** — on a throwaway local database restored from a prod dump taken
at 16:11 (`backups/osi-20261207-161127.sql.gz`), the deployed code, mail
silent, two test accounts (a buyer added to the tester's workspace, a
`manager` in the internal one), in the browser. Request 3040, report flow:

| Step | Result |
| --- | --- |
| Buyer ticks 3 of the Top 5, « Demander une soumission » | 3 `requested` quotes, `quotes.requested` event, audit row, one alert per staff member |
| Staff, standing in the internal workspace, open Soumissions | the three rows; the contact address where one exists, « Aucun contact » otherwise |
| « Marquer comme envoyée » | `sent_at` stamped |
| « Saisir l'offre » ×2 | `received`, `channel = staff`, validity one month; `quote_received` to the requester each time |
| « Sans suite » (sans réponse) | `declined` / `no_response` |
| Buyer accepts one offer | `accepted`; the other received offer `declined` / `lost`; matches `selected` / `rejected`; a `deal` opens and `/dossiers/<id>` renders |
| Request 3039, workspace on `free` | the plan banner, no checkboxes |

**The hole** — after the acceptance the request page still offered the
checkboxes, and ticking a supplier never approached created a new `requested`
quote and alerted staff. `requestQuotesFn` looked for an accepted quote only
among the quotes of the suppliers being asked. **Fixed**: the rule is now the
pure `planSolicitation` in `src/lib/deal-status.ts`, fed every quote of the
request (7 tests, among them the exact case); the page hides the solicit bar
and the checkboxes once the request has a dossier. Checked again on a fresh
copy: a stale page that still shows the checkboxes gets « Une offre a déjà été
acceptée pour cette demande. », no quote and no alert are written, and a
reload shows ranks instead of checkboxes. 1060 tests pass.

**Seen on the way, not changed — each is a decision, not a bug fix:**

- **A supplier still `requested` when another offer is accepted stays
  `requested`.** `acceptQuoteFn` closes out only the `received` siblings
  (`lost`). Staff keep a « Saisir l'offre » row for a request that is settled,
  and an offer keyed in there would show the buyer an « Accepter » button that
  can only answer `already_accepted`. Closing them needs a decline reason:
  `lost` would say they answered and lost, which they did not.
- **The staff alert links to `/soumissions`, which is empty from a personal
  workspace.** Staff powers apply only in the internal workspace
  (`effectivePlatformRole`), so a staff member who follows the link from their
  own workspace reads « Aucune soumission ».
- **« Accepter cette offre » commits on one click** — no confirmation, and
  `accepted` is terminal.
- **A staff member who is also the buyer gets no alert for their own ask**
  (`exceptUserId`), which is the case of the tester: a `manager` whose personal
  workspace is on the `internal` plan.
- Console only, dev only: the dashboard feed logs `MISSING KEY
  contrats.event.*` for every row, because the fallback label is looked up
  eagerly. The labels on screen are right.

**Not exercised:** a real send through Resend (mail was logged, not sent),
contracts and the dossier's later steps, the document upload on an offer, and
the pack flow (off on prod).

### The search cap that ate the results — ✅ FIXED 2026-12-07

**Prod requests 3036–3040 (2026-11-20 → 2026-12-07, one tester) each reached
`report_ready` with zero suppliers**, each on a research run recorded as
`succeeded`. The tester reported it after two weeks. The last good search was
3034 on 2026-11-15, three days before deploy #49.

**What happened.** Deploy #49 (`d5d7c7e`, 2026-11-18) made the search follow
the plan's `model_tier`. Prod's plans are `balanced` (free, internal, trial)
and `best` (paid), so the search left `claude-haiku-4-5` with the basic search
tool for `claude-sonnet-5` with `web_search_20260209`. That tool is not called
once per query: the model writes a script that runs the searches and filters
the pages. And `max_uses` — set to the budget, 3 — kills a script that asks
for a fourth search, with everything the script had fetched. Reproduced in dev
on request 3040's brief, first try:

```
script: 4 queries → searches 1-3 run and are billed → search 4 refused
        → "Server tool use limit exceeded during code execution." return_code 1
then:   5 direct searches refused (`max_uses_exceeded`), 3 more scripts killed
text:   "I've hit a hard limit on search tool usage for this turn and cannot
         retrieve any web results right now…"
research/extract: 1160c of findings → 0 candidates
```

Nothing was wrong with the brief, the queries or the extraction. The model
never saw a single result. The API documents the behaviour in one sentence
(web search tool, "Max uses"); it was not read before #49, and **#49 shipped
without one search on `balanced`** — the registry's figures for that tier
dated from August.

**The fix, in two deploys the same day** (`src/server/ai/research.ts`, README
"The search is called directly, never from a script"):

1. **Deploy #52 (`833dcd4`)** kept the scripts: the model was told its budget,
   the cap was doubled, and a pass whose script died and that named nobody was
   searched again with direct calls. Checked against the real API on 3040's
   brief: `balanced` 9 and 12 suppliers, `best` 13. Then one search run inside
   prod's research worker: **the first pass was cut off at `max_tokens` with
   nothing written** (three billed searches, $0.29), and only the direct-call
   retry produced the answer — 15 suppliers.
2. **Deploy #53** therefore drops the scripts altogether: direct calls on every
   tier (`allowed_callers: ["direct"]`), the output limit from 8,000 to
   16,000, and a pass cut off before naming anyone is a **failed** run
   (`IncompleteSearchError`), never an empty success. Direct calls measured
   cheaper and faster than the scripts on the same brief — `balanced`
   $0.16–$0.19 and 61–78 s against $0.41–$0.47 and 132–155 s, with 13–15
   suppliers against 9–12. On `best` the two are level: $0.32 and $0.42
   direct (two runs, 10 and 13 suppliers) against $0.43 from scripts.

Both versions log the findings whenever extraction makes nobody of them.

**Still open:**

- ~~Requests 3036–3040 are sealed~~ — relaunched 2026-12-07, see START HERE.
  The general case stays: a `succeeded` run that found nobody can only be
  re-run by hand, as was done here; the dossier offers nothing.
- **Nothing alerts staff to a streak of empty runs.** A run that found nobody
  after billed searches looks like success on every screen; this one was
  found by a tester, after seventeen days.
- The free and trial plans search on `balanced` at about $0.17 a search,
  against ~$0.06 on `cheap` (August figure). A pricing question, not part of
  this fix.

### A research pass that never searched — ✅ FIXED 2026-09-07

**Prod request 3018 ("dome", Renaud, 2026-08-30 14:38) reached `report_ready`
with zero suppliers and zero matches**, and every layer of the system called
that a success. The owner found it a week later.

**What happened.** The search phase called the API, got HTTP 200 back, and the
response contained **one `text` block and no `server_tool_use` block at all**:

```
research/search: model=claude-haiku-4-5 turn 1 stop=end_turn blocks=[text]
                 queries=0 findings=1095c in=2654tok out=290tok est=$0.004
research/extract: 1095c of findings → 0 candidates
```

The model answered from its own memory instead of searching. Extraction then did
exactly the right thing and that is *why* the count was zero rather than wrong:
`EXTRACTION_SYSTEM` forbids inferring a country or a website and drops any
company whose country it cannot determine, so evidence-free prose yields no
rows. **The empty result was the safety net firing** — it just fires
identically to "the web holds nobody for this need".

**Why nothing caught it.** Three independent judgements, each defensible alone:

1. `withRetry` only retries `APIConnectionError`, 429 and 5xx. A quiet model is
   a 200, so it is not transient and was never retried.
2. `source_run` was written `succeeded`, `error: null`.
3. `research_run` recorded — and this is the line that says it plainest —
   `status: succeeded`, `queries: []`. *"I ran zero searches, and that went
   fine."*

Then research's documented failure-tolerance (*"an enrichment step, not a
precondition"*) carried the request through `matches.created {count:0}` to
`report_ready`. All green, $0.004 spent, buyer told nothing.

**Why it was permanent.** `runResearchForRequest` skips any request that already
holds a `running`-or-`succeeded` run — an idempotency guard written to stop the
recovery sweep paying for the same searches twice. A zero-search "success"
therefore **sealed the request for good**: re-enqueueing research returned
`already_ran` and exited without searching. That, not the missed searches, was
the expensive half of the bug.

**It is variance, not the brief.** The identical brief resampled 8 times
against the same model and tool searched **8/8** (2-4 queries each). So a
sub-~12% sampling event, which is why one fresh pass is a real fix.

**The fix, in two parts:**

- `searchPhase` now runs up to `SEARCH_PASSES` (2) whole passes and **discards
  a pass that issued no query**, resampling instead of returning it. Exhausted,
  it throws `NoSearchesError` — a named failure, deliberately NOT folded into
  `isTransient`, because that call did not fail: it succeeded at producing
  nothing. The retry resamples the SAME brief with the SAME prompt on purpose;
  nudging the model ("you MUST search") would ship a prompt variant that cannot
  be tested against the failure it claims to fix. A silent pass buys no
  searches, so the retry costs tokens only.
- `runResearchForRequest` counts dynamic sources **attempted vs failed**, and
  when every one of them threw it writes the run `failed` (with the error) and
  records `research.failed` rather than `research.completed`. The pipeline still
  continues and still ranks the existing pool — but the `already_ran` guard no
  longer seals the request, so a re-enqueue actually re-runs. This fixes the
  whole class, not just the silent pass: **any** source that threw used to
  produce a `succeeded` run with zero candidates.

`research_failed` already had bilingual labels ("Recherche web indisponible —
analyse de la base existante"), so the buyer's timeline needed no new i18n.

Covered by `src/server/ai/research.test.ts` (4 tests, the Anthropic client
mocked): a silent pass is resampled and the retry's work is what returns; two
silent passes throw; a pass that searched is not resampled; and a pass that
searched and honestly found nobody still returns empty rather than throwing —
that last one is the distinction the whole fix rests on.

**Verified on prod, not just in tests.** Request **3019** was created as Renaud
with byte-identical criteria and left for the worker's own sweep to adopt:
3 queries, 9 candidates, 9 stored, **5 promoted** (MegaDome, GGS, Cover-Tech,
Bulk Storage, Kit Buildings — all at the 70-point AI ceiling), `report_ready`
in 62 s for $0.061.

**What is still NOT fixed (deliberately out of scope):**

- A request can still reach `report_ready` with an empty Top-5 and **say
  nothing to the buyer** about why.
- ✅ **The re-run is now a button** (2026-09-07, same day) — see below. Still
  no *automatic* re-run: the sweep only re-adopts
  `received`/`searching`/`validating`, so a human decides.
- **The findings prose is never persisted** (not on `source_run`, not on
  `research_run`), so a future silent pass is undiagnosable beyond its one log
  line. That is how we lost the ability to know what 3018's 1095 characters
  actually said.
- ⚠️ **`max_uses` may not be a hard cap.** Passing `max_uses: 1` produced 2-4
  `server_tool_use` blocks in the 8-sample probe. If that holds,
  `RESEARCH_SEARCHES = 3` is not capping the bill either. **Unverified** — it
  was a side observation, and it needs its own check before anyone relies on
  that budget.

### Re-running a failed research — the button, and why only failed

`rerunResearchFn` (src/lib/requests-fns.ts) + the card on `/demandes/$id`.

**Only a FAILED run gets the button.** A pass that searched and honestly found
nobody is an *answer*; re-running it buys the same answer for the same $0.06.
A pass that never ran is not an answer. The fn re-reads the LATEST
`research_run` and refuses anything but `failed` — which also blocks a double
click for free, since a `running` run is not `failed`.

**Two things had to change for it to actually work**, and both are easy to get
wrong:

1. **`report_ready → searching` is now a legal transition**
   (`REQUEST_TRANSITIONS`). Without it the re-run collects suppliers into the
   store and they **never reach the buyer's Top-N**: the research worker hands
   back to the pipeline queue, and `handlePipeline` does nothing at all to a
   `report_ready` request. So the fn sends the request back to `searching`
   FIRST, then enqueues research. Order matters.
2. **`transitionRequest` clears `completed_at` on any move to `searching`.**
   Otherwise a reopened dossier claims it finished before it did.

The match-creation block is guarded by `if (!existing)` — fine here, because a
request whose research failed has no matches. A re-run on a request that DOES
have matches would skip matching entirely; nothing offers that today, and
anything that later does must deal with it.

**Who may click it** — the same two-sided rule in both places, derived
server-side into `RequestDetail.canRerunResearch` so the button is never shown
to someone the fn would refuse:

- the owning workspace with a **working seat** (`requireMember(…, "buyer")`) —
  a viewer may read a dossier, never spend on it;
- **staff** with `requests.all`, from the internal workspace, on a foreign
  dossier — they are the ones who notice.

Refused outright on `cancelled` and `closed` requests: reopening one of those
is a new request, not a re-run.

`researchFailed` is derived at read time from the latest run, never stored, in
line with the rest of Phase P. Verified in the browser on the dev stack, both
branches: buyer sees the card on their own dossier and the re-run drove a real
pass (3 queries → 4 candidates → 4 matches, card replaced by the Top-5); staff
in the internal workspace see it on another workspace's dossier.

Covered by `src/lib/request-status.test.ts` — including that `report_ready` did
NOT become a general re-entry point and that the terminal states stayed
terminal.

### Event labels interpolate — pass the params or ship `{{count}}`

Fixed 2026-09-07. The dashboard's **Activités récentes** shipped with deploy
#27 printing its placeholders literally — *"Top {{count}} sélectionné sur
{{analyzed}} fournisseurs analysés"*, in production, for over a week.

**The convention, which every event surface has to honour:** the three event
tables keep their numbers OUT of the sentence. `recordEvent` and
`recordDealEvent` JSON-stringify `{count: 6}` into `message`;
`contract_event` keeps the same idea in a jsonb `detail`. The label stays a
translatable sentence containing `{{count}}` — which is the only way FR and EN
can put the number in a different place, and the only way i18next can pick a
plural form.

So a renderer MUST pass the params into `t()`. Forgetting does not throw and
does not log: i18next prints the placeholder. `getRecentActivityFn` never even
selected the `message` column, and `src/routes/index.tsx` called `t()` with a
`defaultValue` and nothing else.

**`src/lib/event-params.ts`** now owns the parsing — `eventParams(message)` for
the two text columns, `detailParams(detail)` for the jsonb one. It drops
non-scalars on purpose: a label can only print a scalar, and passing objects
through would invite `{{supplier.name}}`-shaped keys that no translator can see
in the locale file. `getRequestDetailFn`'s inline copy of the same try/catch is
gone — one convention, one implementation, 5 tests.

Checked while fixing: `/contrats/$id` is fine. Its `contrats.event.*` labels
carry no placeholders and it renders `partyName`, `actorName` and
`detail.method` as explicit spans rather than interpolating them.

### Staff get told when a buyer asks for quotes (2026-09-07)

**The gap:** `requestQuotesFn` wrote its quote rows and the `quotes.requested`
event and told nobody. Every other handoff in the spine has a notification;
this one did not — so a buyer's request to solicit suppliers sat in a table
until a staff member happened to open the Soumissions tab. It is also the
handoff where a delay IS the product: **nothing reaches a supplier until a
human sends the request by hand.**

**Owner decision, 2026-09-07: email.** *"we will be building a simple mobile
app, for notification ringing, and then later we will introduce the remaining
feature as for the web."* So email is the channel that reaches staff today,
and the in-app `notification` row is the durable record the mobile app will
read to ring. **No SMS** — it would be a new paid vendor, a new secret, staff
phone numbers we do not hold, and a channel that cannot carry a link, all to
do what email already does. If a real SLA ever appears, SMS belongs as an
escalation on top ("still unacknowledged after 4 h"), never as the primary.

**`notifyStaff(permission, input)`** in `src/server/notify.ts` is the new door.
`notifyUser` addresses one known person; this addresses a JOB. Three choices
inside it are load-bearing:

- **Keyed on a PERMISSION, not on "all staff".** `quotes.requested` uses
  `deals` — the same permission `recordQuoteFn` requires to key the answer back
  in — so everyone told about it can actually act. In prod that is owner +
  managers; the accountant is deliberately not told, and dev proved it
  (owner and manager notified, accountant skipped).
- **It resolves the RAW `user.platform_role`, not `effectivePlatformRole`.**
  That guard answers "may this session use staff powers right now", which
  depends on which workspace the person is standing in — the wrong question for
  a notification. A manager reading mail on their phone is still the manager.
  Membership of the internal workspace plus the permission is the honest test.
- **`exceptUserId`** skips whoever caused the event. Staff acting as a buyer in
  their own personal workspace can legitimately trigger a staff alert, and
  emailing someone about their own click is noise.

**One notification per ACTION, not per supplier.** A buyer ticking five
companies is one decision, and per-supplier would mail every staff member five
times for one click — the single biggest cost lever here. Guarded by
`inserted.length > 0`, so a re-ask that changed nothing
(`onConflictDoNothing`) alerts nobody; verified in dev by asking twice and
watching the second ask send zero mail.

**The cost ceiling to watch:** SendGrid's free tier is 100 emails/day and it is
SHARED with `report_ready`, `quote_received`, both contract types, verification,
resets and invitations. At ~3 staff per quote request that is roughly 30 such
events/day before the whole allowance is gone. The lever, when it matters, is a
**digest** — one "3 requests waiting" mail per staff member every 15-30 min on
a pg-boss schedule — not a second channel. Essentials is ~$20/mo for 50k.

**On prod this sends real mail.** `SENDGRID_API_KEY` is set and `MAIL_SILENT`
is NOT, so the next quote request emails **all three** internal members —
yves (owner), henrik and renaud (managers). `platform_permission` holds no
`deals` row, so the grant comes from `defaultGrant` (`owner` + `manager`).

**Also fixed here:** `settings.notifTypes` had labels for only 2 of the 6
notification types, so Paramètres → Notifications rendered the RAW KEY for
`quote_received`, `contract_to_sign` and `contract_signed` (the panel calls
`t()` with no `defaultValue`). All six are labelled now, and
`src/lib/notification-types.test.ts` asserts every registered type has both a
bell label and a prefs-panel label in FR and EN — so the next type added cannot
ship unlabelled.

~~**Still true, and worth knowing:** `NotificationBell` loads once on mount
with no polling.~~ **Changed 2026-09-14** (owner: *"notification should add
icon with pin to alert the user on the platform … a ringtone to alert"*): the
bell now carries a **count badge** (and the count as a tab-title prefix),
**polls the unread count every 30 s** while the tab is visible and on return
to the foreground (`getUnreadCountFn`, one indexed count — the twenty rows
still load only when the menu opens), and **chimes** when the count rises
between two polls — two WebAudio sine notes, no asset, no CSP entry. A
**mute switch** at the bottom of the menu is remembered per browser
(`localStorage` `osi-notif-sound`, default on). Two limits are the browser's:
no sound before the visitor's first interaction with the page (autoplay
policy), and a hidden tab may throttle the timer. SSE stays the upgrade for
when open tabs number in the hundreds.

### A missing i18n key is the quietest bug here — two guards now stand on it

Four shipped in one week (2026-09-05 → 12): the dashboard printed
`{{count}}`, the notification preferences panel and the audit journal printed
raw keys, and **a buyer who accepted an offer read the literal string
`quote.accepted` on their own dossier** — live on prod from P3 until deploy
#33.

**Why nothing caught them.** `t()` returns the key when it is missing; React
renders it; nothing throws and nothing logs. Locale parity is no help
whatsoever — the two files are identical (916 keys each, zero drift), because
the failure is always *"the code emits a key that exists in NEITHER file"*.
Only the render knows. There are ~55 `t(\`namespace.${code}\`)` call sites
building keys from data, and each one is a place this can happen.

**Guard 1 — dev shouts.** `src/i18n/config.ts` sets `saveMissing` +
`missingKeyHandler` behind `import.meta.env.DEV`: every missing key
console.errors with the key, the namespace and the instruction. Verified
against the running dev app, and verified ABSENT from the production bundle
(`grep "MISSING KEY" /app/.output` → 0 files) — the guard must not become a
console full of errors for a visitor.

**Guard 2 — the suite fails first.** `src/lib/i18n-registry.test.ts` reads the
SOURCE for codes that reach a dynamic lookup and asserts a label in both
locales, across eight registries: audit actions · request and deal event types
· contract event types · notification types (bell AND preferences panel) ·
quote statuses · contract statuses · contract types.

Two properties of that test are load-bearing, so do not simplify them away:

- It was **confirmed to fail** on the real bug — deleting the
  `quote_accepted` label fails the suite on that exact name. A guard nobody
  has watched fail is a guard-shaped comment.
- It asserts every registry **found codes at all**. Refactor a call shape and a
  registry silently becomes an empty list, and an empty list passes every
  assertion — the same failure mode one level up.

Sections disagree on punctuation (`auditActions` keeps dots, `events` uses
underscores) and the test accepts either, rather than imposing a convention it
would then have to enforce across 900 existing keys.

### The audit trail, and what it deliberately does not record

Before 2026-09-12 the trail was thorough on ADMIN actions and almost silent on
the product: nothing recorded a request created or cancelled, research re-run,
quotes requested, an offer keyed in or declined, contracts drafted or
regenerated, a contract signed, an external signature recorded, a reminder
sent. Thirteen `logAudit` calls now cover those.

**Deliberately NOT logged**, because a trail that records everything records
nothing: theme choice, marking notifications read, notification preferences,
chat messages, and `startRequestPipelineFn` (plumbing the browser calls after
an upload).

**Rows carry `organizationId` wherever an account is behind them.**
`contract.sent` did not, so it reached the staff view and never the journal of
the buyer whose contract it was. The column is a deliberate TOMBSTONE, not a
foreign key, so carrying it is safe even when the workspace is later deleted.

**The journal is not an organisation feature** (owner, 2026-09-12: *"logging
should be done for any user connecting to the platform"*). `getAuditLogFn`
used to return an empty list outright for an `individual` workspace, while
`logAudit` had been writing their rows all along — the rule saved no writes, it
only hid the rows from the person they were about. Scope is unchanged and still
forced server-side: staff with `logging` read everything, anyone else must be
the workspace OWNER and sees only their own rows.

**Authentication IS audited since deploy #34 (2026-09-12).** `auth.signed_in`
is written from the session-creation hook — the one thing every successful
path produces exactly once, social sign-in and the 2FA second step included —
with the IP and user agent; `auth.sign_in_failed` is written from the root
after-hook with the attempted address, deliberately including addresses that
have no account (see `src/server/auth.ts`). **Still not audited:** sign-out,
and 2FA enable/disable. Every login now writes a row and the journal purges at
three months, which was the behaviour change the owner accepted.

### The quote table: two fields that exist to protect the moat

Both landed 2026-09-12 (deploy #34, migration 0040). They are not UI features —
they fix data that was being recorded WRONG at the source, which is why they
could not wait: every day of testing wrote more rows that cannot be untangled
afterwards.

**`decline_reason` — `supplier_declined` | `no_response` | `lost`.** `declined`
used to carry three unrelated facts, and the third is the majority by volume:
the buyer accepted someone else and `acceptQuoteFn` closed the siblings. For a
supplier graph the first and third are OPPOSITES — "lost to a competitor" says
nothing about a supplier (several answered fast, with good terms), while "never
answered" is the strongest negative signal the platform can own and cannot be
scraped from anywhere.

- The reason is **required and typed** on `declineQuoteFn`. A free-text note
  cannot be aggregated, which is the whole reason the column exists; the note
  survives beside it for detail no enum carries.
- **`lost` is deliberately NOT in the staff picker.** Only `acceptQuoteFn`
  writes it. Offer it as a manual choice and it becomes a shrug bucket, and the
  distinction dissolves again — the value has to stay machine-written to stay
  trustworthy.
- Rows predating this keep `decline_reason` null, which reads honestly as
  "declined before we recorded why". Not retroactive, and cannot be.

**`sent_at` / `sent_by` — whose lag the response time measures.**
`requested_at` is stamped when the BUYER asks, but the email goes out by hand,
so `requested_at → responded_at` was OSI's lag PLUS the supplier's. A slow
afternoon at our end was published as a slow supplier — which is exactly the
number ADR Part I §6 calls unscrapable.

- `markQuoteSentFn` (staff, `deals`) stamps it. **Idempotent on purpose:** a
  second click must never rewrite the clock a measurement depends on.
- `responseHours` measures from `sent_at`, falls back to `requested_at`, and
  the view carries **`responseFrom`** so a reader is told which clock was used.
  The UI marks a fallback with `*`. Showing a caveated number beats presenting
  two different measurements as the same one.
- **Nothing forces staff to mark a quote sent.** Skip it and you get the old
  mixed figure, flagged. Making it mandatory would mean blocking
  `recordQuoteFn` until it is stamped — the wrong trade against a workflow that
  really happens in email.

**Of the four gaps raised on this table 2026-09-12, three are closed and one is
open.** ✅ A recorded offer CAN be corrected (deploy #35, `offerEntryMode` in
`src/lib/deal-status.ts` — a correction is deliberately NOT a transition, and
the form is frozen once the quote leaves `received`). ✅ A declined or
never-answering supplier CAN be re-asked (deploy #36 — see "Re-asking a
supplier" below). ✅ **`valid_until` is written and `expired` is reachable
(2026-09-14)** — see "An offer is valid for one month" below. ❗ Still open: a
buyer cannot decline an offer, only accept a different one.

### P8 · Documents — what slice 1 does, and the question it makes urgent

Live since deploy #35 (2026-09-12, migration 0041). `document` is the typed row
over `file`: `file` is bytes plus a workspace, `document` says what those bytes
ARE and what they hang from.

**What it covers.** Staff on `/soumissions` see the buyer's specification in an
expander above the offers (description + criteria, loaded once per list, not per
row — they were opening the dossier in another tab to read what the supplier had
been asked, which is how the wrong figure gets typed), attach the supplier's
paperwork through `/api/quote-document`, and it appears on `/documents`.

**Decisions worth not re-deriving:**

- **PDF · PNG · JPEG only**, max 5 files of 10 MB. Deliberately narrower than
  `/api/upload`, which also takes CSV and plain text: a quotation is a document
  or a photo of one.
- **Ownership follows the paperwork, not the uploader.** Staff upload; the
  `file` and `document` rows belong to the **BUYER's** workspace, because it is
  their supplier's offer. Scoping it to OSI's would hide the document from the
  tenant whose file it is — the rule `/api/contract-file` already followed.
- **`DOCUMENT_KINDS` is `offer | other`**, not ADR Part II §6's fuller list.
  Invoices, customs papers and bills of lading arrive with the phases that
  produce them. A column nobody writes reads as a capability, which is exactly
  what `quote.valid_until` did for two weeks.
- **A document names AND links both sources** — `DEMANDE #3045 → /demandes/3045`
  and `SOUMISSION Shanyo → /soumissions#quote-<id>`, where the quote row is an
  anchor target that scrolls into view and highlights. A bare supplier name told
  the reader a document came from somewhere without saying where, and on a
  request with several offers it did not even identify which.
- Both references are **SET NULL, not cascade**, so a document outlives the
  request or quote it arrived against; the name snapshots are what stay
  readable, and the labels say "supprimée" rather than collapsing.

**✅ The retention question is answered** (owner): **36 months** after a
document loses everything it hung from. Built in `ec6c063`, migration 0042 —
see "Document retention" below. Account deletion remains a separate, open
question.

### Document retention — 36 months, and the first bytes ever deleted

Owner: *"lets keep documents 6 months after request deletion"* (2026-09-12),
**raised to 36 months on 2026-09-13**. Built in `ec6c063`, shipped in deploy
#36 (migration 0042); the constant changed in `DOCUMENT_RETENTION_MONTHS`, no
schema change.

**Why a new column was needed.** `document.request_id` and `quote_id` are SET
NULL — that is what lets a document survive its source — so a row knows it is
orphaned but not WHEN. `orphaned_at` is that stamp, and the sweep is two acts:

- **MARK** a document whose request AND quote are both gone, the first time we
  notice.
- **PURGE** an orphan past `DOCUMENT_RETENTION_MONTHS`: document row, `file`
  row, and **the bytes**.

**The bytes are the point.** `storage.deleteFile` existed and had NEVER been
called on a user file anywhere in this codebase, so every deletion grew the
upload volume forever. Ordering inside the purge is deliberate: bytes first,
then rows — a file row without its bytes is a broken download, while bytes
without a row are invisible and the next pass retries them.

Runs on the **pipeline worker** beside the stranded-request sweep, for the same
reason (exactly one of these may run), six-hourly against a three-year window
so the cadence decides latency and never outcome.

The rule is pure in `src/lib/retention.ts` and tested, including two behaviours
pinned deliberately: a missing day at month end rolls forward (31 August minus
36 months can land on a day the target month lacks), and the cutoff drifts by
an hour across DST because `setMonth` works in local time. **Do not "fix" the second** with the
civil-date machinery in `period.ts` — that exists because a DAY boundary decides
which week a row belongs to, and an hour inside three years decides nothing.

**✅ Closed 2026-12-28: account deletion is a different policy, and it now has
one.** Destroying a workspace cascaded `document` away without passing through
this sweep, so those bytes lingered. The owner's answer to "what happens when
the customer leaves": the files go at once, with the workspace — see "A
destroyed workspace takes its files with it".

### An offer is valid for one month — and then the buyer may ask again (2026-09-14)

Owner: *"a quote is valid for 1 month by default (if not set); when staff
respond to a quote they can specify the time a quote is valid, so if a quote
expires the buyer can request the quote again from the request he has made."*
This revises the 2026-09-12 rule that a `received` offer is never reopenable:
it still is not, **while it stands**.

- **Stored: `quote.valid_until`**, written by `recordQuoteFn` — the date staff
  typed in the offer form ("Valide jusqu'au", prefilled with one month from
  today so the default is a choice they see), else `defaultQuoteValidUntil`,
  one calendar month from the answer. A date in the past is refused
  (`validity_past`). A correction may change it; left blank it keeps the row's.
- **Derived: expiry.** `isQuoteExpired` / `effectiveQuoteStatus` in
  `src/lib/deal-status.ts` (6 tests) — a `received` offer past its date reads
  as `expired`, at read time, no cron, no stored flag. `QuoteView.expired`
  carries it to the screen. Rows recorded before the rule have no date and
  never expire.
- **Consequences:** `acceptQuoteFn` refuses an expired offer (`expired`);
  the offer form is closed for it (`offerEntryMode(effectiveQuoteStatus)`);
  `/soumissions` shows *Valide jusqu'au …* on a live offer and *Expirée le …*
  with the way out on a dead one; and `requestQuotesFn` treats a
  received-but-expired quote as reopenable — it writes `received → expired`
  first so the machine's path is what the history shows, then `expired →
  requested` with the clocks and the validity reset. The old figures stay on
  the row as the starting point for the next answer.
- **Not done:** no reminder before expiry, and no notification to the buyer
  when an offer expires — the expiry is visible when they look. The dossier's
  Top-N does not show per-supplier quote status; the buyer sees expiry on
  `/soumissions` and re-asks from the dossier.

### Re-asking a supplier — what `declined` and `expired` now allow

Reported by the owner 2026-09-12 as "buyer can not request quote twice", fixed
in `be1e570`, shipped in deploy #36.

The button always worked; it just did nothing. `onConflictDoNothing` on
`(request_id, supplier_id)` dropped the second solicitation silently and the
screen said "0 approached" — while the comment above it claimed the opposite,
that re-asking "updates rather than duplicating".

- **`declined` and `expired` may return to `requested`.** A supplier who said
  no, or never answered, may be worth approaching again; a buyer should not have
  to file a whole new request for that.
- **`received` and `accepted` stay terminal**, for the opposite reason: asking
  again would throw away an answer already held.
- **Reopening resets the clocks** — decline reason, send stamp and answer belong
  to the round that ended, and leaving them makes the next response time
  nonsense. That round survives in the audit trail with its reason.
- **A request with an accepted offer refuses the whole call**, rather than half
  of it: soliciting against a settled request invites a second acceptance the
  partial unique index forbids anyway. *(Only true of the accepted supplier
  itself until 2026-12-07 — see "The soumission flow, walked end to end".)*
- The result carries **created / reopened / skipped** and the dossier renders
  them ("1 relancé · 1 déjà en cours"). "Nothing happened" has three causes and
  the buyer is owed the right one.

### Deleting a workspace: archive when money is involved (2026-09-12/13)

Owner: *"as we are manipulating finance related activities … archive the
account"*, hard deletion **refused outright** when a contract or payment exists,
and **recoverable by the customer at their next sign-in**.

**Why this was a correctness fix, not only prudence.** Deleting an organisation
cascades FIFTEEN tables, and among them `contract → contract_party →
contract_event`: the signature evidence on a mandate **OSI itself signed as a
party**. ADR Part II §4 states that evidence is *"never purged, never
FK-cascaded away"* — untrue until now, and one Danger Zone confirmation away
from any buyer. Making a money-bearing workspace unerasable is what makes the
promise true, and **no foreign key had to change**.

**Two outcomes, decided by the DATA and never by the caller** — see
`destroyWorkspace` and `hasFinancialActivity`:

- **contract or deal → ARCHIVED.** `organization.archived_at` plus who did it.
  Every route redirects to `/recuperation` until it is restored. Member accounts
  are deliberately **NOT** deleted on this path: the owner must be able to sign
  in to recover, and deleting their account would lock the archive shut forever.
- **nothing financial → destroyed**, exactly as before. An abandoned signup is
  not a record worth keeping, and that is most of them.

A **deal counts as financial** because a deal IS the money: it snapshots the
accepted amount, currency and incoterm. `payment` joins the check the day P9
creates that table.

**Two retention windows, and they are deliberately different lengths:**

| Constant | Value | What it is |
|---|---|---|
| `DOCUMENT_RETENTION_MONTHS` | **36 months** | a **reversal window** for a document whose request is gone |
| `ARCHIVE_RETENTION_YEARS` | 6 years | a **books-and-records** obligation; OSI is a party to the mandate |

**Nothing purges archives, and nothing should yet.** That code would sit
unexercised until 2032 while being the most destructive path in the system.
`archivePurgeDue` records when an archive becomes eligible; what happens then is
a 2032 decision. The recovery screen shows the customer a DATE rather than a
duration, so they are not doing arithmetic about their own data.

### The prod bundle can grow a chunk cycle — the deploy is GATED on it now

**Cost a failed deploy on 2026-08-29 (prod down ~4 min, rolled back).** A build
that runs perfectly under `vite dev` can return **500 `TypeError: __exportAll
is not a function`** from every SSR request in the production image.

**Mechanism.** Rollup emits two SSR chunks that import each other: chunk A
defines the `__exportAll` helper and imports a namespace from chunk B; chunk B
imports `__exportAll` from A and calls it at TOP LEVEL. ESM evaluates a
module's imports before its body, so whichever chunk is entered first decides
whether the helper exists yet. **The cycle is present in healthy builds too** —
it is a coin that happens to land the right way up. Any edit that changes chunk
composition can flip it, including an edit that only REMOVES an import: the
trigger here was deleting the `EmployeeTabs` import from
`src/routes/transactions.tsx`, which is why it looked harmless.

**You no longer have to remember any of this** (2026-08-29):
`./scripts/deploy.sh` runs **`./scripts/verify-build.sh`** first, which builds
with the container's preset, runs **`scripts/check-bundle-cycles.mjs`** over the
SSR chunks, and boots the result to confirm it serves 200. `SKIP_VERIFY=1`
bypasses it for a docs-only push. Run it by hand any time with
`npm run verify:build`, or just the structural half with `npm run check:bundle`.

The detector looks for the dangerous SHAPE, not a known-bad file: two chunks
that import each other where one calls an imported `__exportAll` at top level.
That is the state that dies at runtime, and it is checkable in milliseconds on
a built bundle.

Both env vars matter: a plain `npm run build` produces the **Cloudflare Worker**
preset (the Lovable vite plugin's default), which is NOT what the container
runs — `infra/Docker/web.Dockerfile` forces `node-server`. Building without
them tests an artifact that never ships.

**Tried and did NOT fix it:** a `manualChunks` rule isolating
`src/database/schema`, and removing the `period.ts → instant.ts` import edge.

**Two more attempts, both failed, both with a live failing case to test
against** (2026-08-29 — re-removing the `EmployeeTabs` import from
`transactions.tsx` brought the cycle straight back, and the new detector caught
it):

| Attempt | Result |
|---|---|
| `output.hoistTransitiveImports: false` | cycle unchanged — same pair |
| `manualChunks` co-locating `src/database/**` + `src/server/**` + the SSR entry | 109 → 78 chunks, cycle **still there**, just renamed `ssr.mjs ↔ ssr2.mjs` |

**What the diagnosis actually is.** The top-level calls in the guilty chunk
build `schema_exports`, `database_exports` and `api_exports` — namespace
objects for OUR modules, synthesised because every handler imports them as
namespaces (`const schema = await import("@/database/schema")`, then
`schema.contract`). That IS the house pattern, applied in ~20 files and load-
bearing for the import-protection rule. Eliminating the cycle at source
therefore means eliminating those namespace imports — a mechanical but wide
refactor, with its own chance of breaking the client/server split it exists to
protect. **Not worth doing blind.** Rollup's arrangement of those namespaces is
its decision, remade on every composition change, which is why a change that
only DELETED an import could flip it.

**So the hazard is caught instead of hoped about, and `transactions.tsx` keeps
its import** — that one page still shows an always-empty "Mes données" tab, and
P7 rewrites it anyway. If someone later removes the namespace-import pattern,
re-test by deleting that import and watching the detector.

### Things that will bite you

- **`./scripts/db.sh prod` is NOT the VM.** It targets a prod-compose stack
  on *this* host — and because both compose files share the project name, on
  a machine running the dev stack it silently answers from the **dev**
  database while claiming to be prod. Cost a false alarm on deploy day
  (2026-08-24). For the VM: `ssh` + `docker compose exec database psql`,
  or `./scripts/status.sh`.
- **`.env` is gitignored on every host.** A fresh clone needs
  `cp .env.example .env` plus a real `ANTHROPIC_API_KEY`. Prod's copy is only on
  the VM — backups there are `~/osi-env-backup-*`.
- **`POSTGRES_PASSWORD` only applies when the volume is first initialised.**
  Changing it later does not change the database's password; it just breaks
  `DATABASE_URL`, and drizzle-kit reports that as a bare `exit 1` with no message.
  This cost a failed deploy on 2026-08-16.
- **`BETTER_AUTH_URL` must be the public origin in prod**, or every login fails
  with `INVALID_ORIGIN`.
- **Prod containers pin IPv4 DNS.** Do not remove `--dns-result-order=ipv4first`
  unless the VM gains a working IPv6 route.
- **Dev has no Google credentials on purpose** — the button would render and then
  fail. Google is prod-only.
- **`npm install <pkg>` on macOS can silently break the prod build** (bit
  on 2026-08-26, deploy #3): npm drops other platforms' optional native
  bindings from package-lock (npm/cli#4828) — the VM's image build then
  fails on rolldown's missing linux-x64 binding. Cure: regenerate the lock
  cleanly (`rm -rf node_modules package-lock.json && npm install`)… which
  has its own trap: caret ranges drift (better-auth went 1.6.25 → 1.7.x
  with breaking types — now PINNED EXACT at 1.6.25; upgrade deliberately or
  not at all). After any lockfile change, REBUILD the dev image too
  (`docker compose -f docker-compose.dev.yml build web && up -d`) or the
  containers mix old image deps with new lock (TanStack export crash).
- **Recreating a worker container kills its in-flight pull.** The job dies
  with the process; the source_run strands as `running` (pg-boss re-delivers
  only after the job's expiration, up to 1h). Settle it
  (`update source_run set status='failed' … where status='running'`) and
  re-trigger from the tab. Cost the Singapore pull twice on 2026-08-26.
- **pg-boss cancels handlers at the job's expiration (default 15 min).**
  A registry full pull can run longer; the handler is killed mid-pull and
  the source_run strands as `running`. Admin refreshes are enqueued with
  `expireInSeconds: 3600` (src/server/queue.ts) — keep that in mind for any
  future long-running job type.
- **tsx watch misses edits that land during a restart.** The dev workers
  restart on file change, but a second file saved while a restart is in
  flight is silently skipped — the process then runs one stale module (cost
  a failed registry-qc run on 2026-08-25: fresh connector + stale
  research.ts). When a worker behaves as if an edit didn't happen:
  `docker restart osi-worker-research-1` (or -worker-1) and re-test.
- **New npm deps need installing INSIDE the dev containers.** node_modules
  is an image-baked anonymous volume (compose masks the bind mount), so a
  host `npm install` is invisible to them. After adding a dependency:
  `docker compose -f docker-compose.dev.yml exec <svc> npm i <pkg> --no-save`
  for web, worker AND worker-research — or rebuild the image (fflate,
  2026-08-25).
- **NEVER delete a user by raw SQL.** With Redis as better-auth secondary
  storage, sessions are served from the CACHE — deleting only the rows
  leaves the deleted account a WORKING session until the cache expires
  (found live 2026-08-26). All deletions go through
  `src/server/account.ts` (`deleteUserAccount` / `destroyWorkspace`),
  which purges the cached tokens. For manual dev surgery:
  `docker exec osi-redis-1 redis-cli flushall` after the SQL.
- **Interpolating a drizzle column into a raw sql\`\` correlated subquery
  renders it UNQUALIFIED** (`"id"` — Postgres rejects it as ambiguous).
  Hand-qualify identifiers inside sql\`\` subqueries (bit /interne/clients
  on 2026-08-26).
- **A signup's session can be created before the user-create hook finishes
  provisioning the workspace** — active_organization_id lands NULL
  (observed on an organisation signup). `requireWorkspaceRole` self-heals
  (adopts the first membership, persists it, purges the cached session);
  keep that guard when touching auth.
- **New i18n keys need a dev web-container restart.** `src/i18n/config.ts`
  guards `init` with `i18n.isInitialized`, and the i18next singleton lives in
  the long-running SSR process — vite re-runs the config on locale edits but
  the guard skips re-init, so SSR renders raw keys (and every hydration fails)
  until `docker restart` of the web container. Cost an hour on 2026-08-24.

### A pending draft never spends money on its own (owner rule, 2026-08-29)

**Owner:** *"when a request is launched without the user being logged in, we
cannot continue it until the user is logged; if not, cancel it, do not run, so
we will not spend some token."*

An anonymous visitor could never create a request — `createRequestFn` and
`startRequestPipelineFn` both refuse without a session. The hole was on the
**resume** side: `HeroPrompt` auto-SUBMITTED the saved draft the moment a
logged-in user mounted the form. Two consequences, both real:

- the draft had **no expiry**, so a need typed and abandoned days earlier
  fired a paid research pass at that person's next sign-in (dev request #3030
  "ccx" is exactly that: a throwaway anonymous input that ran a full pipeline
  on login);
- since 2026-08-29 the form also mounts on `/demandes`, where it is
  **collapsed by default** — so it could fire from a surface the user could
  not even see, and they would just find themselves on a new dossier.

**The rule now (do not undo):** a restored draft is **put back in the form and
left there**. Concretely — drafts carry a `savedAt` and anything older than
**1 h is discarded**; the restore effect fills the fields, shows
`home.draftRestored`, and calls `onDraftRestored` so `/demandes` **opens the
collapsed form** (a restored draft nobody can see is worse than none); and
nothing is submitted until the buyer presses the button. `submitLegacyText`
was deleted with the auto-submit — a legacy plain-text draft now lands in the
details field and leaves through the normal path.

*Verified live in dev:* anonymous need → auth gate → login → the form opened
with the input and the notice, **and the request count did not move** (9 → 9,
zero tokens); pressing the button then created #3031 normally.

**Expiry is 1 h** (owner, same day — tightened from the initial 24 h). Worth
knowing, because two rules meet here: **prod enforces email verification at
login**, so a brand-new visitor's trip is type → sign up → wait for the mail →
click → sign in. Someone who does not check their inbox within the hour loses
the draft and retypes. That is the owner's call and the safe direction (a
stale draft costs money, a retype costs a minute); revisit if signup feedback
says otherwise.

### Cross-language criteria — a French request reaches English text (2026-08-29)

**Owner:** *"some company information is listed in English, so let's make sure
a request written in French can select those also when applicable… we are
optimizing cost"* (clarified: cost = **money**, not latency).

The bilingual pool (0035) let an English request reach French-discovered
companies. This is the other direction, and the everyday case is blunter than
it sounds: **the matcher reads a supplier's NAME and DESCRIPTOR**, and those
are English far more often than not — 53 of 56 supplier names in the dev pool
are plain ASCII ("Auburn Bearing & Manufacturing"). A French criterion cannot
reach them, and the product criterion is a GATE, so unreachable means
INVISIBLE.

**Built:** `request_criterion.value_en` + a platform-wide `translation_memory`
(migration **0036**); `src/server/ai/translate.ts` (batched, cheap model,
trade-vocabulary prompt, failure-tolerant); `src/server/criteria-translation.ts`
(cache-first, called by the worker BEFORE store-first and matching, since both
need it); `criterionMatches` accepts either form.

**The money, measured on a real request:** 429 in + 14 out tokens =
**$0.0005**, against ~$0.07 for a research pass — **140×**. Cached terms cost
$0. A free MT API would save ~$0.05 per hundred requests while risking the
expensive failure: a wrong trade term ("joints toriques" → *toric joints*
rather than **O-rings**) empties the relevant set and triggers an avoidable
research pass — one miss costs more than 140 translations. The accurate option
is the cheap one.

Rules to keep:
- **Either form matching is enough** — a bad translation costs reach, never a
  correct match. Unit-tested.
- **Never fatal**: a failed translation leaves `value_en` null and matching
  falls back to native values.
- **English requests skip it entirely** (their values are already the English
  form) — no spend at all.
- **The memory is deliberately NOT workspace-scoped**: a translation of
  "joints toriques" is nobody's private data, and sharing it is what makes the
  cache worth having.

**Correction worth recording:** an earlier draft of this justified the work
with Singapore's ~613k English registry descriptions. That is wrong —
registry stores are verification-role under ADR-001 and **never enter
matching**. The reach this buys is over discovery-role text only: names,
descriptors and `global_web`.

*Verified live:* request #3035, "roulements a billes acier chrome" →
"ball bearings chrome steel", stored in the memory for reuse. 4 unit tests
(83 total) including the regression — an English-only supplier is invisible to
a French criterion, and visible the moment `value_en` exists.

### English-first search + a bilingual pool (owner, 2026-08-29)

**Owner:** *"when we are receiving a request we should be looking into English
first, so a translation will be necessary."* Two mechanisms, deliberately
separate — the second is the one that compounds.

**1 · The search runs in English first.** `RESEARCH_SYSTEM` now tells the
agent to translate the need into English trade terms and spend its first and
most searches there. Not an extra call: the model already translates
internally, it was simply spending part of a bounded search budget on French.
Auditable via `research_run.queries`. *Measured:* #3033 (before) ran 1 of 3
queries in French; #3034 (after) ran four English queries including
**"viton"** — the industry trade name for FKM, unreachable from the French
term.

**2 · The pool is stored in BOTH languages** — migration **0035**,
`source_record.description_en` + `supplier.description_en`. This is the half
that matters long-term. Descriptions are written in the language of the
request that discovered a company, so a pool built by French buyers could not
answer an English one: the product gate would reject every supplier and the
buyer would pay to re-discover companies we already had. The extraction phase
returns both descriptions in the SAME call (no extra cost); the matcher reads
the union.

Rules a later session must keep:
- `descriptionEn` is **optional in the connector contract** — a registry has
  no English form to give and must not be made to invent one.
- The upsert **coalesces** it (`coalesce(excluded.description_en, existing)`):
  a later collection by a connector without an English form must not erase one
  we already hold.
- The matcher searches the **union** of both texts, not "the one matching the
  request's language" — a false negative costs a full research pass, a false
  positive is bounded because tokens still have to match.

*Verified live:* #3034, French request, five suppliers stored with both
descriptions populated. 3 unit tests including the regression this prevents —
an English need against a French-only supplier is invisible, and becomes
visible the moment `descriptionEn` exists.

**Not done, and worth knowing:** the ~40 suppliers discovered before this have
no `description_en`, so they stay French-only until a later collection
re-encounters them. A one-off backfill is possible (one cheap call per
supplier, ~$0.02 total) if cross-language reuse of the existing pool matters
before then.

### ~~Search relevance: quality points masqueraded as compatibility~~ ✅ FIXED 2026-08-29

**Pick-up item ⓪, carried since 2026-08-28, fixed the day the buyer became
the one who picks suppliers to solicit** — which is what made it urgent: a
bad ranking stopped being cosmetic and became the list a buyer stakes an
outreach decision on.

**The defect.** `scoreSupplier` awarded `10 base + 20×confidence + 12
verified − risk` INDEPENDENT of relevance, so a verified, confident supplier
scored ~40-41 with zero criteria matched. Two failures, the second worse than
the first:

1. **Ranking** — dev #2540 ("Composants électroniques") returned AQUATEK,
   NORDIC, Nippon Seiko, FlowMax and ITALPOMPE: pumps and bearings, every
   criterion `missed`, each shown at "40-41 % compatible".
2. **Store-hit suppression** — that floor clears `STORE_MIN_SCORE = 40`, so
   `countQualifyingCandidates` let a pool of ≥ 2×N verified-but-unrelated
   suppliers satisfy store-first for ANY request. A whole new category would
   be answered from the old pool and **never researched**.

**The fix — relevance decides ELIGIBILITY, quality decides ORDER** (contract,
do not undo): `isRelevant(breakdown)` in `src/server/matching.ts` is false
when a request has ≥1 checkable criterion and the candidate matched none;
`createMatchesForRequest` filters on it before ranking and **presents fewer
than N rather than padding**; `countQualifyingCandidates` applies the same
gate AND returns 0 outright for a request with nothing checkable — the 0.5
coverage midpoint would otherwise make the pool look permanently sufficient.
`score_breakdown` persists `matchedCount` / `checkableCount` so a ranking
stays explainable afterwards.

**Why a gate and not a re-weighting** (three alternatives were considered):
multiplying the score by coverage rescales every existing score and
over-punishes a supplier matching 1 of 5 criteria; raising `STORE_MIN_SCORE`
above the 42-point quality ceiling fixes the store-hit hole but leaves the
ranking broken; rebalancing the weights cannot help, because base +
confidence + verification is ~32 for a zero-match supplier whatever the
weights.

*Verified live in dev:* request #3032, same electronics need, went to
research (no `store_hit`) and returned five PCB assemblers at 75 %, each
matching 1 of 1 checkable criterion. Across every `match` row in the
database, **zero** were written with `matchedCount = 0`. 6 new unit tests
(73 total) including the exact #2540 shape.

**Closed the same day — THE PRODUCT IS THE GATE** (owner: *"certification is
just a supplementary criterion, product is the first"*). The first cut asked
for at least ONE matched criterion, which let a supplier through on a
near-universal certification alone. Now: `request_criterion.is_primary`
(migration **0034**) marks the ONE product row the structured form produces —
an explicit flag, deliberately not a guess from the label (translated) or
from position 0 (ordering, not meaning) — and `isRelevant` requires **that
row** to match when the request has one. Requests with no primary row (legacy
free-text intake) keep the looser rule; that is the best that intake
supports.

The obvious objection — a strict product gate emptying the Top-N when a
French product string meets an English supplier description — is answered by
the design, not by loosening the gate: an empty relevant set fails
store-first, the request goes to live research, and the agent writes its
descriptions in the buyer's language. The system corrects itself instead of
showing junk.

*Verified live:* request #3033, "courroies transporteuses caoutchouc" +
"ISO 9001". The pool held five ISO-9001-certified suppliers (Southwest
Thermal, AST Bearings, Labbe Process Equipment, Shanghai Shuntu, SOMEFLU) —
every one of which matches the certification criterion and would have passed
the looser gate. **All five excluded**; the Top-5 came back as five conveyor
belt manufacturers, `primaryMatched: true`, 2 of 2 criteria matched.

### ~~Hydration breaks once a visitor picks a language~~ ✅ FIXED 2026-08-29

**The defect (found and fixed the same day).** Deterministic before the fix —
same server, no restarts between runs: `osi-lang` absent in localStorage =
clean; `osi-lang="en"` = `Hydration failed because the server rendered text…`
on every page. React discarded the server HTML and re-rendered the whole root
on the client, so SSR was silently wasted for anyone who had ever touched the
language toggle.

**Mechanism.** The old design stored the choice in localStorage and applied it
in a `useEffect` in `__root.tsx`, on the theory that always server-rendering
the default keeps markup stable. React 19 hydrates PROGRESSIVELY: the root's
effect fires while child subtrees are still hydrating, `changeLanguage`
re-renders react-i18next's subscribers, and those children hydrate French
server HTML against English client output. Timing-dependent, hence
intermittent-looking.

**The fix — the language reaches the SERVER (contract, do not undo):**
- **A cookie, not localStorage** (`osi-lang`, `src/i18n/config.ts`). The server
  cannot read localStorage, and SSR must render in the chosen language.
  Works for anonymous visitors too, which `user.locale` cannot.
- **One i18n instance PER LANGUAGE, memoized** (`getI18n(lang)`), handed to the
  tree by `<I18nextProvider>` in `__root`. **Never a single mutable singleton**:
  the SSR process serves concurrent requests from one module graph, so a
  `changeLanguage` on a shared instance leaks one visitor's language into
  another's render. Each instance has a fixed `lng` and never changes.
- **Resolution happens once, server-side**, in `getSessionFn` (which already
  runs in `beforeLoad` — one round trip, not two): cookie → the account's
  `user.locale` → `fr`. It returns `{ session, lang }` and `beforeLoad` puts
  both in the router context; `<html lang>` reads the same value.
- **Switching = cookie + `router.invalidate()`** (TopBar, and the Paramètres
  profile save). beforeLoad re-resolves, the tree re-renders with the other
  instance — a normal client render, never a hydration comparison. **There is
  deliberately no post-hydration `changeLanguage` anywhere.**

*Verified in dev:* SSR under `Cookie: osi-lang=en` returns English nav labels;
a fresh tab with that cookie loads `/parametres` fully in English with a
**clean console**; the toggle flips cookie + `<html lang>` + all copy with no
reload and no error; `/demandes`, `/fournisseurs`, `/interne/sources` clean.

**One-time cost, accepted (pre-launch, no customers):** a visitor whose old
preference lived in localStorage falls back to French until they use the
toggle once. No migration shim — reading localStorage during the first render
is exactly the bug that was removed.

**Known and out of scope:** page `<title>`s are static French strings in each
route's `head()`, so they do not follow the language. Separate task.

**Two investigation traps that cost time here** — the browser console buffer is
**per tab and survives navigation**, so one stale error looks like it
reproduces everywhere (open a NEW tab before concluding); and a probe reading
`window.__hyd` returns `[]` when the probe was never installed, which reads
exactly like "no errors". Both produced a confidently wrong first diagnosis
(blamed on `DossierCard`'s relative timestamp, then on dev-container
restarts). `DossierCard` keeps its `suppressHydrationWarning` as prophylaxis —
that mismatch is real in principle and costs one attribute.

### The empty-request state has three callers, and one is unresolved

`EmptyRequests` renders on `/` (dashboard), `/demandes`, and
`/interne/facilitation`. Its call to action takes a `cta` flag because only the
first one needs it:

- **Dashboard** — keeps the button; it is the one thing that moves a buyer with
  nothing forward. It linked to `/` until 2026-09-12, which reloaded the page
  they were already on.
- **`/demandes`** — no button. That page opens its intake form whenever the
  list is empty, so the CTA pointed at the current page.
- **`/interne/facilitation`** — ✅ **settled 2026-09-12: the page is gone.**
  It only ever listed requests (two tabs of `DossierCard` over
  `getAllRequestsFn` / `getMyRequestsFn`), which `/demandes` already does for
  staff with filters. The route is **deleted**, not hollowed — the entry is
  greyed and the URL 404s, per the house rule. Its "Mes dossiers" tab had also
  been quietly contradicting the 2026-08-29 no-personal-data-in-the-internal-
  workspace rule that `/demandes` obeys; deleting the page closed that too.

**The INTERNE nav can grey an entry now.** It used to render every item as a
live `Link`. Both nav blocks share one `NavRow`, so the rule that a greyed
entry is a `<span>` and never a styled `<Link>` — an anchor with an `href`
stays followable by keyboard and middle-click however it is painted — lives in
one place.

### Live data (do not assume it is disposable)

**2026-09-07:** prod holds **one** request — `3019` (`report_ready`, 5
suppliers, Renaud's personal workspace, created by hand for the silent-search
re-test). Request `3018` was **deleted** at the owner's instruction; its
`source_run` row survives with `request_id` NULL (that FK is `SET NULL`, not
cascade), so the 2026-08-30 collection attempt is still auditable. The 393 474
`registry-ca` verification records are untouched.


Production holds **only real accounts** — seven as of 2026-08-22:
`yves@overseaimportexports.com` (platform `owner`, via Google, `internal` plan
since 2026-08-20), plus six buyers on Free: `renaud819@gmail.com`,
`yves1bat@gmail.com`, `alexhockeydureau14@gmail.com`, `joey.saulnier@gmail.com`,
`ericlab6@gmail.com`, `marisemercure@gmail.com`.

The four `@osi.dev` demo accounts were **deleted from prod on 2026-08-22**
(users + their workspaces; a backup was taken first). Their password is public
in this repo, they sat on the unlimited `internal` plan, and one was a full
platform owner — hiding the quick-login panel (`SHOW_TEST_LOGIN=false`,
2026-08-20) still left them reachable by plain email/password. The 29 suppliers
their requests had discovered stay in the pool (`discovered_by_request_id` is
`SET NULL` — the supplier pool is a platform asset). **Demo accounts are
dev-only from now on**: prod never runs `db:seed`, so they cannot come back on
their own.

### Unverified at the end of the session

~~Google sign-in was fixed (IPv4 pin) but no human had completed a login since.~~
**Confirmed 2026-08-20:** five real Google signups landed on 2026-08-17/19, all
with `email_verified = true`, a provisioned workspace and the Free plan.

### What shipped on 2026-08-16/17

| Commit | What |
| ------ | ---- |
| `b53f7fc` | E4 web research, attachment reading, E5 criteria-aware matching, E7 report + PDF, single `.env` |
| `ae1b2c2` | Real analytics aggregates, role-aware nav gating |
| `e25fcbb` | Signup abuse controls; PLAN.md + INFRA.md absorbed into the README |
| `6d7263d` | Plans, subscriptions, daily quotas, manager screen |
| `b69a671` | Fix: new workspaces had no subscription → unlimited quota |
| `db41b78` | Fix: IPv6 black hole broke Google sign-in |

### What happened on 2026-08-20/22 (ops + one feature)

| Change | How |
| ------ | ---- |
| Quick-login panel off on prod | `SHOW_TEST_LOGIN=false` in the VM `.env`, web recreated — no deploy |
| Platform owner's workspace → `internal` plan | SQL on prod; staff-lands-on-Free gap recorded in E12 |
| Daily-quota refusal made a prominent warning alert | `d4f93a2`, deployed 2026-08-20 |
| Demo accounts deleted from prod (dev-only now) | SQL on prod after a backup; suppliers they discovered kept |
| Redis-backed distributed rate limiting (fail-open) | `deccfd1` — deployed 2026-08-24 |
| Sourcing engine: connectors, store-first, research queue, quota lock | `6ad0232` — Phase A core; deployed 2026-08-24 |
| Full architecture in both stacks: worker-research + redis first-class | `0736f1e` + README interaction docs `3030065`; deployed 2026-08-24 |
| Footer heading: "Nos engagements" / "Our commitments to you" | `186ecd5` + `17615cd`; deployed 2026-08-24 |


## Where we actually are (2026-08-22)

**The core loop works end to end on production.** A buyer describes a need, the
platform parses criteria (from the text *and* from any attached spec sheet),
searches the web for real manufacturers, stores them in the shared pool, ranks
them against the criteria, and produces a printable report. Daily quotas and
plans are enforced.

**22 tables exist** (the sourcing-engine four landed 2026-08-22). Missing
entirely: `engagement`, `transaction`, `document`, `notification`, `audit_log`,
and the supplier satellites (capabilities, certifications, contacts,
`supplier_partner`).

**Pages that are still placeholders** (16–20 lines each, no data behind them):
`/interne/finance`, `/interne/imports`, `/interne/verification`. `/transactions`
and `/documents` render showcase constants and are disabled in the nav.
`/interne/facilitation` lists dossiers but has no engagement queue.

### The gap to MVP1, in dependency order

| # | What | Why it blocks |
| - | ---- | ------------- |
| 1 | **E6 facilitation** — `engagement` + `engagement_events`, "Engager" on a Top-N supplier, ops queue | This is *the OSI moment* in the product story. Without it the platform finds suppliers and then stops; nothing connects a buyer to one |
| 2 | **E10 supplier verification** — the `unverified → pending → verified` workflow behind a real screen | The matcher already pays +12 for `verified` and the research agent creates everything as `unverified`, so today that lever is dead weight — no supplier can ever earn it |
| 3 | **E4 import pipeline + merge tool** | Half the hybrid strategy. Research alone grows the pool one request at a time, and dedup has no human review path for near-misses |
| 4 | **E1 email verification** | The only real fix for free-tier abuse: signup provisions a workspace, so one person with several addresses gets several free allowances |
| 5 | **E5 the 32 criteria** | Needs a product workshop, not code. The weighted v1 scorer stands in and is honest about what it cannot check |

### Known deviations and debts

- ✅ **Fixed 2026-08-17: IPv6 black hole broke Google sign-in.** The VM has no
  IPv6 route while DNS returns AAAA for Google; Node raced both families and the
  v6 attempt hung until timeout, so better-auth's token exchange failed with
  `ETIMEDOUT` and no user-visible error. Both prod containers now prefer A
  records. Worth remembering as a class of bug: *outbound* egress can be broken
  for one address family while everything looks healthy from outside

- ✅ **Fixed 2026-08-22: research runs on its own `research` queue**, behind
  the connector contract, store-first. `WORKER_QUEUES` + the `scale` compose
  profile turn the split into a dedicated container when load arrives
- ✅ **Fixed 2026-08-22: the daily quota race** — check + insert now run under
  `pg_advisory_xact_lock` on the workspace id in `createRequestFn`, so two
  simultaneous creates serialize instead of both passing
- ⚠️ **Nothing rate-limits request creation or uploads** — only `/api/auth/*` is
  covered. The plan quota bounds volume per day, not rate, so a Business
  workspace can fire 50 requests in one second
- ✅ **Fixed 2026-08-22: rate-limit counters are Redis-ready** — `REDIS_URL` +
  the `cache` addon put better-auth's counters in Redis (fail-open wrappers in
  `src/server/kv.ts`; sessions pinned to Postgres). Verified in dev: 429 after
  the limit with the counter key in Redis; Redis killed mid-run → 401s, not
  500s. Not yet enabled on prod (single web container doesn't need it)
- ⚠️ **`storage.deleteFile` is never called** — deleting a request removes its
  `file` rows but leaves the bytes on the uploads volume
- 🟡 **Test suite started 2026-08-22** (`npm test`, vitest, 22 unit tests:
  matcher, store-first qualifier, connector contract, dedup key). Still
  unit-only — DB-bound behavior (ban stickiness, quota lock) is verified
  manually against the dev stack; no CI runs any of it automatically
- ✅ **Fixed 2026-08-26 (S5b): supplier verification is evidence-derived** —
  `verification_status` is a projection of `supplier_verification` rows
  computed in `src/lib/verification.ts`, written ONLY by
  `src/server/verification.ts`. Suppliers now actually earn `pending` (+5)
  through the automated battery; `verified` (+12) waits for the E10 staff
  review surface (human_review rows)
- ✅ **Fixed 2026-08-28 (owner: "BLOCK THEM"): `.docx`/`.xlsx` are refused
  at upload** — they were accepted but `attachments.ts` cannot read them,
  so the pipeline silently skipped a file the buyer thought counted. Both
  gates: the `/api/upload` MIME allowlist (415) and the file picker's
  `accept` filter. Re-allow only when a Word/Excel reader exists
  (readable today: PDF, images, TXT, CSV)
- ⚠️ `/transactions` still renders showcase constants from `src/data/osi.ts`
  (`etapesTransaction`). Analytics is DB-backed now, so `kpisAnalyses`,
  `repartition`, `categories` and `tendance` in that file are **dead code**


## Implementation plan — the validated design (2026-08-22)

> The README holds the **what and why** (account model, sourcing engine —
> everything marked VALIDATED). This section holds the **how**: tasks precise
> enough to execute in a fresh session with no other context. IDs (A1…, B1…,
> C1…) are referenced from the epic lists below. Work top-to-bottom inside a
> phase; phases can interleave with MVP1 (E6/E10) work.

### Phase A — sourcing engine core (connector contract + store-first)

**Goal:** every request answers store-first; live AI search becomes connector
#1 behind one contract; the quota race dies on the way.

- [x] **A1 · Schema migration — sourcing tables.** Edit
      `src/database/schema.ts`, then `npm run db:generate`. New tables:
      - `data_source`: `id`, `code` (uq, e.g. `global_web`), `name`, `type`
        (`global_web | country_registry | import`), `country_code` (null =
        worldwide), `enabled` bool default false, `config` jsonb,
        `created_at/updated_at`
      - `supplier_source`: `id`, `supplier_id` FK, `data_source_id` FK,
        **uq(supplier_id, data_source_id)**, `status` (`active | banned`)
        default active, `first_seen_at`, `last_seen_at`, `payload` jsonb,
        `banned_by` FK user null, `banned_reason` null
      - `source_run`: `id`, `data_source_id` FK, `trigger`
        (`request | admin`), `request_id` FK null, `triggered_by` FK user
        null, `status` (`running | succeeded | failed`), `scope` jsonb
        (category/country), `candidates_found`, `suppliers_added`,
        `memberships_upserted`, `error`, timestamps
      - `sourcing_rules`: `id`, `organization_id` FK **uq**, `activated_source_ids`
        text[] null (**null = all enabled**), `country_mode`
        (`global | list`), `country_codes` text[] null, `updated_by`,
        timestamps
      - Columns on existing tables: `supplier.last_researched_at` timestamp
        null, `supplier.banned_at/banned_by/banned_reason` null,
        `research_run.fingerprint` text null + index
      - **Seed in the migration** (prod never runs `db:seed`): one
        `data_source` row `code='global_web'`, enabled=true
      - **Backfill**: insert `supplier_source` memberships for every existing
        supplier → global_web (they all came from AI research);
        `last_researched_at` = supplier.`created_at`
      *Accept:* `npm run db:migrate` clean on a prod-dump restore; existing
      requests/matches untouched.

- [x] **A2 · Connector contract.** New `src/server/sources/types.ts`:
      `SearchBrief` (criteria rows, countryCodes | null, wanted count, locale,
      request text digest), `SupplierCandidate` (name, countryCode, website?,
      descriptor?, description?, evidence?, raw payload), and
      `SupplierSourceConnector` (`meta {code, type, countryCode?, name}`,
      `collect(brief): Promise<SupplierCandidate[]>`). New
      `src/server/sources/registry.ts`: map `data_source.code → connector`,
      `getConnector(code)` returning undefined for store-only/missing codes
      (never throw). **No connector imports anything from `src/server/ai/`
      except its own implementation needs; the core never imports a connector
      directly — only via the registry.**
      *Accept:* `npx tsc --noEmit` clean; registry returns the global_web
      connector by code.

- [x] **A3 · Refactor `global_web` behind the contract.** New
      `src/server/sources/global-web/index.ts` wrapping the existing agent
      (`researchSuppliers()` in `src/server/ai/research.ts:248` stays where it
      is — the connector adapts its input/output to the contract).
      Persistence (dedup via `supplierDedupKey()` in
      `src/lib/supplier-key.ts`, provenance, confidence) stays in
      `src/server/research.ts` — **moves out of reach of connectors**. Every
      collection (request-triggered or admin) writes a `source_run` row and
      upserts `supplier_source` (`last_seen_at = now()`, also touch
      `supplier.last_researched_at`).
      *Accept:* a dev request produces identical suppliers/matches as before
      the refactor, plus `source_run` + membership rows.

- [x] **A4 · Store-first flow in the pipeline.** In
      `runResearchForRequest()` (`src/server/research.ts:126`):
      1. Resolve effective sources: enabled `data_source` ∩ workspace's
         `sourcing_rules.activated_source_ids` (null = all enabled)
      2. Store-first: candidates = suppliers with an `active` membership in an
         effective source, not globally banned, `last_researched_at` ≤ 90
         days, `country_code` within `sourcing_rules` scope; score them with
         `scoreSupplier()` (`src/server/matching.ts:140`)
      3. Fallback per source **only if** the store answer is insufficient —
         fewer than `TOP_N × 2` candidates **or** top scores below a
         compatibility floor **or** confidence below a floor (thresholds in
         `src/server/sourcing-config.ts`, env-overridable — exact numbers are
         the A8 discussion) — and only for sources with a registered connector
      4. Persist fallback results (A3 path), then `createMatchesForRequest()`
         **filtered to effective sources + country scope (hard filters)**
      5. `request_event` types: `research.store_hit`, `research.topped_up`,
         `research.full_search`; report methodology renders which path ran
      *Accept:* second identical request in a category skips the web
      (`research.store_hit`, $0 AI cost, report says pool); a workspace with
      `global_web` deactivated never calls Claude for research.

- [x] **A5 · Quota advisory lock** (kills the documented race). In
      `createRequestFn` (`src/lib/requests-fns.ts:184`): wrap quota check +
      insert in one transaction opening with
      `SELECT pg_advisory_xact_lock(hashtext('request-quota:' || workspaceId))`.
      *Accept:* two parallel creates against limit 1 → exactly 1 row
      (reproduce with `Promise.all` of two calls in a dev script).

- [x] **A6 · Report path disclosure.** `/demandes/$id/rapport` methodology
      section reads the `research.*` events and states: store / top-up / full
      search + which sources were consulted. FR/EN keys in
      `src/i18n/locales/`.

- [x] **A7 · Unit tests — the first tests in the repo** (2026-08-22). vitest
      + `npm test` (22 tests): global_web contract conformance (agent mocked),
      the store-first decision matrix (warm / thin / stale / low-confidence /
      low-match via the pure `countQualifyingCandidates`), the matcher's A8
      fixes, dedup-key normalization, fingerprint stability. **Deliberately
      unit-only:** ban stickiness and the advisory-lock race are DB-bound —
      verified manually against the dev stack; integration tests come with CI
      if CI ever comes. Gotcha for posterity: `beforeEach(() =>
      mock.mockReset())` without braces returns the mock, which vitest calls
      as a TEARDOWN hook — brace your hooks.

- [x] **A8 · Thresholds settled** (2026-08-22, recorded in the README flow
      section): defaults stand (2×Top-N · score ≥ 40 · confidence ≥ 30 ·
      fresh ≤ 90d, env-tunable); cross-source order = sequential in catalogue
      order until a second live connector justifies parallel fan-out; failure
      UX = per-source isolation, failed collection still ranks the store.
      The field defects were fixed in the **matcher**, not the thresholds:
      numeric tokens must all match (ISO 9001 ≠ ISO 8573-1) + morphological
      aliases (inox ↔ inoxydable). Verified live: the request wording that
      previously forced research now store-hits (20 qualifying)

### Phase B — accounts & team (E2 + settings surfaces)

**Goal:** Enterprise workspaces are real: members, rights, switcher, settings.

- [x] **B1 · `requireRole` backbone** (2026-08-23). `src/server/workspace-guard.ts`:
      `requireMember(userId, workspaceId, minRole)` with rank
      `viewer < buyer < owner` (owner/admin merged 2026-08-23; roles in `member.role`,
      `src/database/schema.ts`). Membership **re-read per call** — a demotion
      or removal bites on the very next request, no session invalidation.
      Guarded ≥ buyer: createRequestFn (returns `forbidden`, UI shows the
      "Accès en lecture seule" alert), startRequestPipelineFn, launchSearchFn,
      cancelRequestFn, all criteria mutations, chat, `/api/upload` (403).
      Pure rank helper `src/lib/workspace-roles.ts` shared with future UI
      gating, under unit test (legacy `admin` ranks like buyer). *Verified
      live:* buyer demoted to viewer → create refused with the alert, zero
      rows leaked, restore → works again. Owner-only checks land with their
      surfaces (B5/B7 — no owner-gated mutation exists yet).

- [x] **B2 · Workspace switcher** (2026-08-23). Top-bar switcher
      (`WorkspaceSwitcher.tsx` + `getMyWorkspacesFn`) — renders only with > 1
      membership, shows name + localized role, switches via better-auth
      `organization.setActive` (session state) and lands on the dashboard.
      Query audit passed: every server fn reads the workspace from the
      session; the only fn accepting an organizationId from input is the
      staff-gated `assignPlanFn` (deliberately cross-tenant). *Verified live:*
      buyer + a second viewer membership → switcher appears, switch re-scopes
      stats/dossiers to zero with no leakage, and B1 refuses creation in the
      viewer workspace with the read-only alert; switch back re-scopes home.
      **Note (user, 2026-08-23): the organisation/workspace design may change
      later — current design accepted to keep moving; revisit planned.**

- [x] **B3 · Invitations** (2026-08-23) — via better-auth's org plugin with
      our rules injected as organizationHooks: 7-day expiry, re-invite
      replaces, **seat cap enforced inside the plugin flow** (members +
      pending at invite time, members at accept time — a direct endpoint call
      cannot bypass it), invited roles restricted to buyer|viewer (one owner,
      ever). SendGrid adapter `src/server/mail.ts` (fetch, no SDK; no key or
      MAIL_SILENT=true → logged) sends the bilingual email; the link stays
      copyable on the team panel. Public `/invitation/$id` page (the id is the
      capability): anonymous → login/signup with return redirect; mismatch →
      told which address; match → accept/decline, accept sets the active
      workspace. *Verified live end to end*, including the seat-cap refusal
      on a Free workspace and a schema fix (invitation.created_at was missing
      for better-auth 1.6). Custom AC (`src/lib/org-access.ts`) teaches the
      plugin our roles — only owner manages the org

- [x] **B4 · Create-member-directly — delivered through the invitation
      flow** (2026-08-23, known deviation from UC-4's set-password-link
      design): the owner enters email + role; a newcomer creates their
      account through the invitation link (their signup IS the set-password
      step — no temporary passwords) and **gets no personal workspace** (Q1:
      the user-create hook skips it when a pending invitation matches the
      email). The dedicated passwordless pre-created-account flow can come
      with E1's reset infrastructure if ever needed

- [x] **B5 · Paramètres surfaces** (2026-08-23). `/parametres` live for every
      role (sidebar un-gated), four tabs: **Profil** (name + language,
      server-persisted, syncs the i18n toggle — closes the E11 item),
      **Abonnement** (read-only: plan, usage bars for daily/lifetime/seats,
      "Contactez-nous" CTA until billing), **Préférences de sourcing** (the UI
      that finally WRITES `sourcing_rules`: activate sources, country origin
      global/list — owner edits, others read; all-activated stores null so
      future sources arrive activated), **Utilisateurs** (owner-gated tab,
      disabled-not-hidden: member list + seat usage; invite/create arrive with
      B3/B4). *Verified live:* rules row written (`list ["FR","DE"]`,
      updated_by trail) and reset; Abonnement mirrors the internal plan.

- [x] **B6 · Managerial view** (2026-08-23) — folded into the Utilisateurs
      panel: per-member requests (rolling 24h + lifetime) beside each role,
      seat usage at the top. A separate "Mon équipe" tab can split out when
      the table outgrows one screen

- [x] **B7 · Ownership transfer** (2026-08-23) — `transferOwnershipFn`:
      owner-only, target must be a member, atomic swap in one transaction
      (previous owner → buyer); confirm dialog on the team panel. Role edits
      can never mint or touch an owner (beforeUpdateMemberRole hook).
      *Verified live: swap executed, exactly one owner at every instant*

- [x] **B8 · Plan ladder built** (2026-08-23, one migration `0009`):
      `plan.audience` (individual | organization | internal), **lifetime trial
      cap** `max_requests_total` (Free = 2 — checked BEFORE the daily window;
      distinct `lifetime` refusal, hero pitches the upgrade), `max_members`
      (Free/Pro 1 · Business 5 · Enterprise 0 = custom — enforced at
      invitation time when B3 lands), `quota_scope` (individual = per user,
      organization = pooled; `checkRequestQuota(orgId, userId)` counts on
      `created_by` for user scope). New `enterprise` row (100/day, 20, best).
      **Abonnements screen**: nav renamed, tabs per audience, every new column
      editable with validation + cost estimate + `updated_by`. *Verified
      live:* Free workspace with prior requests → "Essai gratuit épuisé"
      upgrade alert; both tabs render with correct values. Note: audience-
      constrained assignment is UI-grouped only — hard enforcement waits for
      the workspace-type decision (design revisit).

- [x] **B9 · GATE — email provider: SendGrid** (decided 2026-08-23, recorded
      in README §9). Unblocks real email for B3/B4, email verification (E1)
      and notifications (E9). Wiring task: `src/server/mail.ts` adapter
      (vendor-SDK rule applies — nothing imports SendGrid directly),
      `SENDGRID_API_KEY` in `.env` (prod only; dev logs sends), FR/EN
      templates live with E9.

### Phase C — collections, admin & the commercial tier

**Goal:** staff runs the source catalogue; Recommandé exists and ranks fairly.

- [x] **C1 · `/interne/sources`** (2026-08-24) — platform owner/manager
      (`sources` feature in `src/lib/roles.ts`): one tab per source
      (layout reworked 2026-08-24) with enable/disable switch, store browser (memberships, freshness,
      counts, capped at 200), **"Mettre à jour"** (category required + optional
      country → `source_run` trigger=admin created by the fn, collection runs
      on the **research queue** — web never calls Claude; one admin run at a
      time per source), per-source ban/unban with mandatory reason + who/when
      trail, global supplier ban/unban, health column from the last
      `source_run` (5s polling while a run is live). Server fns in
      `src/lib/source-admin-fns.ts`; `runAdminRefresh()` in
      `src/server/research.ts` reuses the exact request-path persistence.
      Store-only sources render the button-less explanation instead of the
      form; a **disabled source can still be refreshed on purpose** (warming a
      store before enabling it is a legitimate rollout move). *Verified live
      in dev end to end:* admin refresh « vannes papillon inox sanitaires ·
      DE » → worker-research collected → 1 candidate, 1 new supplier,
      membership + audit row, screen live-updated; per-source ban → DB row
      with reason + banned_by → unban; global ban/unban; enable toggle.

- [x] **C2 · First registry connector** (`registry-ca`) — ✅ **BUILT
      2026-08-24** (investigation same day, findings in README §9). Static
      connector over the federal bulk open data (OGL, commercial OK):
      full-pull of the "Active business corporations" CSV (~100 MB, 643 863
      rows, daily upstream), self-contained streaming RFC 4180 parser,
      numbered shells filtered (~249k — digit-only names would false-match
      numeric criteria like "ISO 9001"), confidence 60, no fabricated
      descriptions, per-corp provenance URL. Seeded **enabled=false**
      (migration 0014). *Verified live in dev:* pull → **393 339 records in
      ~40 s** (chunked upserts); second pull → `added=0`, idempotent by
      dedup; default-scope record query stays at **0.04 ms** (SQL scope
      filter in scope.ts). Registry data stays a name-only discovery source —
      its real value is E10 verification (federal lookup API, per §9).
- [x] **C2b · Big-store SQL prefilter** (2026-08-24) — enabling `registry-ca`
      is now performance-safe. Sources above `BIG_STORE_THRESHOLD` (5k rows,
      env-tunable) are prefiltered IN SQL: only records whose NAME matches a
      request-criteria token (≥3 chars, same vocabulary as the scorer —
      shared `src/lib/match-tokens.ts`, raw accented variants included, capped
      at `BIG_STORE_FILTER_LIMIT` 20k) are loaded; with no usable tokens a big
      store contributes only its promoted records. Small stores keep the full
      in-memory behavior. *Measured in dev with registry-ca (393k) enabled:*
      token-less request → 36 ms, pool 42; token-rich request ("vannes …
      inox 316L") → **345 ms, pool 2 450, 53 qualifying → store-hit**. Also
      fixed same day: the request-time fallback collects from DYNAMIC sources
      only (`ec374a1`) — a static connector can never fire mid-request.
      **Remaining product caveat, not a code gate:** name-matched registry
      records can now legitimately store-hit and reach a Top-N as bare names
      (no website, no description, ~45 % compatibility). Enabled in dev to
      exercise it; keep prod's switch OFF until the enrichment agent exists
      or the bare-name quality is accepted.

- [ ] **C3 · `supplier_partner` + `/interne/partenaires`.** Migration per
      README schema (status, source `paid|granted`, granted_by, starts/ends,
      notes; uq supplier_id). Grant requires `verification_status='verified'`
      (enforced in the fn). Screen: grant/renew/suspend with trail. Read-time
      expiry (`ends_at > now()` in the matcher query, no cron).

- [ ] **C4 · Banded ranking + badges.** In `createMatchesForRequest()`
      (`src/server/matching.ts:195`): order by 5-point band → tier
      (Recommandé > Vérifié > none) → exact score → existing deterministic
      tiebreak; tier + band recorded in `score_breakdown`. **Zero score
      points for Recommandé.** UI: badge components (nothing / ✓ Vérifié /
      ★ Recommandé) on dossier top-N, supplier directory, report; report
      methodology gains the disclosure line (FR/EN).
      *Accept:* fixture test — two suppliers same band, partner ranks first;
      partner in a lower band stays below.

- [ ] **C5 · GATE — Alibaba ToS/licensing check** before any `alibaba`
      connector code. Legal reading, record verdict in README §9.

### Phase D — stores are disposable; suppliers are promoted

**✅ BUILT 2026-08-24 (same session as the design).** What sources collect
lives in per-source stores as raw `source_record` rows — *candidates* to
become suppliers; a `supplier` row is created only at **promotion** (ranking
into a request's Top-N). **A store can be wiped at any time without
impacting the platform** — everything load-bearing references promoted
suppliers only.

- [x] **D1 · Migration — `source_record`** (0012 + 0013): replaces
      `supplier_source`; uq(data_source_id, dedup_key), candidate fields,
      payload, ban trail, **nullable `supplier_id` set at promotion**.
      Backfill: every membership became a promoted record (fields copied
      from the supplier; legacy null dedup_keys get `legacy:<id>`), then
      `supplier_source` dropped. *Verified on dev AND on a prod-dump
      restore (51 records backfilled promoted, matches untouched).*
- [x] **D2 · Collection writes records, never suppliers** —
      `persistFromSource` upserts `source_record` only; re-encounter
      refreshes last_seen (+ the promoted supplier's freshness); ban
      stickiness at record level (upsert touches active rows only).
- [x] **D3 · Matching over logical candidates + promotion at Top-N** —
      `eligibleCandidates()` (scope.ts) groups records by dedup_key across
      effective sources and merges promoted suppliers (records fold into
      their supplier via link OR key); `scoreSupplier` generalized to the
      structural `Scoreable`; `createMatchesForRequest` promotes the ranked
      Top-N (supplier insert through the dedup unique index +
      `source_record.supplier_id`) before writing matches. *Verified live:
      cold request #3023 collected 6 records → exactly Top-5 promoted, the
      6th stayed an unpromoted candidate in the store.*
- [x] **D4 · Store wipe** — `wipeSourceStoreFn`, platform-OWNER only (above
      the manager feature gate), two-step confirm, audited as a source_run
      row (`scope: {action:'wipe', deleted:N}`). *Verified live: wiped all
      43 records → 42 suppliers, 50 matches intact, dossier #3023 rendered
      identically.*
- [x] **D5 · Screen follows** — store browser lists records with the
      "promu" badge, global-ban control only on promoted rows, counts add
      "N promus", wipe button, runs table renders full-pull and wipe rows.
- [x] **D6 · Tests** — existing units updated to the candidate shape (27
      pass). Promotion idempotence, wipe safety and ban stickiness are
      DB-bound — verified live against the dev stack per the repo's
      unit-only policy (integration tests come with CI, if CI ever comes).

### Phase S — ADR-001: the demand-pull supplier graph (ACCEPTED 2026-08-26)

**The supplier-provisioning strategy pivoted** — decision record in
[the decision record in README §1](README.md#adr-001-part-i)
(diagrammed artifact linked from there). Principles: **demand-pull** (nothing
is spent on a supplier until a request needs them) and **the deal loop is
the data-acquisition engine** (facilitation outcomes are the unscrapable
moat). New source-role axis: *discovery* sources are workspace-selectable;
**registries are verification infrastructure** — never matched, never in
workspace settings, evidence lines on supplier profiles only; their stores
stay as local verification tables, refreshed ~every 6 months. The supplier
graph = the `supplier` table as node + dated, sourced edges (capabilities,
shipments, registry snapshots, certs, verification evidence, deal
outcomes); lifecycle `lead → profiled → verified → engaged → partner` is
derived from edges, never set by hand.

- [x] **S1 · Category taxonomy — BUILT 2026-08-26** (`src/lib/taxonomy.ts`):
      in-house tree, **78 nodes** (16 sectors → 62 categories), FR/EN
      labels, HS heading mappings (the customs bridge), matching keywords
      drawn from the scorer's own vocabulary (`match-tokens`). Helpers:
      `categoryById/rootCategories/childrenOf/categoryLabel` and
      `suggestCategory(text)` (pure keyword scoring — pre-fills the form
      from typed text, no AI). A typed module, deliberately not a table
      (moves to rows the day staff editing is needed); **node ids are
      stable — never reuse one**. Integrity + suggestion under unit test
      (`taxonomy.test.ts`).
- [x] **S2 · Structured request form — BUILT 2026-08-26** (primary intake):
      HeroPrompt is now the form — product* + quantité / **catégorie***
      (**searchable combobox** over the S1 tree — cmdk/Popover
      `CategoryCombobox.tsx`, accent-insensitive, matches BOTH locales +
      the node keywords, so "pump" finds "Pompes"; auto-suggested on blur
      while unchosen) /
      matériau / certifications / délai / détails textarea; attachments +
      mic unchanged. Migration **0019**: `request.category_id` (+index).
      `createRequestFn` takes the optional `structured` payload: fields
      become criteria rows VERBATIM (**source "user"**, product row
      required — the primary matching signal; certifications required),
      details still regex-parsed for extra specs without duplicating a
      category the form answered (`structuredCriteria` in
      parse-criteria.ts, unit-tested); title = product; invalid category
      ids stored null, never trusted into cache keys. Auth-gate draft is
      the whole form as JSON (`osi-draft-besoin-v2`); a legacy plain-text
      draft is restored into the details field the same way. *Verified live
      in dev end to end:* form → suggestion picked "Pompes" → request
      #3024 with `category_id=pumps`, 3 user-source criteria rows, pipeline
      store-hit (pool 42 — promoted suppliers only, registries absent per
      S5a), report_ready.
- [ ] **S3 · Category/activity-code retrieval** — replaces the name-only
      big-store ILIKE prefilter for discovery stores: criteria/category →
      activity-code mapping (NIC, SSIC, QC activity classes), zero AI cost.
- [ ] **S4 · Lazy per-request enrichment — ⏸️ DEFERRED (owner + design
      review, 2026-08-28: "is it really a good idea" → no, not now).**
      The original driver died with S5a: bare registry records no longer
      enter matching (verification role), and `global_web` — the only
      search source — returns candidates WITH descriptions, so the
      thin-candidate population S4 exists for is near-empty today, while
      the cost (~$0.15–0.45/request at 3×N) would dwarf research itself
      (~$0.07). **Revive triggers**: a search source that returns bare
      names (e.g. a free BoL connector), or evidence from real requests
      that profiles are too thin (matching misses, buyer feedback).
      Cheapest first slice when revived: enrich only the presented Top-N
      (N, not 3×N), AFTER the report, as profile-deepening + tier-2
      capability evidence. Original seams still apply: `enrich` job on
      the research queue, agent module beside `ai/research.ts`,
      enrichment fields + `enriched_at` on `source_record`, per-run
      audit with token cost.
- [ ] **S5 · Verification battery + source roles** (customs connector
      REMOVED from scope — see below).
      **Customs access investigated 2026-08-26 → CLOSED** (README §9
      "customs-us investigation"): **no free route exists** (Enigma
      retired, FOIA rejected 2023, OEC paywalled; the only routes are the
      paid CBP feed or paid APIs), and the **owner set a HARD CONSTRAINT
      2026-08-26: no paid subscription to any data provider, ever — do not
      align any design with one.** Consequences: `customs-us` is not built;
      discovery = `global_web` + genuinely free sources only; the China
      corridor stays covered by global_web; the `export_record` check is
      dormant unless a truly free licensed route ever appears; tier-2
      capability evidence comes from certifications and the S6 engagement
      loop instead. Do not re-propose paid data options.
      Verification battery =
      the E10 spec (ADR §4): six checks → evidence rows → derived tier
      ladder (0 unverified → 1 existence → 2 capability → 3 Vérifié OSI);
      sanctions hit blocks presentation; scheduled ~6-mo registry refresh
      (the scheduler is the third legitimate caller of connectors, as the
      README always reserved).
  - [x] **S5c · E10 staff review surface — BUILT 2026-08-26**:
        `/interne/verification` (placeholder replaced; owner/manager via the
        existing `verification` feature gate) lists every supplier that has
        been through the battery — **sanctions alerts first**, then
        evidenced (tiers 1-2), tier 0, verified last — with one evidence
        chip per check (detail in the tooltip: registry name, snapshot,
        HTTP status, MX, matched SDN entries, reviewer). **"Vérifier
        (Vérifié OSI)"** writes the `human_review` evidence row (who/when,
        via `recordHumanReview` in server/verification.ts — the
        single-writer rule holds) → derived `verified`, +12 in matching,
        the ✓ badge in /fournisseurs; **"Retirer la vérification"** deletes
        the row and the tier falls back to the automated evidence. Server
        fns in `src/lib/verification-fns.ts` (typed EvidenceDetail
        projection of the jsonb). *Verified live in dev end to end:*
        request #3027 (bearings) → 5 suppliers × 3 checks → screen rendered
        chips incl. an honest "Registre ✗" for NTN·JP (covered country,
        fixture store, not found) → Vérifier on AST Bearings → Examen OSI ✓
        chip, gold Vérifié OSI tier, ✓ badge live in the directory,
        human_review row carries reviewedBy. Tier 3 is now EARNABLE — the
        scorer's +12 stopped being dead weight.
  - [x] **S5b · Verification battery v1 — BUILT 2026-08-26** (the free
        checks; = the E10 core): migration **0020** adds
        `supplier_verification` (one evidence row per supplier × check —
        status, source, sourceUrl, result jsonb, checked_at; uq pair) and
        `sanction_entry` (local OFAC SDN copy, name_slug join column).
        Checks (src/server/verification.ts): **existence** (offline lookup
        of the supplier's dedup_key in the verification-role stores of its
        country — passed with registry name + snapshot date; `failed` =
        covered country, not found; `inconclusive` = country not covered,
        e.g. CN); **digital_identity** (site reachable, MX, RDAP domain
        age — young-domain flagged, never auto-failed); **sanctions**
        (OFAC SDN downloaded when >7 days old — 19 319 entries — screened
        by conservative whole-`nameSlug` equality; a hit → status
        `rejected`, −25, staff reviews). Tier ladder DERIVED in
        `src/lib/verification.ts` (0 → 1 existence → 2 capability → 3
        human_review; projection onto `verification_status`: 3→verified,
        1-2→pending, hit→rejected) — **verification.ts is the ONLY writer
        of that column**; the "any code can set any status" debt dies by
        construction. Runs as a `verify` job on the research queue,
        enqueued right after Top-N promotion (async — the report never
        waits; the tier-1-as-presentation-floor rule flips to inline
        later, once the checks have soak time). Per-check TTLs (existence
        180d aligned to the 6-mo store refresh · identity 30d · sanctions
        7d) make re-runs ≈free. export_record is DORMANT (no-paid-data
        constraint — only a truly free licensed route would revive it);
        certification joins with a free cert-registry route; human_review
        = the E10 staff screen (open). *Verified live in dev end to end:* request
        #3026 → 5 suppliers → SDN auto-downloaded → CN/CZ suppliers
        existence-inconclusive (`country_not_covered`, honest) with
        site/MX evidence; a supplier keyed to a real registry-qc record →
        existence passed (registry name + snapshot 2026-08-25) → derived
        **pending**. 46 unit tests green (tier ladder + nameSlug pinned).
  - [x] **S5a · Source-role split — BUILT 2026-08-26** (first ADR-001 code;
        baseline tag `adr-001-baseline`): migration **0018** adds
        `data_source.role` (`discovery | verification`, default discovery)
        and flips every `country_registry` to verification. `resolveScope`
        now feeds matching from DISCOVERY sources only — a supplier known
        only through verification records is invisible to matching by the
        existing out-of-scope rule (a bare registry name is not a
        presentable candidate). `updateSourcingRulesFn` drops verification
        ids from any payload; Paramètres lists discovery sources only +
        the "registres = vérification automatique" note;
        `/interne/sources` shows a role badge per tab and the ADR-001
        verification explainer (store = lookup table, ~6-mo cadence);
        refresh/upload/wipe unchanged (store warming stays legitimate).
        *Verified in dev:* migration applied (6 rows correct), Paramètres
        shows only Web mondial, registry tabs badge + hint render; tsc,
        eslint, 28 unit tests green. **Bonus same evening: the Singapore
        pull completed** — 618 889 candidates → **613 653 records**, its
        store is warmed as a verification table.
- [ ] **S6 · Engagement feedback loop** — gated with E6: outcomes (response
      time, MOQ, lead time, quotes) write back onto the supplier as edges.
      The moat; build the schema seams when E6's flow is defined.

### Phase P — the transaction dossier & contract centre (ADR-002, proposed 2026-08-29)

**The portal brief** ([BRIEF-portail-entreprise.md](BRIEF-portail-entreprise.md))
brings its own process and it is NOT the one this backlog held. Decision record:
[ADR-001 Part II](README.md#adr-001-part-ii) — **✅ ACCEPTED by the
owner 2026-08-29**, with four decisions taken at acceptance:

- **The BUYER picks** which of their Top-N are asked for a quote; OSI does the
  sending. (P2 therefore carries a buyer-facing selection surface.)
  **⚠️ Superseded 2026-11-14** by the validated V6 parcours: OSI picks from
  the KPI #1 shortlist, and the buyer sees no supplier before the Decision
  Pack. Still how the code behaves until Phase V task V05 ships.
- **Contracts v1 = two types only**: mandat OSI↔client and the buyer↔supplier
  order. The other five follow once the machinery is proven.
- **Signing is a permission key** (`contracts.sign`) assigned per role from
  Rôles & accès. **Custom roles** are a separate new feature — Phase R below.
- **No e-signature vendor.** Buyer and OSI sign **in the platform** (they are
  authenticated); external parties are **manual upload** by staff. Two
  mechanisms, one `contract_party` row and one trail.

**RETIRED by ADR-002** (do not build these — they were never built, only
planned): the `engagement` entity and `engagement_events`, the "Engager" button
on a Top-N supplier, the ops engagement queue and the "connected" state, and
E8's standalone `transaction`. The process is now
`demande → fournisseurs → soumissions → acceptation → dossier de transaction →
contrats → commande → livraison`.

**Owner constraints already recorded:** suppliers and sub-contractors have **no
platform access** in v1 — staff mediate every external interaction, by email
through the platform (2026-08-29). Parties are ROWS, never users.

- [x] **P0 · Shell, navigation & designs — DONE 2026-08-29.**
      ① **Two designs, user-switchable — BUILT.** `light` (the original) and
      `dark` (the brief's `#111111` · `#1E1E1E` · `#202020` · `#E6E6E6`), the
      switch being the **sun/moon button in the top bar**. Contracts:
      **server-rendered** — `<html class="dark">` comes from the request
      (`osi-design` cookie → `user.design` (migration **0032**) → `light`),
      resolved in `getSessionFn` beside the language, so there is **no flash
      of the wrong theme and no hydration mismatch**; the dark palette is a
      **token block in `styles.css`, never a parallel stylesheet**, giving
      three grounds (sidebar `#0B0B0B` < page `#111111` < card `#1E1E1E`) —
      a dark sidebar on a dark page dissolved into it otherwise;
      **`--gold-soft` is now DERIVED** by `color-mix` from `--gold` per design
      (white tint in light, `#111111` tint in dark), so an accent is **one
      value** and cannot be light-only by construction — that was the actual
      bug behind "audit the accents on both grounds", since the stored
      near-white tint made every accent chip a glaring block on dark.
      Signed-in users persist through `setDesignFn` (session cache purged);
      anonymous visitors keep the cookie. *Live-verified: SSR emits the class
      from the cookie, a fresh tab renders dark with a clean console, the
      toggle flips instantly with no reload, all five accents read on both
      grounds, and the light design is unchanged.*
      ② **Home IS the dashboard — BUILT** (deploy #12). `/` keeps its route
      and SEO meta; `nav.accueil` → `nav.tableauDeBord`; the signed-in view is
      the dashboard with its own header. *Enriching it toward the brief's
      mockup (dépenses chart, activités récentes) is still to do.*
      ③ **The form moved to Demandes — BUILT** (deploy #12): `HeroPrompt`
      gained `hero` | `embedded`; `/` keeps the hero mount for anonymous
      visitors (that IS the auth gate), `/demandes` carries the form under a
      « Nouvelle demande » toggle. The draft trap is closed — the gate returns
      to `/demandes` and the collapsed section is hidden with CSS, never
      unmounted, so the resume effect always runs.
      ④ **Merged nav — BUILT** (deploy #12): 11 client + 9 interne = 20;
      unbuilt entries are greyed with **no route at all**; `Analyses` moved
      into the INTERNE block. Full table in the nav section of this backlog.
      ⑤ **Dead download button removed** from the top bar (owner, 2026-08-29)
      — it had no handler and never did anything; its i18n key went with it.
- [x] **P1 · Schema spine — BUILT 2026-08-29** (migration **0033**).
      `quote` · `deal` · `deal_event` · `contract` · `contract_party` ·
      `contract_event` + `contract_number_seq`, plus the pure state machines
      and 21 unit tests in `src/lib/deal-status.ts`.
      **Deliberately NOT created yet**: `order_milestone`, `document`,
      `payment`, `message_thread` — they land with P7-P10, shaped by what
      those screens need rather than guessed five phases ahead.
      Contracts a later session must not re-derive differently:
      • **External parties are ROWS, never users** — every reference to one is
        nullable and paired with a NAME SNAPSHOT (the audit_log tombstone
        rule), because the record must stay readable when the row is gone.
      • **No splitting** (owner: *"étape 09, pas de répartitions"*) — enforced
        by the partial unique index `quote_one_accepted_per_request_uq`, so
        two simultaneous acceptances cannot both win. `accepted` is a terminal
        quote state.
      • **Closure is two acts by two actors** (owner: *"étape 15, closed by
        staff, after buyer review with satisfaction"*) — `delivered → closed`
        is ILLEGAL; it must pass through `reviewed`. `deal.satisfaction` +
        `review_comment` are the buyer's, `closed_by` is staff's.
      • **Money is an integer plus a currency, never converted** (no rate
        source exists). `amount_cents` + `currency`.
      • **Contract status is a FUNCTION of its party rows**
        (`statusFromSignatures`), and the `2/4` indicator counts MANDATORY
        signatures only — so the stored status and the indicator cannot
        disagree. Expiry and the brief's five list filters are **derived at
        read time**, never stored columns and never a cron.
      • **`contract_event` is not `audit_log`** — the journal is purged at 3
        months by owner rule; signature evidence has to outlive that, so it
        lives beside the contract, permanently, with tombstone actor ids.
- [x] ~~**P1 · Schema spine.**~~ `quote` (soumission: request + supplier, status
      `requested | received | declined | accepted | expired`, price, currency,
      lead time, MOQ, incoterm, terms, received_at), `deal` (the dossier —
      accepted quote, buyer org, supplier, value, currency, status), `deal_event`
      (timeline, `request_event` pattern), `contract` + `contract_party` +
      `contract_event`, `order_milestone`, `document`, `payment`,
      `message_thread` + `message`. Every buyer-facing table workspace-scoped
      and indexed on it; party references nullable + name/email snapshot
      (tombstone rule). Status machines in `src/lib/*-status.ts`, guarded like
      `request-status.ts`.
#### How to read these tasks

Each one is written to be executed **cold**, by a session with no memory of
this one. Before starting any of them, read: this Phase P header, the
"Contracts a next session must NOT re-derive differently" section above, and
[ADR-001 Part II](README.md#adr-001-part-ii). The parcours the
owner validated is the 16-step diagram in the artifact linked from the ADR.

**House rules that apply to every task below** (they are not repeated each
time): server fns are `createServerFn().inputValidator(z…).handler()` with
**server-only modules dynamically imported INSIDE the handler** (the Start
compiler splits handler bodies out; a top-level `@/server/**` import leaks
into the client bundle); every mutating fn re-reads membership through
`requireWorkspaceRole(headers, minRole)` from `@/server/workspace-guard`;
every staff-gated fn checks `effectiveHasPermission(session, key)` — **never
`user.platformRole` directly**, staff powers exist only inside the internal
workspace; every query is workspace-scoped; every user-facing string is an
i18n key in BOTH `fr.json` and `en.json`; **new i18n keys need
`docker restart osi-web-1`** or SSR renders raw keys; nav entries stay
`disabled` in `AppSidebar.tsx` until their module is real. Quality gates
before any commit: `npx tsc --noEmit`, `npx eslint src/`, `npm test`. Verify
in the browser before committing; deploy only when the owner asks.

---

- [x] **P2 · Soumissions — BUILT 2026-08-29** (parcours steps 05-08).
      `src/lib/quote-fns.ts` (requestQuotes · getMyQuotes · **getAllQuotes** ·
      getQuotesForRequest · recordQuote · declineQuote), `src/server/deals.ts`
      (recordDealEvent + guarded transitions), `/soumissions`, checkboxes +
      « Demander une soumission » on the dossier Top-N, `soumissions` un-greyed
      in the nav, `deals` permission key, `quote_received` notification.
      **Per-request country origin shipped with it** (migration 0037,
      `request.country_codes`): the form takes ISO codes with an info popover
      listing the **24 corridors** OSI sources from, alphabetical BY CODE (the
      code is what the buyer types, and code order keeps the list identical in
      FR and EN — name order would reshuffle); **the request
      overrides the org preference, and falls back to it when unset** (owner
      2026-08-29) — `resolveScope(orgId, requestCodes)`, `requestScope ??
      workspaceScope`.
      **The gap that live testing caught, and a lesson for P3-P6:** quotes
      belong to the BUYER's workspace while staff stand in the internal one,
      so the first cut showed staff an empty page and they could not record
      anything. Every Phase P surface needs its ops half — `getAllQuotesFn` +
      `EmployeeTabs`, the `getAllRequestsFn` pattern. Do not forget it again.
      *Verified live end to end:* #3036 restricted to CA returned five
      Canadian suppliers (47 non-CA pool suppliers excluded); the buyer ticked
      2 of 5 → exactly 2 `quote` rows + a `quotes.requested` timeline event;
      staff recorded 18 450,50 CAD / 45 j / FOB → `received`, `responded_at`
      stamped, response time 0.1 h shown, and the buyer notified. A buyer with
      no `deals` permission correctly sees no entry form.
- [x] ~~**P2 · Soumissions — the buyer picks, OSI solicits, staff records.**~~
      *Parcours steps 05-08. Depends on: P1 (done). Blocks: P3.*

      **What it does.** The buyer selects, from their dossier's Top-N, which
      suppliers to approach (owner: *"the buyer picks"*). That creates `quote`
      rows in `requested`. Staff then send the requests and, when answers come
      back by email, key each one in. The buyer watches the tab fill up.

      **Files.** New `src/lib/quote-fns.ts` (server fns) and
      `src/server/deals.ts` (impure side: `recordDealEvent`, guarded
      transitions — mirror `src/server/requests.ts`). New route
      `src/routes/soumissions.tsx`. Touch `src/routes/demandes/$id.tsx` (the
      selection UI on the Top-N) and `AppSidebar.tsx` (un-disable
      `soumissions`).

      **Server fns.**
      • `requestQuotesFn({ requestId, supplierIds[] })` — guard `buyer` on the
        request's workspace; insert one `quote` per supplier with
        `status:"requested"`, `supplier_name` **snapshot**, `requested_by`,
        `requested_at`; idempotent through `quote_request_supplier_uq`
        (re-asking updates rather than duplicating). Writes a `deal_event`?
        No — there is no deal yet; write a `request_event`
        (`quotes.requested`, `{count}`) so it lands on the existing timeline.
      • `getQuotesForRequestFn({ requestId })` — workspace-scoped list.
      • `recordQuoteFn({ quoteId, amountCents?, currency?, quantity?, moq?,
        leadTimeDays?, incoterm?, paymentTerms?, validUntil?, notes? })` —
        **staff only** (`effectiveHasPermission(session, "deals")`); sets
        `status:"received"`, `responded_at = now()`, `recorded_by`. Guard the
        transition with `canTransitionQuote`.
      • `declineQuoteFn({ quoteId, reason? })` — staff; → `declined`.

      **UI.** On the dossier detail, each Top-N supplier gets a checkbox and a
      « Demander une soumission » action (hidden for `viewer` — read-only
      seats cannot spend). On `/soumissions`, the buyer sees their quotes
      grouped by request with status chips; staff see the same list plus the
      entry form (use `EmployeeTabs` for Vue globale / Mes données).

      **Notifications.** Register `quote_received` in
      `src/lib/notification-types.ts` (in-app + email) and emit from
      `recordQuoteFn` via `notifyUser` — the buyer should not have to poll.

      **Acceptance.** Buyer selects 3 of 5 → exactly 3 `quote` rows in
      `requested`, none for the other 2. Staff records one → `received` with
      `responded_at` set and the buyer notified. Re-asking the same supplier
      does not create a second row. A `viewer` cannot request quotes.

      **Gotcha.** `supplier_name` is a snapshot, not a join — write it at
      insert time. The whole point is that the row survives the supplier.

- [x] **P3 · Comparaison & acceptation — BUILT 2026-08-29** (parcours steps
      09-10). `acceptQuoteFn` in `src/lib/quote-fns.ts` + the comparison and
      accept UI on `/soumissions`.
      In ONE transaction: the chosen quote → `accepted`; every sibling
      `received` quote → `declined` (leaving them open would suggest a choice
      that can no longer be made); the `deal` inserted with supplier and
      creator SNAPSHOTS and the quote's amount/currency/incoterm; the winning
      `match` → `selected` and the rest → `rejected` — the enum has carried
      those two values since day one and nothing ever set them.
      Then `deal.opened` on the dossier timeline, `quote.accepted` on the
      request timeline, and an `audit_log` row.
      **Only the BUYER accepts** — `requireWorkspaceRole(…, "buyer")`, so a
      viewer seat cannot commit the company and staff cannot either
      (verified: staff see both offers with no accept button).
      **The no-splitting refusal is CAUGHT, not thrown**: the partial unique
      index raises 23505 and the fn returns
      `{ok:false, reason:"already_accepted"}`, which the UI shows as "create a
      new request for a second supplier" rather than a 500.
      *Verified live:* two offers compared (16 990 vs 18 450 CAD), the cheaper
      accepted → deal opened (Hy-Lok, 16 990 CAD, EXW, créé par Buyer), the
      other quote `declined`, 1 match `selected` + 4 `rejected`, both timeline
      rows and the audit row written. A direct SQL attempt to accept a second
      quote on the same request was **refused by the database**:
      `duplicate key value violates unique constraint
      "quote_one_accepted_per_request_uq"`.
- [x] ~~**P3 · Comparaison & acceptation — the dossier opens.**~~
      *Parcours steps 09-10. Depends on: P2. Blocks: P4.*

      **What it does.** The buyer compares received offers side by side and
      accepts ONE. Acceptance is the single event that creates the `deal`.

      **Files.** `src/lib/quote-fns.ts` (add `acceptQuoteFn`),
      `src/server/deals.ts` (`openDealFromQuote`), `src/routes/soumissions.tsx`
      (the comparison table), new `src/routes/commandes.tsx` skeleton (the
      dossier list — its milestones arrive in P7).

      **`acceptQuoteFn({ quoteId })`** — guard `buyer`. In ONE transaction:
      quote → `accepted` (guarded by `canTransitionQuote`); sibling quotes on
      the same request → `declined`; insert the `deal` (`supplier_name` and
      `created_by_name` snapshots, `amount_cents`/`currency`/`incoterm` copied
      from the quote, `status:"open"`); write `deal_event` `deal.opened`;
      mark the winning `match` row `selected` and the others `rejected` (the
      enum already carries both and has never been used); `logAudit`
      `deal.opened`.

      **The race is already handled** — `quote_one_accepted_per_request_uq` is
      a partial unique index, so a second acceptance fails at the database.
      Catch that violation and return a typed refusal, do not let it 500.

      **Acceptance.** Accepting creates exactly one `deal`; a second
      acceptance on the same request is refused cleanly; the losing quotes
      read `declined`; the dossier shows the accepted offer's terms.

- [x] **P4 · Centre contractuel v1 — BUILT 2026-08-29** (parcours step 11,
      brief §3). `src/lib/contract-fns.ts` (getContracts · draftContracts),
      `src/lib/contract-types.ts` (the parties → required-contracts mapping),
      `/contrats` (list) and `/contrats/$id` (fiche), `contrats` un-greyed.
      Permission keys added: `contracts` (feature) + `contracts.send`,
      **`contracts.sign`** and `contracts.void` (capabilities) —
      **signing defaults to OWNER-ONLY and is granted per role from Rôles &
      accès** (owner 2026-08-29: a manager putting the company's name to a
      commercial commitment is a real delegation, so it starts off).
      **Nothing is stored that can be derived**: the five filters come from
      `contractFilter()` and the N/M from `signatureProgress()` — both already
      unit-tested — so the indicator and the status cannot drift apart. There
      is no `filter` or `signed_count` column and there must never be one.
      **Numbering** `OSI-<year>-<0000>` from `contract_number_seq`,
      platform-global so a number a buyer quotes is unambiguous.
      **The mapping decides WHICH contracts** (brief §4 step 3): staff may add
      one it did not predict, but the list surfaces dossiers still missing a
      required contract so they cannot silently skip one.
      *Verified live:* drafting for the Hy-Lok dossier produced OSI-2026-0001
      (Mandat OSI ↔ client: buyer + OSI) and OSI-2026-0002 (Commande acheteur
      ↔ fournisseur: buyer + supplier), both 16 990 CAD / EXW pre-filled from
      the deal, 0/2 signatures, filters Tous 2 · Actifs 2 · rest 0, a
      `contract.created` trail row each, and the fiche rendering §3.2 fields
      plus the §3.3 parties table. The supplier party carries a supplier_id
      AND a name snapshot; the OSI party carries neither reference, only the
      name — parties are rows, never users.
      **Still to come in P6:** the Action column says "Signature — bientôt";
      sending, signing and reminders land there.
- [x] ~~**P4 · Centre contractuel v1 — THE PRIORITY.**~~
      *Parcours step 11 (list + fiche). Depends on: P3. Blocks: P5, P6.*

      **What it does.** The brief's §3: a contract list with the five filters
      and the `N/M` signature indicator, and a contract detail page with the
      parties table.

      **Files.** New `src/lib/contract-fns.ts`, `src/routes/contrats.tsx`
      (list), `src/routes/contrats.$id.tsx` (fiche). Un-disable `contrats` in
      `AppSidebar.tsx`. Add permission keys to `src/lib/roles.ts`:
      `contracts` (feature), `contracts.send`, `contracts.sign`,
      `contracts.void` (capabilities) — plus a migration seeding
      `platform_permission` rows, **owner-only defaults**, following migration
      0031's pattern.

      **Everything derived, nothing stored.** The five filters come from
      `contractFilter()` and the indicator from `signatureProgress()` — both
      already written and unit-tested in `src/lib/deal-status.ts`. Do not add
      a `filter` or `signed_count` column.

      **Numbering.** `OSI-<year>-<4 digits>` from `contract_number_seq`
      (created in 0033), formatted at insert: `OSI-2026-0042`.

      **Fiche contents** (brief §3.2): number, title, linked deal, buyer,
      supplier, sub-contractors, value + currency, incoterm, payment terms,
      creation date, échéance, status, parties table with per-party status and
      action, and the `contract_event` history.

      **Acceptance.** A contract with 2 of 4 mandatory parties signed shows
      `2/4` and sits in « À signer »; one with an élapsed `due_at` shows
      « Expirés » **without any write**; a signed one shows « Complétés ».

- [x] **P5 · Templates + required-contract surfacing — BUILT 2026-08-29**
      (migration **0038**, `contract.content`).
      `src/lib/contract-templates.ts` renders the two v1 types in FR and EN
      from the deal AND the accepted quote (payment terms, quantity, MOQ and
      lead time live on the quote, not the deal — the draft fn now loads
      both). 10 unit tests.
      **Two rules that look like they break the house style, and do not:**
      • **The rendered text is STORED, not derived.** Everything else derived
        at read time is a fact about the present (a filter, a signature
        count); a contract is a record of what the parties were shown.
        Editing a template must never rewrite something already signed, so
        `renderContract` runs ONCE at draft time and the result is frozen in
        `contract.content` with the `version` that produced it.
      • **It is rendered in ONE language, not the reader's.** A timeline
        re-reads in your locale; a contract does not. The document's language
        comes from `request.locale`, and the fiche labels it
        (« Document rédigé en anglais » while the UI stays French).
      A missing term renders as `[à compléter]`, never as a plausible
      default — a contract that invents a payment term is worse than one
      showing a line to fill.
      **Re-drafting is refused past `draft`** (server-side, not just hidden
      in the UI): once sent, the text is what the parties saw.
      **The gap now surfaces on the DOSSIER** (`/demandes/$id`), not only on
      `/contrats`: the buyer sees which mandatory contracts are missing, and
      only staff get the « Préparer » button. Same `missingContracts` mapping
      as the drafting fn, so warning and action cannot disagree.
      *Verified live, both roles:* a pre-P5 contract showed « Aucun texte »
      then rendered its 7 clauses on re-draft, with the quote's 60-day lead
      time and `[à compléter]` where the quote held nothing; flipping the
      request to `en` produced an English document inside a French interface;
      deleting a required contract put the warning on the dossier for the
      buyer WITHOUT a button and for staff WITH one; drafting from the
      dossier re-created it with its text already frozen.
      **Not built, deliberately:** staff adding a contract type the mapping
      did not predict. All five extra types from brief §5 are still deferred,
      so there is nothing to pick from — it lands with them.

      **Corrected 2026-11-19 — template version 2: a unit price was printed
      as the total** (no migration, live since deploy #50).
      *What was wrong (read on a rendered contract in dev, 2026-11-19):* the
      purchase order's « 3. Prix » said « Prix total convenu : 980,00 $ US,
      selon la soumission acceptée par l'Acheteur ». That amount is
      `deal.amount_cents`, copied from `quote.amount_cents` when the offer is
      accepted — and the offer's amount is a UNIT price: the RFQ asks for
      « Prix unitaire et devise » (`src/lib/rfq-mail.ts`), the portal's field
      is « Prix unitaire ». The mandate carried the same assumption in
      « 4. Transaction visée » : « Valeur de la transaction : … ».
      *What the text says now, FR and EN:*
      • **Bon de commande, 3. Prix** — « Prix unitaire convenu : … , selon la
        soumission acceptée par l'Acheteur. Le prix total de la commande
        résulte de ce prix unitaire appliqué à la quantité indiquée à
        l'article 2 (Marchandise). Ce prix unitaire est ferme, sauf
        modification écrite acceptée par les deux parties. »
      • **Mandat, 4. Transaction visée** — « Prix unitaire de la soumission
        acceptée : … . Quantité : … . La valeur de la transaction résulte de
        ce prix unitaire appliqué à cette quantité. » The mandate has no
        goods clause, so it now states the quantity beside the price.
      **No total is printed, on purpose.** `quote.quantity` is free text
      (« 5 000 unités », or nothing — then the clause reads
      « Quantité : [à compléter] »), so a total cannot be computed, and one
      worked out from a guess would be signed as if agreed.
      **`CONTRACT_TEMPLATE_VERSION` 1 → 2.** A draft written under version 1
      is stale (`isStaleContent`) and « Régénérer le texte » rewrites it; a
      contract already sent or signed keeps its text — the P5 rule, unchanged
      and still enforced server-side (`not_draft`).
      4 tests added (14 in `contract-templates.test.ts`): the order states a
      unit price with one figure in the clause and points at the clause that
      carries the quantity, in both languages; the mandate no longer calls it
      the value of the transaction; an offer without a quantity leaves a
      blank; version 1 content is stale.
      **A stale draft now says so** (`contrats.staleNotice`, FR + EN, on
      `/contrats/$id`). `contentStale` had been computed since P5 and read by
      no screen: the regenerate button was on every draft, and nothing told
      staff that a given draft needed it. The notice sits above the text,
      under the same two conditions as the button — the `contracts`
      permission and status `draft` — and names the version the text was
      written under. **It asks; it does not block « Envoyer aux parties ».**
      *Verified live in dev, on a server started from this branch against
      the dev database, with one version-1 draft inserted for the check and
      deleted after:* the Owner standing in the internal workspace saw the
      notice above « Prix total convenu : 5 000,00 $ »; « Régénérer le
      texte » replaced the text with the seven version-2 clauses (« Prix
      unitaire convenu : 5 000,00 $ … quantité indiquée à l'article 2
      (Marchandise) », « Quantité : [à compléter] »), the notice went, and
      « Texte régénéré · Owner » appeared in the history; the English string
      was read with the interface switched to English; the buyer of that
      workspace saw the draft with neither the notice nor the button.
      **Not exercised live:** a mandate; an English document; the notice on
      the list (there is none — it is on the contract's page only); the
      Owner in a personal workspace is a buyer there and got a 404, as
      designed.
      **The screens say « Prix unitaire » too.** The contract page and the
      `/contrats` column labelled that amount « Valeur » / "Value"; the key
      is now `contrats.col.unitPrice` (« Prix unitaire » / "Unit price").
      *Verified live in dev, same way, one test contract inserted and
      deleted:* the column header on `/contrats` and the field on
      `/contrats/$id`, in French and in English, as the buyer of the
      workspace. The staff list (one more column, same header cell) was not
      opened.
      **Partners were shown the same amount as the value of the goods —
      relabelled.** `goods_value` in a case's facts is `deal.amount_cents`
      (`src/server/dossier.ts`) or `quote.amount_cents`
      (`src/server/partner-hub.ts`): the unit price. `partner-need.ts` gives
      it to the **insurance** and **customs** kinds — the two that price on
      a goods value — and it read « Valeur de la marchandise » on their case
      page (`/partenaires/dossier/$id`) and in their view of the Transaction
      Room. It now reads **« Prix unitaire du fournisseur »** / "Supplier's
      unit price". Both kinds already receive `quantity` beside it; a test
      keeps that true (`partner-need.test.ts`; 1049 tests in all once
      rebased on V28–V31).
      The fact keeps its name `goods_value` in the code — a rename touches
      the partner types, two server readers and their tests, and was not
      asked; its doc comment now says what it holds.
      **Not verified in the browser:** the dev database holds no partner and
      no case, so neither partner screen could be opened. The buyer's
      Transaction Room was opened and already said « Prix unitaire » (a
      different label, `view.offer`). The change is one string per language
      under a key two components read.
      **Left as they are, each a decision for the owner:**
      • contracts **sent or signed under version 1** still say « Prix total
        convenu » — correcting one means a new contract, not an edit. How
        many exist was not counted here;
      • **a value of the shipment for insurance and customs partners** —
        they now read a unit price and a free-text quantity, and work the
        value out themselves. Giving them the figure needs the numeric
        quantity below;
      • **sending a stale draft is not refused** — the notice asks, the
        server does not check. Refusing it would be a rule in
        `sendContractFn`, not a wording change;
      • a **numeric quantity on offers** — the only thing that would let a
        contract print a total. Not added (owner decision, separate).

- [ ] ~~**P5 · Required-contract derivation + templates.**~~
      *Parcours step 11 (the automatic half). Depends on: P4.*

      New `src/lib/contract-types.ts` — a **typed module, not a table** (the
      `taxonomy.ts` pattern; it becomes rows the day staff need to edit it).
      Maps the parties a deal has → the contracts it requires. **v1 ships two
      types** (owner 2026-08-29): `mandate_osi_client` (always) and
      `purchase_order` (always). The other five from brief §5 (transporteur,
      courtier, inspection, NDA, annexes) are added here later **without
      touching callers** — write the mapping so that is true.

      Templates are pre-filled from the deal (brief §4 step 4). Staff may add
      a contract the mapping did not predict; staff must **not** be able to
      silently skip one it requires — surface the gap on the dossier.

- [x] **P6 · Signatures — two mechanisms — and reminders — BUILT 2026-08-29.**
      `src/lib/signature.ts` (pure rules, 19 tests) · `src/lib/signature-fns.ts`
      (send · sign · record manual · remind) · `src/server/esign.ts` (the
      EXTERNAL-path seam, `manual` provider) · `/api/contract-file` (the
      countersigned PDF) · the fiche's Action column and the contract's own
      history.
      **The mechanism follows the party's ROLE, not `contract_party.user_id`**
      — that column is null at draft time (we do not know WHICH member of the
      buyer's workspace will sign) and is filled at signature time with whoever
      did, so deciding from it would have made every party external.
      **Status is never set by hand**: after any party row changes it is
      recomputed with `statusFromSignatures()`, so the stored status and the
      N/M indicator cannot drift — same rows, same function.
      Two guards worth keeping: the buyer's line needs the same working seat
      that ACCEPTING the offer required (demanding more to sign the paperwork
      than to commit the money would be incoherent; a viewer still cannot), and
      **staff may not upload a PDF "for the buyer"** — that would substitute
      the weaker signature for the stronger one the buyer can give in-app.
      The countersigned PDF is OPTIONAL: the fact is often known before the
      scan, and blocking on the file keeps it in someone's inbox.
      Sending also moves the dossier `open → contracting`, guarded, and is
      ignored once the deal has moved on.
      *Verified live end to end:* signing a draft refused (`not_sent`); sent
      (0 notified / 2 recorded-only — no addresses on file, reported honestly);
      staff recorded the supplier offline (`Jean Tremblay`, manual_upload) →
      1/2 `partially_signed` and the deal → `contracting`; recording twice
      refused (`already_recorded`); staff recording FOR THE BUYER refused
      (`not_your_party`); the buyer then signed in-app → **2/2 `signed`**, with
      user agent + workspace in `evidence`, four trail rows naming actor and
      method, and both `contract_to_sign` and `contract_signed` notifications
      emitted.

- [ ] **P7 · Commandes — milestones.** → **re-scoped as V27** (Phase V,
      2026-11-14): same table, and the supplier can now update it.
      *Parcours step 14. Depends on: P3 (P6 for the unlock).*

      New table `order_milestone` (deal_id, kind, status, planned_at,
      completed_at, note, updated_by + name snapshot) — **designed here, not
      in P1**, so it matches the screen. Kinds per the brief: dépôt,
      production, inspection, transport, douanes, livraison.
      Staff update; the buyer reads. Replaces the showcase constants in
      `src/data/osi.ts` (`etapesTransaction` finally dies).
      **Open question for the owner** (still unanswered): who updates
      milestones — is every production update an email to OSI then a manual
      entry? That is the real cost of "no supplier access".

- [ ] **P8 · Documents — 🟡 slice 1 BUILT 2026-09-12 (deploy #35, migration
      0041; retention 0042 in #36).** What exists: the `document` table over
      `file` (kind `offer | other`, hangs from a quote and/or request, both
      SET NULL), `/api/quote-document` (staff, PDF/PNG/JPEG, 5 × 10 MB), the
      `/documents` list, and the 36-month orphan sweep. See "P8 · Documents —
      what slice 1 does" above for the decisions.
      **Still to build:** documents attached to a deal and/or contract, the
      fuller kind vocabulary (facture · certificat · douane · inspection ·
      packing list · B/L · contrat signé · annexe — each lands with the phase
      that produces it), versions, and E7's "server-rendered PDF stored as a
      documents row". ~~BLOCKED until the uploads volume is backed up~~ — the
      volume has been in `backup.sh` since 2026-08-29.

- [ ] **P9 · Paiements.** → **re-scoped as V32** (Phase V) and gated on the
      legal opinion. *Depends on: P7.* Ledger view — dépôts, soldes,
      factures, frais OSI, état. **Track-only, staff-entered, no PSP** (README
      rule unchanged). Money stays `amount_cents` + `currency`, never
      converted.

- [ ] **P10 · Messages.** → **folded into V25**, the Transaction Room; the
      "never get an account" line below is superseded by Phase V slice 2.
      *Depends on: P3.* Threads per deal, buyer ↔ staff
      in-app. External parties are reached by email through the platform and
      **never get an account**.

- [ ] **P11 · Rapports.** → supplier performance is **V31**; the rest stays
      here. *Depends on: P7, P9.* Dépenses, économies,
      performance fournisseur. **The « économies » tile cannot be computed
      honestly today** — nothing in the model holds a baseline price to
      compare against. Either capture a target/market price on the request
      first, or drop the tile. Supplier performance now HAS a real input:
      `deal.satisfaction` plus quote response times.

**Gaps and gates that must be settled inside Phase P:**

- ✅ **The `osi-uploads` volume is backed up** (2026-08-29) — a second
      artifact per run, `osi-files-<stamp>.tar.gz`. Fixed as part of P6, since
      the countersigned PDF is exactly the record the warning was about.
- ✅ **Document retention answered** (owner): **36 months** after a document
      loses its request and quote. `storage.deleteFile` is finally called on
      user files — see "Document retention". Brief §7 satisfied for request
      deletion, and **account deletion is answered too**: a workspace carrying
      a contract or a deal is archived, never erased, and kept six years.
- ✅ **G1 — e-sign vendor: NOT BOUGHT** (owner 2026-08-29). Buyer and OSI sign
      in-platform; external parties are manual upload. No recurring bill.
      **The intended successor is not a vendor either** (owner, same day): a
      **private signing link** — [ADR-001](README.md#adr-001-part-ii)
      Part II §3 — emailed to a party with
      no account, added behind `src/server/esign.ts` as a `link` provider when
      the external path deserves more than email. **Optional and additive:**
      manual upload keeps working, because some counterparties will always
      return a signed PDF by post and a link that replaced upload would strand
      them.
- ✅ **G2 — supplier/sub-contractor portal access.** **Decided 2026-10-21:
      suppliers and partners get accounts — Phase V slices 2 and 4.** Was
      owner-deferred 2026-08-29;
      brief §6's last two rows are out of scope. `contract_party` is where it
      attaches later.
- ❓ **Plan dimension.** Do deals/contracts belong to a plan tier, or are they
      open to any workspace with a deal? (E12.)
- ✅ **Who signs for OSI** — a `contracts.sign` permission key, owner-assigned
      per role from Rôles & accès (owner 2026-08-29). Defaults to owner-only.
- ⚠️ **Pick-up item ⓪ (search relevance) is not part of Phase P but gates its
      value** — quotes solicited from an irrelevant Top-N are the wrong quotes.
      Land it before or alongside P2.

### Phase R — custom staff roles — ✅ BUILT 2026-08-29 (migration 0039)

**Owner:** *"owner will assign access to each role like manager… plus roles can
be added/created and assign access accordingly."*

Roles are data now: `platform_role` holds the ones the owner creates, beside
the built-in `manager` and `accountant`. Rôles & accès renders a column per
role, with create and delete; `/interne/utilisateurs` offers every role in both
assignment dropdowns.

**The part that was NOT the table.** Storage was already open — `role` and
`user.platform_role` are TEXT — so the real work was the two places that
narrowed to a closed set:

- `grantedFeatures` / `roleHasPermission` short-circuited on
  `role !== "manager" && role !== "accountant"`, which would have given every
  custom role NOTHING while the matrix cheerfully showed its switches. Now
  anything that is not `owner` or `user` resolves from the table.
- **`canSeeAllRequests` was a hardcoded role list** (`owner || manager`) behind
  22 call sites. A custom role could never pass it, so it would have been
  granted internal features and then shown empty lists — built and useless.
  It is now the permission key **`requests.all`**, defaulting to owner+manager
  so nothing changed for the built-ins. The helper takes the RESOLVED
  permission set (the session already ships `platformFeatures`); on the server,
  call `effectiveHasPermission(session, "requests.all")`.

**Rules that survived unchanged:** the platform OWNER is never a row and always
has everything, so the matrix cannot lock out its own editor; **role granting
is owner-only forever** — a role that could grant roles could promote itself,
which is why creating one checks `effectivePlatformRole === "owner"` directly
and never a permission key. A new role starts with **nothing** granted
(`defaultGrant` only matches built-ins), and deleting one is REFUSED while
anyone holds it — silently demoting those accounts would strip access from a
screen that is about roles, not users.

*Verified live end to end:* created "Opérations" → slug `operations`, zero
grants; "Manager" refused as reserved and a duplicate as existing; granted
`facilitation` + `requests.all`; assigned it to manager@osi.dev, who then saw
**only Facilitation** in the INTERNE nav and could read cross-tenant requests
and the supplier directory; deleting it while held was refused (1 holder);
after reassignment it deleted, and deleting a built-in was refused.

### Phase V — the V6 parcours, task by task (E13 · written 2026-11-14)

**The target is the validated diagram** — 20 steps in five lanes, plus the
money circuit ([the artifact](https://claude.ai/artifact/Bn6QLTgjbCf61ks2ghQm5N);
printable copy `OSI-Parcours-V6.pdf` at the repo root). *Why* each thing is the
way it is lives in [README §2c](README.md) and in "E13 · What the V6 document
opens" above. This section is only the work: 34 tasks, in an order that ships.

**How it is cut.** Seven slices. Each one ends on something a person can use,
and none needs the next one to be worth deploying.

| Slice | Tasks | Parcours steps | What exists when it ships | Gate |
|---|---|---|---|---|
| **0 · Foundations** | V01–V03 | — | a home for platform settings, supplier contacts, accounts that belong to no workspace | none |
| **1 · The decision flow, staff-mediated** | V04–V14 | 05–12 | the whole validated flow from shortlist to dossier, with staff typing what suppliers send | V01, V02 |
| **2 · Supplier portal** | V15–V17 | 07 | suppliers register from the link and answer the RFQ themselves | V03, slice 1 |
| **3 · Spec and validation** | V18–V20 | 02–04 | the AI clarifies, a cahier des charges exists, the buyer validates it | none — independent |
| **4 · Partner Hub** | V21–V24 | 08–09 | partners enrich offers; KPI #2 ranks on landed cost | V03, V09 |
| **5 · Execution** | V25–V31 | 13–14, 16–20 | Transaction Room through closure | slice 1 |
| **6 · Settlement** | V32–V34 | 15 | one settlement partner per dossier, the 3 % fee | **legal — Zack** |

**Why slice 1 comes before the portal.** The staff-mediated route is
permanent (owner, 2026-10-25: a supplier may refuse the platform), so building
it first is not a detour — it is half of every supplier-facing feature anyway,
and it is the half that carries no partitioning risk. It delivers the entire
validated flow to the buyer while the riskiest piece of E13 (an account that
must never see a competitor's price) gets its own slice and its own tests.

#### What the code says today — re-checked 2026-11-14, `main` at `14fe201`

Read from the source, not from earlier notes. These are the facts the tasks
below are built on:

- ~~**A supplier has no contact address.**~~ **Fixed by V02 (2026-11-14):**
  `supplier_contact`, kept by staff and fed by research. The table is empty
  until staff add addresses or a real research run reports one — every
  supplier already in the pool still has none.
- ~~**Nothing platform-wide can be configured.**~~ **Fixed by V01
  (2026-11-14):** `platform_setting` and `/interne/parametres`. 43 tables with V02 and V06.
  The four keys it ships are stored and read by nothing yet.
- **The buyer picks who is asked** — still, on the report flow, which is
  every request while `flow.pack_enabled` is off. `requestQuotesFn` is guarded
  by `requireWorkspaceRole(…, "buyer")` and gated by `plan.quotes_enabled`.
  On the pack flow OSI picks (V05) and the fn refuses.
- **`no_response` is a decline reason, not a status**, and nothing writes it
  automatically: `declineQuoteFn` takes it from a staff member, and the only
  reason the code sets by itself is `lost`, when a sibling offer is accepted.
- **Every signup creates a workspace** unless a pending invitation exists for
  that email (`databaseHooks.user.create.after` in `src/server/auth.ts`).
- **`score_breakdown` is computed and stored on `match` and rendered by no
  route or component.**
- **The per-request AI chat exists and is off**: `src/server/ai/chat.ts`
  returns criteria operations, behind `AI_CHAT=true` (default false).
  *(2026-11-18: replaced by the clarification of V18 — same flag, still off;
  the operations are now proposals the buyer accepts, never applied as
  returned.)*
- **`document` hangs from a quote and/or a request only**, with kinds
  `offer | other`.
- **`transitionDeal` has one caller** (`signature-fns.ts`, `open →
  contracting`). `/transactions` still renders the showcase constant
  `etapesTransaction`; `/interne/finance` is an empty section.
- **Contract party roles already include** `supplier`, `carrier`,
  `customs_broker`, `inspector`; `IN_PLATFORM_ROLES` is `["buyer", "osi"]`.

#### Decisions these tasks assume — the owner's to confirm or change

None of these blocks starting. Each task is written against the default named
here, and each default is the cheapest one to reverse. **Answered so far: D1, D2,
D3, D4** (2026-11-14). Seven remain — D11 was added by V05.

**D1 and D2 read together.** D1 hides suppliers from the buyer until the
pack; D2 keeps the Top-N report for plans without quotes. They do not
conflict — D1 is the rule *inside* the V6 flow, and D2 says which plans
enter it. A buyer on a plan without quotes still reads suppliers in the
report, exactly as today, because that report is all they get.

| # | Question | Default the tasks take | Bites at |
|---|---|---|---|
| ~~**D1**~~ | ~~Between steps 04 and 10 the buyer's lane is empty in the diagram. Does today's Top-N report (which the buyer sees at `report_ready`) disappear?~~ | ✅ **Decided 2026-11-14: yes.** The buyer sees progress and counts, not suppliers, until the pack is released. | V04, V05 |
| ~~**D2**~~ | ~~`plan.quotes_enabled` gates soumissions today. Is the V6 flow for every plan?~~ | ✅ **Decided 2026-11-14: no — the plan decides.** Plans without quotes stop at the existing report, as today; plans with quotes get the V6 flow. | V04, V05 |
| ~~**D3**~~ | ~~Who presses send on the RFQs — staff, or the platform as soon as KPI #1 finishes?~~ | ✅ **Decided 2026-11-14: staff.** They confirm the shortlist and send the whole batch in one act. | V05, V06 |
| ~~**D4**~~ | ~~The window is per request or per supplier (README §2c).~~ | ✅ **Decided 2026-11-14: per round.** One clock, started when the batch leaves; every supplier in the round shares its deadline. | V06, V07 |
| **D5** | On relaunch, do offers already held survive, and whose clock restarts? | They survive; a new round has its own clock, for the suppliers newly asked only. **Built as this default in V11 (2026-11-14)** — and one thing follows from it that is worth confirming: the offer TARGET counts what the request holds across rounds, so two offers kept plus three new ones close the new window. Still the owner's to confirm. | V11 |
| **D6** | What does a supplier see of the buyer before a dossier opens? | The specification, never the buyer's name or workspace. Identity is disclosed when the deal opens. **Built in V25 (2026-11-19) as an explicit step: `discloseBuyer` sets `deal.buyer_disclosed_at`, called by the code that opens a deal; a dossier opened before V25 is disclosed by a staff member's button.** | V16, V25 |
| **D7** | Offers arrive in different currencies and money is never converted (ADR-002). What does KPI #2 compare? | Landed cost is compared only within one currency; across currencies the pack says so instead of ranking on a rate nobody stored. A rate entered by staff or supplied by the settlement partner is stored on the pack when one exists. **Built as this default in V09 (2026-11-14), read strictly: with mixed currencies price is compared for no offer at all, and the ranking rests on the other factors.** **V24 (2026-11-19) built the second half: a staff member stores a rate on the pack (source, date); it is used for its pair in its direction only, never inverted or chained. With rates covering the gap, offers in several currencies are compared in the currency of most of them.** Still the owner's to confirm. | V09, V24 |
| **D8** | Who sets the KPIProfile weights? | The platform proposes them from the criteria; the buyer adjusts and validates them with the cahier des charges. **Built in V19 (2026-11-18) as far as "the platform proposes": the default profile is the scorers' former constants, written per criterion — it moves no ranking. The buyer adjusting and validating is V20.** | V19, V20 |
| **D9** | `quote.sent_at` is nullable. What does the window do with an RFQ nobody marked sent? | Such a quote is not in a round and has no clock; the batch send (V06) is the only thing that opens one. | V06 |
| **D10** | Who assigns a partner to a case, and which partner kinds exist at launch? | Staff assign, per offer. Kinds: settlement, transport, inspection, customs, insurance. | V21, V22 |
| **D11** | The shortlist is the Top-N the search ranks — 5 by default — and the window closes on 5 offers. Asking five suppliers will rarely bring five answers. Should the pack flow rank more than it needs? | Unchanged: the shortlist is what `SUPPLIERS_RETURNED` ranks. Staff relaunch (V11) when a round comes back short. Ranking more costs a supplier row and a verification run per extra candidate. | V05, V07 |
| **D12** | A round where nobody is left to answer — every supplier asked has either sent an offer or declined — but the offer target is not reached. Three asked, three answered, target five: the round stays open until its deadline, waiting for no one. Should it close by itself? | **Not closed automatically** (V07 as built): README §2c names three conditions and this would be a fourth. The dossier shows « 0 fournisseur(s) sans réponse à ce jour », and staff close early with a reason. | V07 |
| **D13** | A round closed early (staff, or the target reached) tells the suppliers who had not answered **nothing**: their RFQ still shows the original deadline. One who answers after the close but before that deadline is refused (V08: not in time for the round). Should they be told the RFQ is closed? | **Not told** (V07/V08 as built) — README §2c: a silent supplier is *"excluded, not chased"*. A closing notice is not chasing, and `buildRfqWithdrawnMail` shows the shape; it is one more email per silent supplier per early close. | **Settled for the email side in V17 (2026-11-18):** a round that closes before its deadline now tells the suppliers who had not answered that it is closed and nothing is expected any longer — never why. What a late answer sent anyway is worth is still open. | V07, V08 |
| **D14** | In `automatic` mode, a pack that came to a person (its round closed with no offer) and was **relaunched**: when the new round closes with offers, does it leave by itself? | **No — a pack that has reached a person stays a person's** (V14 as built). Automatic release happens only at the close that creates the pack. The other answer is simpler to state ("automatic means automatic") but lets a relaunched pack leave alone after the setting has gone back to `manual`, because a pack keeps the mode it was created with. | V14 |
| **D15** | An automatically released pack passes through `pack_review` for an instant, so the request's timeline and activity feed — which the buyer reads — still show « Offres reçues — en revue chez OSI » a few seconds before « Decision Pack disponible ». The email and the pack page were made truthful in V14; the timeline was not. | **Left as is while the mode is off.** To settle before anyone selects `automatic`: either a different label for that step when the pack's release has no person, or no `pack_review` step at all on an automatic release. | V14 |
| **D16** | The clarification (V18) is the **first AI call that reads the plan's `model_tier`** — research and extraction take their model from `ANTHROPIC_MODEL`, whatever the plan says (verified in the code 2026-11-18: nothing else reads `plan.model_tier`). On prod the plans are `free` / `internal` / `org_trial` = `balanced`, `pro` / `business` / `enterprise` = `best` (read from prod's `plan` table 2026-11-18), while `ANTHROPIC_MODEL` is `cheap`. So switching `AI_CHAT` on in prod would run clarifications on Sonnet and Opus, at a cost per turn **nobody has measured** — dev measured `cheap` only, about $0.003 a turn. | **Built as the task says: the plan's tier.** To settle before `AI_CHAT` goes on in prod: measure a turn on `balanced` and `best`, or set the plans' tiers to what the owner wants to pay, or decide that the clarification follows `ANTHROPIC_MODEL` like everything else. Separately: is it intended that research ignores the plan's tier? The plans page shows a per-request cost by tier that research does not follow. **Half settled 2026-11-18 (owner: "fix search model"): the search now follows the plan's tier too, so the two agree and the plans page's cost per tier is true. Still open: nobody has measured a clarification turn on `balanced` or `best`, and prod's plans are on those tiers.** **`AI_CHAT` went on in prod on 2026-11-19 (deploy #50, owner's instruction) with this still unmeasured. Put to the owner the same day with D16 named: « Keep it on ».** The decision is made; the number is not — a turn on `balanced` and on `best` is still to be measured. | switching `AI_CHAT` on — **done 2026-11-19; the measurement is still owed** |
| **D17** | Two limits V18 had to invent. **(a) Six clarifications per request** (`CLARIFY_MAX_TURNS`): the quota counts requests, not calls, so nothing else bounds them. **(b) Drafts only**: once the search is launched the assistant no longer answers — a paid exchange that changes criteria after the search was built from them changes nothing the buyer receives. Proposals left open can still be accepted while the criteria are editable, like a manual edit. | **Built as stated.** Both are one constant / one condition to change. A held draft also has **no expiry**: it waits until its buyer launches or cancels it, counted in the quota since creation (V20's gotcha relies on that). *(V20, 2026-11-18: "drafts only" became "before the launch" — a held draft or a request awaiting validation, since the assistant was folded into the validation screen.)* | V18, V20 |
| **D18** | **Which weights may a buyer change, and within what bounds?** D8 says the buyer "adjusts and validates" the KPI profile. V20 built the validation and shows the weights; it did not build editing them by number, because the rule is a ranking rule and nobody has stated it: may a buyer set a criterion to count ten times? move points from price to lead time? make verification worth nothing? | **Shown and validated, not editable.** The one adjustment is marking a criterion mandatory (it counts double). `kpi_profile.source = buyer` is written by nothing. | whenever buyers ask to weigh things themselves |

#### Review of V01–V09 — 2026-11-14, after deploy #45

Every file Phase V added or changed was re-read once the nine tasks were on
prod. What was found, what was done, and what was checked. **Live since
deploy #46** (2026-11-14).

| # | Found | Fix |
|---|---|---|
| R1 | **A request's status was written blindly.** `transitionRequest` validated the edge and then updated the row whatever it now held, so a status read a moment earlier could overwrite one written since: a buyer's cancel undone by the pipeline finishing its stage (as old as the pipeline), by staff sending an RFQ batch for a request withdrawn a second before (V06), or by the fork (V05). | The update is **conditional** on the row still being in `from`; otherwise `StaleTransitionError`. A worker job that throws is retried and finds the request where it is. `sendRfqBatch` now opens the round, ties the quotes and moves the request in **one transaction**, and answers `wrong_state` when the request has moved; `cancelRequestFn` answers `ok: false`. A round is opened from `shortlisted` only. |
| R2 | **`closeRound` chose its reason before locking the request.** A cancel landing between the read and the lock closed the round as `deadline`: suppliers recorded as silent, never told, staff notified of a review that would not happen. | The request is locked first and the reason decided from the status read under the lock. This also makes real the guard V07 listed as "not exercised": any close on a request that is over is a withdrawal. |
| R3 | **The research re-run was offered and accepted on a pack-flow request.** The state machine's comment said each fn "checks it is on the right flow"; `rerunResearchFn` did not. On a released pack, `report_ready → searching` would have sent the request back to the start. | Refused on the pack flow, and no longer offered there. |
| R4 | **Two leaks of "the buyer sees no supplier" (D1).** The per-supplier count on the buyer's supplier list included pack-flow requests — a supplier already known from an earlier report showed one more dossier, which says it is on the shortlist. And `/api/files/:id` served a supplier's quotation to the owning workspace if it held the file's id. | The count leaves pack-flow requests out. The download route answers 404 to the owning workspace for a document attached to a quote of a pack-flow request (the buyer's own attachments are untouched). |
| R5 | **A researched contact on a marketplace's domain passed the "own domain" test.** For a supplier whose website is a storefront (`acme.en.alibaba.com`), `service@alibaba.com` was accepted: the site's host sits under the mail domain. | `SHARED_HOSTS` — marketplaces, directories, site builders — are never "the supplier's own domain". A list, so incomplete; staff still see the address before any RFQ leaves. |
| R6 | **Three things staff could do on the pack flow that contradict the round's rules:** decline a quote as `no_response` by hand, before any deadline; record an offer before the RFQ had left (no round → skipped by the batch, counted by no window, ranked by nothing); and correct an answer time to after the round closed, undoing the late-answer rule. `declineQuoteFn` also accepted `lost`, which only an acceptance should write. | `declineQuoteFn` takes `supplier_declined` or `no_response` only, and refuses `no_response` on the pack flow; the form offers the same. `recordQuoteFn` refuses `rfq_not_sent` and bounds a correction by the round's close; the button is not offered before the send. |
| R7 | **README statements that Phase V made false:** the window "does not exist", the buyer rule is "still how the code behaves until V05", a `shortlisted` request "has no way forward". | Corrected in place. |

*Verified live in dev on request #3049, then restored (baseline re-checked):*
a transition from a status the request no longer had was refused with
nothing written, and the valid one went through; the batch send still opens
the round and moves the request (three RFQs logged); an early close asked on
a request cancelled underneath it closed as `withdrawn` and the three
suppliers were told; with the last research run marked failed, the re-run is
not offered on the pack flow (in review, and released) and is on the report
flow; as a buyer of the owning workspace, the quotation file answers 404 and
is not listed on the pack flow, and is listed on the report flow; with a
second request in the workspace, a supplier common to both shows 1 dossier
while the other request is on the pack flow and 2 when it is not; on
`/soumissions` an unsent pack-flow quote has no "record" button, the decline
list holds only « Le fournisseur a refusé », and an answer time moved past the
round's close is refused while one before it is saved.
**Not exercised:** the stale refusal inside `sendRfqBatch`'s transaction and
in `cancelRequestFn` (the helper they rely on was); the two server refusals
the form no longer lets a person reach (`no_response` and `rfq_not_sent` on
the pack flow); the pipeline end to end after R1 — it needs a real research
run, which costs money.
**Reviewed and left as they are:** the settings cache (30 s, per process —
snapshots cover what must not move); the contact-primary invariant; the
KPI #2 scorer; the labels (every key the new screens use exists in French
and English — checked by script; the English screens themselves were never
opened).
**Noticed outside this work, then fixed the same day (live since deploy
#46):** a
`file` row whose bytes are missing on disk dropped the connection instead of
answering 404 (`/api/files/:id`). `storage.getFileStream` was a bare
`createReadStream`, which learns on its first read that there is nothing to
read — after the headers have left. The adapter now opens the file before it
hands back a stream: `storage.openFileStream(key)` answers `null` when the
bytes are not there (no file, or a key that lands on a directory) and logs
the key (`storage: no bytes for key …`). `getFileStream` is gone, so nothing
can read around the check. The three readers:
`/api/files/:id` answers `404 {"error":"not found"}`; the worker's attachment
read (`attachments.ts`) skips the file as "missing from storage" — it already
survived a missing file, with the raw `ENOENT` as its reason; a file-fed
source run whose upload is gone (`landUpload`) fails with « fichier téléversé
introuvable … téléversez-le à nouveau » instead of a path on the volume.
`contract-file.ts`, `quote-document.ts`, `upload.ts` and `source-upload.ts`
only write.
*Verified live in dev, then removed (two `file` rows in the buyer's
workspace, one with no bytes, one with 300 000 random bytes):* on the code
before the fix, curl got an empty reply (exit 52, HTTP 000) for the first;
on a second web container running the fix against the same database and
uploads volume, the same request answers 404 with the JSON body (curl and
Python urllib) and the key is in the web log; the second file downloads
identical (`cmp`), with the same headers; 75 requests — whole, missing,
and cut off by the client — left no file handle open; `readAttachmentsText`
and `landUpload`, called in the container against both rows, skip and
refuse the missing one and read the other.
**Not done:** nothing goes looking for `file` rows without bytes — the log
line appears when someone asks for one. And the download's `content-length`
is still the row's `size`, not what is on disk.

#### How to read the Phase V tasks

Same contract as Phase P: each task is written to be executed **cold**. Read
first the Phase P header, its "How to read these tasks" (the house rules there
apply to every task here and are not repeated), "Contracts a next session must
NOT re-derive differently", README §2c, and the slice table above.

**Four rules specific to this phase.**

1. **An external account has no workspace.** A supplier or a partner user is
   scoped by the rows they are a party to. `requireWorkspaceRole` and
   `effectiveHasPermission` are the wrong tools for them — use the guard V03
   creates, and nothing else.
2. **Default deny.** A session that is not a workspace member reaches nothing
   outside its own shell. A new buyer or staff route must not become reachable
   by an external account because nobody thought to exclude it.
3. **Both routes, everywhere.** Any feature a supplier or partner can use from
   their portal must also be operable by staff on their behalf, and the row
   must say which route produced it.
4. **A side effect that cannot be taken back is stored, not derived** — an
   email sent, a pack released, a window closed. Everything else follows the
   existing derived-at-read rule.

Sizes are indicative, in working sessions of the kind this backlog has been
built in: **S** one, **M** two to three, **L** four or more.

---

#### Slice 0 — Foundations

- [x] **V01 · Platform settings — BUILT 2026-11-14** (migration **0046**,
      live since deploy #45). `platform_setting` (key PK, jsonb value, tombstone
      author); the registry `src/lib/platform-settings.ts`;
      `src/server/platform-settings.ts` (30 s in-process cache, busted on
      write); `getPlatformSettingsFn` / `updatePlatformSettingFn`;
      `/interne/parametres`; the `settings` permission, owner by default; 13
      unit tests.
      **Two things added beyond the task as written**, both to keep the page
      honest:
      • **`inert`** — every key carries a flag that is true while nothing
        reads it, and the page shows « Pas encore appliqué ». All four are
        inert today. **The task that makes a key real flips its flag in the
        same commit**: `rfq.window_hours` in V06, `rfq.target_offers` in V07,
        `pack.release_mode` in V10, `fee.rate_bps` in V32. *(Corrected
        2026-11-14, when V07 was built: this line said `pack.release_mode` in
        V07. Closing a round always hands the request to a person, so V07
        reads nothing from it — its first reader is the pack that stores the
        mode, V10.)*
      • **`unavailable`** — `automatic` is in the type and refused on write
        until V14, so the mode cannot be selected before its reader exists.
        A stored value is still read back if an option is later withdrawn.
      *Verified live in dev:* the owner set the window 72 → 48 → 72 and each
      change wrote `platform_setting.updated` with `{from, to}`, labelled in
      the journal; saving the value already in force writes no audit row;
      9999 was refused by the server with a message and stored nothing; a
      manager in the internal workspace gets a 307 from `/interne/parametres`
      while `/interne/sources` answers 200; the entry sits in the INTERNE nav.
      **Not verifiable yet:** "the next round opened uses 48, rounds already
      open keep theirs" — there are no rounds until V06. Carry that line into
      V06's acceptance.
- [x] ~~**V01 · Platform settings: a store and an internal page.**~~ *Size M.
      Depends on: nothing. Blocks: V06, V07, V14, V32.*

      **What it does.** Gives OSI one place to set values that apply to every
      client — the home the owner asked for on 2026-10-22 and which does not
      exist. One value per key, no per-client and no per-category override.

      **Schema.** `platform_setting` — `key` (PK), `value` (jsonb),
      `updated_by` + `updated_by_name` (tombstone rule), `updated_at`. One row
      per key; a missing row means the default.

      **Files.** New `src/lib/platform-settings.ts` — the **registry**: every
      key with its zod schema, default and i18n label, pure and client-safe.
      New `src/server/platform-settings.ts` — `getSetting(key)` (reads the
      row, falls back to the default; short in-process cache invalidated on
      write) and `setSetting`. New `src/lib/platform-settings-fns.ts`. New
      route `src/routes/interne/parametres.tsx`. Touch `src/lib/roles.ts` (a
      `settings` feature, **owner only**, like `plans`) and `AppSidebar.tsx`.

      **Keys it ships with.** `rfq.window_hours` = 72 · `rfq.target_offers` =
      5 · `pack.release_mode` = `manual` (`manual | automatic`) ·
      `fee.rate_bps` = 300. The last one is **stored and shown, and applied
      by nothing** until slice 6 clears its legal gate. *(2026-12-28:
      replaced by the commission grid, `fee.method` and `fee.base`, which
      every dossier's statement reads — migration 0074.)*

      **Acceptance.** The owner changes the window to 48 h → the next round
      opened uses 48, rounds already open keep the value they opened with. A
      manager cannot open the page. Each change writes an `audit_log` row with
      the old and new value. An unknown key is refused by the registry, not
      stored. The i18n registry test covers the labels in FR and EN.

      **Gotcha.** `rfq.target_offers` is **not** `plan.suppliers_returned` and
      not the `SUPPLIERS_RETURNED` env var. Those say how many suppliers the
      search ranks; this says how many *offers* close a window. They both
      default to 5, which is exactly why they will be confused. Do not move
      the `sourcing-config.ts` env knobs here in the same task — they are read
      at module load by the worker, and that is its own change.

- [x] **V02 · Supplier contacts — BUILT 2026-11-14** (migration **0047**,
      live since deploy #45). `supplier_contact` + `source_record.contact_email`;
      the rules in `src/lib/supplier-contact.ts`; reads and writes in
      `src/server/supplier-contacts.ts`; `getSupplierContactsFn` ·
      `addSupplierContactFn` · `setPrimarySupplierContactFn` ·
      `removeSupplierContactFn` (staff, `deals`, each journalled);
      `SupplierContactsDialog` on the staff directory; 12 unit tests.
      **The invariant to keep:** a supplier with any contact has exactly one
      PRIMARY. "At most one" is a partial unique index; "at least one" is
      `ensurePrimary`, run after every add and every remove. The first
      contact becomes primary; removing the primary promotes the oldest one
      left. **V06 sends to the primary** — read it with `primaryContactsFor`.
      **The research path.** The research prompt now asks for a contact
      address *when a page it read states one* — and not to search for one.
      The address is gated once, when the record is stored
      (`acceptResearchedEmail`): well-formed, not a no-reply mailbox, and
      **on the domain of the website the same candidate reports**. A guessed
      address looks exactly like "sales@" plus the company's name, so an
      address on any other domain — a directory's, a free-mail account — is
      dropped. It rides on the record and becomes a contact at promotion,
      because a supplier row does not exist before a record ranks Top-N. It
      never overwrites an address on file and never takes the primary slot
      from one a person chose.
      **Differences from the task as written:**
      • No `bounced_at` and no `self` source. Nothing can write either yet
        (no bounce handling; no portal), and a column nobody writes reads as
        a capability. `self` arrives with V16.
      • No edit: correcting a contact is removing it and adding it again —
        two journal lines that say exactly what happened.
      • Added: on `/soumissions`, staff see « Écrire à <adresse> » on every
        quote still to send or to chase, or a warning when there is no
        contact. It makes V02 useful before V06 exists.
      *Verified live in dev:* added a contact (stored lower-cased, became
      primary on its own); the same address in another case refused as a
      duplicate; a second contact added, made primary, then removed — the
      first took the primary slot back; four journal lines, labelled; the
      address shows on Hartford's pending quote in `/soumissions`. The sync
      was run against the dev database: a researched address becomes the
      primary of a supplier with no contact, a second run adds nothing, and
      it stays secondary where staff had chosen a primary. The upsert keeps
      a stored address when a later pass reports none (checked in a
      rolled-back transaction). Production build verified, no chunk cycle.
      **NOT verified — needs a real research run, which costs money:** that
      the model reports an address and that extraction fills `contactEmail`.
      Everything downstream of that field is tested; the field itself has
      never been produced by the model. Check it on the next real request.
      **Carried forward:** "a supplier with no contact is flagged in the
      shortlist and cannot be included in a send" belongs to V05 and V06 —
      there is no shortlist and no batch yet. A contact is never returned by
      a buyer-facing fn: `contactCount` is null and `contacts` is `{}` on
      every workspace list.
- [x] ~~**V02 · Supplier contacts.**~~ *Size M. Depends on: nothing. Blocks: V06.*

      **What it does.** Records who to write to at a supplier. Today there is
      nowhere to put an address, so every RFQ leaves from a staff mailbox
      using an address found by hand.

      **Schema.** `supplier_contact` — `supplier_id` (cascade), `email`
      (lower-cased), `name`, `role`, `phone`, `locale` (`fr | en`, default
      `en`), `source` (`research | staff | self`), `is_primary`, `bounced_at`,
      `created_by`, timestamps. Unique on (`supplier_id`, `email`).

      **Files.** `src/database/schema.ts`; `src/lib/supplier-fns.ts`
      (`getSupplierContactsFn`, `upsertSupplierContactFn`,
      `removeSupplierContactFn` — staff, `deals`); the supplier detail on
      `/fournisseurs`; `src/server/ai/research.ts` — the research pass already
      reads the supplier's site, so have it return a contact address **when
      the page states one**, with `source: "research"`.

      **Acceptance.** Staff add an address to a supplier and it is offered as
      the recipient when the RFQ batch is prepared. A supplier with no contact
      is flagged in the shortlist and cannot be included in a send. A research
      pass that finds no address stores nothing rather than a guess.

      **Gotcha.** No paid enrichment, ever (standing constraint). An address
      comes from the supplier's own published page, from staff, or from the
      supplier — nowhere else. And a contact is a person: it is deleted with
      the supplier and it is never shown to a buyer.

- [x] **V03 · External accounts: a principal with no workspace — BUILT
      2026-11-18** (migration **0058**, live since deploy #49). Skipped on 2026-11-14,
      built when the owner asked for the supplier portal — and stated the
      rule it rests on: *"supplier cannot act as workspace like a customer,
      the account type is supplier"*. `src/lib/account-types.ts` (pure:
      `isExternalAccount`, `externalKind`, `externalMayOpen`);
      `src/server/auth.ts` (the guarded `auth.api.getSession`,
      `getAnySession`, `ExternalAccountError`, `createExternalAccount`, three
      hooks); `src/server/party-guard.ts` (`requireSupplierSession`,
      `requirePartnerSession`); `src/lib/external-access.ts` + its test (the
      register); `session-fns.ts` (`SessionData.external`); `auth-guard.ts`
      (`authRedirect`); `PortalShell.tsx`, `routes/portail/index.tsx` (an
      empty home — "no screen of its own" held for everything but the place
      an external session is sent to). Table `supplier_user`. 769 tests.

      **The gotcha, and what was done about it.** "Every guard asks which
      workspace is this session in; an external session answers none, and a
      guard that treats none as skip the filter leaks everything. Grep for
      `activeOrganizationId` and read each use." Reading 67 call sites would
      have covered today's functions and none of tomorrow's. Instead the
      session is withheld at the one place all 67 obtain it:
      `auth.api.getSession` throws for an external account. Nothing was
      edited in any existing function, and the next one written is covered.

      **Three holes found on the way, all closed:**
      - `accountType` is a signup input field, which made it writable through
        `/update-user`: a supplier could have renamed themselves
        `individual`. Refused now (`ACCOUNT_TYPE_IMMUTABLE`), for everyone.
      - better-auth's own organisation endpoints do not go through our
        functions: an external account could have created a workspace or
        accepted an invitation. Refused (`EXTERNAL_ACCOUNT`).
      - An account type nobody recognises is treated as external, not as a
        customer.

      **Acceptance, as tests.** `external-access.test.ts` enumerates every
      exported server function from the source (109) and fails unless each
      reaches the guarded getter, or is listed as public (2:
      `getAuthConfigFn`, `getIntakeOptionsFn`) or as external (1:
      `getSessionFn`); unless only the three listed modules import the
      unguarded getter; and unless every API route reads its session through
      the guarded one. `account-types.test.ts` covers the types, the paths
      and the root guard for the three populations.

      *Verified live in dev over real HTTP, then removed (users 6, orgs 6,
      members 9, audit 33):* two supplier accounts A and B created through
      `createExternalAccount`, each linked to one supplier of request #3049.
      - **No workspace, no plan, nothing throws.** Organisations, memberships
        and subscriptions unchanged by the two creations; A signs in, the
        session's `activeOrganizationId` is null.
      - **Every page → the portal.** `/`, `/demandes/3049`,
        `/interne/parametres` all land on `/portail`, in its own shell.
      - **Every server function, called directly as A** (all 109, from the
        browser, with a catch-all payload): **77 refused** with the
        external-account error; **26 rejected the payload** before reaching
        the session check; **6 answered** — the three registered ones, the two
        assistant functions with « disabled » (the flag is off; with it on
        they read the session), and the public invitation lookup with `null`
        for an unknown id (it reads the session once the invitation is found).
        **None returned workspace data.**
      - **The side doors.** Creating a workspace, switching the active one,
        listing organisations: 403. Changing the account type: 400. The API
        routes `/api/files`, `/api/upload`: refused.
      - **The other direction.** The public signup with `accountType:
        supplier`: 400. A buyer changing their own type: 400. A buyer on
        `/portail`: sent home; their own functions answer as before.

      **Not exercised:** the 26 functions that rejected the test payload were
      not retried with a valid one (the source test is what covers them); a
      partner account; a social (Google) sign-in landing on an external
      account; an external account with 2FA; production. **Left as it is:**
      an API route answers an external session with a 500 (the thrown
      refusal), not a clean 403. A/B partition — A reading B's quote — has
      nothing to test yet: no function is opened to suppliers until V16, so A
      reads nothing at all; the test belongs with those functions.

      ~~**What it does.** Makes it possible for a `user` to be a supplier's or
      a partner's person rather than a workspace member. **Schema.**
      `user.account_type` gains `supplier` and `partner`; `supplier_user` —
      `user_id`, `supplier_id`, `created_via`, `created_at`; `partner_user`
      with V21. **Files.** `auth.ts` (no workspace for these types, null
      `activeOrganizationId`), new `party-guard.ts`, `auth-guard.ts`
      (`enforceAuth` routes an external session to its own shell),
      `plan.ts` (outside the plan ladder). **Acceptance.** With two suppliers
      A and B invited on the same request, A's session cannot read B's quote,
      B's name, the number asked, any rank, any `match` row, the buyer's
      organisation, an internal note, or a `platform_setting`; A receives a
      refusal — not an empty list — from every existing server fn not
      explicitly opened; the test enumerates the fns. A supplier account signs
      in with no workspace and no plan row and nothing throws. **Gotcha.** A
      guard that treats *none* as *skip the filter* leaks everything.~~

---

#### Slice 1 — The decision flow, staff-mediated (steps 05–12)

- [x] **V04 · Request states for the V6 flow — BUILT 2026-11-14** (no
      migration: `request.status` is text). `shortlisted`, `soliciting`,
      `pack_review`, `unfulfilled` in `REQUEST_STATUSES`; the machine, the
      two flows and their stages in `src/lib/request-status.ts`; 24 unit
      tests, including all 144 from→to pairs against a written table.
      **Nothing can enter the new states yet** — V05 adds the fork. Until
      then every request behaves exactly as before; this task only makes
      sure a pack-flow request is drawn and guarded correctly once one exists.
      Contracts a later task must not re-derive differently:
      • **A request's flow is DERIVED** (`requestFlow`): pack if it is in a
        pack-only state or ever entered `shortlisted`, report otherwise. It
        does not predict — a request still in `validating` is on the report
        flow, even on a plan that will fork it a moment later.
      • **The owner of a pack-flow request never reads its `match` rows**
        (`ownerSeesMatches`) — by flow, not by state: the shortlist is OSI's,
        and after release the buyer reads the pack, not the shortlist.
        Withheld in `getRequestDetailFn`, on the server.
      • **One list of in-flight states** (`IN_FLIGHT_STATUSES`), read by both
        the dossier's polling and the worker's stranded sweep, so the two
        cannot drift. The three resting states are not in it.
      • **`criteriaEditable` is an allow list** — draft through validating.
      • `completedAt` is stamped on `report_ready` and every terminal state,
        and cleared when a request reopens to `searching` or `soliciting`.
      • The buyer may cancel from any of the three resting states.
      **Differences from the task as written:** the `unfulfilled_reason` /
      `_at` / `_by` columns are NOT created — nothing writes them before
      V11, and a column nobody writes reads as a capability. The dossier
      shows a generic notice for `unfulfilled`; staff's reason joins it in
      V11. And "ends at `report_ready` on a plan without quotes" is simply
      today's behaviour, untouched.
      *Verified live in dev, as the workspace that owns request #3049* (moved
      through each state by hand, then restored): on the pack flow the page
      draws seven stages, names no supplier in any state, offers no report
      button, lets the buyer cancel while it rests and not once it ended, and
      shows the notice when refused; back on the report flow it draws four
      stages, the suppliers and the report button, as before. Staff reading
      the same dossier across workspaces still see the ranking.
      **Found while verifying — carried into V05 and V06, see there.**
- [x] ~~**V04 · Request states for the V6 flow.**~~ *Size M. Steps 06–10.
      Depends on: nothing. Blocks: V05–V13.*

      **What it does.** Gives the request machine the stretch the diagram adds
      between "candidates found" and "the buyer has something to decide on",
      including the two returns and the refusal.

      **Schema.** `REQUEST_STATUSES` gains `shortlisted` (KPI #1 done, waiting
      for staff to send), `soliciting` (a round is open), `pack_review` (the
      round closed, staff decide), and `unfulfilled` (terminal: staff refused
      to send a pack). `request.unfulfilled_reason`, `unfulfilled_at`,
      `unfulfilled_by` + name snapshot.

      **Transitions** (`src/lib/request-status.ts`): `validating →
      shortlisted → soliciting → pack_review → report_ready`; `pack_review →
      soliciting` (relaunch); `pack_review → unfulfilled` (refuse);
      `report_ready → soliciting` (an offer expired, the buyer asks again).
      The existing `report_ready → searching` and `→ closed` stay.

      **Files.** `request-status.ts` + its test, `PIPELINE_ORDER` and
      `progressPct`, `src/worker.ts`, `StatusPill.tsx`, `Timeline.tsx`,
      `demandes/$id.tsx`, both locale files.

      **Acceptance.** Every new edge is legal and every edge not listed is
      refused (unit tests, the `deal-status.test.ts` pattern). A request on a
      plan without quotes still ends at `report_ready` exactly as today (D2).
      The buyer's dossier shows which stage it is in and since when (D1).

      **Gotcha.** `isInFlight` and the stranded sweep must **not** include the
      three new resting states. `shortlisted` and `pack_review` wait on a
      person and `soliciting` waits on a clock; a sweep that re-adopts them
      after two minutes would re-run the pipeline over a live round.
      `report_ready` keeps its name and now means "the pack is released" —
      renaming it is a migration across every reader for no behaviour, so it
      is left out on purpose.

- [x] **V05 · The fork and the internal shortlist — BUILT 2026-11-14** (no
      migration). `forksToPack` + the worker's fork; the platform setting
      `flow.pack_enabled`; `src/server/request-flow.ts`; `src/server/shortlist.ts`
      + `getShortlistFn` / `confirmShortlistFn`; `ShortlistPanel` on the
      dossier; the staff notification `shortlist_ready`. 460 tests.
      **THE SWITCH IS OFF AND CANNOT BE TURNED ON FROM THE PRODUCT.**
      `flow.pack_enabled` defaults to `off`, and `on` is an *unavailable*
      option — the page greys it and the server fn refuses it — because a
      request reaching `shortlisted` has no way forward before V06–V12. The
      reader still honours a stored `on`, which is how the flow is exercised
      in dev: `insert into platform_setting (key, value) values
      ('flow.pack_enabled', '"on"')`, then restart the worker (30 s cache).
      **Remove `on` from `unavailable` in the commit that completes slice 1,
      and not before.** *(Done 2026-11-18, with V14 — see there.)*
      **The fork** (`src/worker.ts`, when `validating` finishes): plan with
      quotes AND switch on → `shortlisted`, staff holding `deals` are
      notified, the buyer is told nothing. Otherwise → `report_ready`,
      exactly as before.
      **The shortlist** is a panel on the dossier, for staff with `deals`:
      the ranking, **`score_breakdown` rendered for the first time** (what
      matched per criterion, and the points), who the RFQ would go to or a
      warning that nobody can be written to, and the contacts dialog. Staff
      tick who is asked and confirm. Confirming creates the `quote` rows,
      sends nothing and does not move the request. It is re-runnable:
      newcomers are added, and a supplier dropped is removed **only if its
      solicitation is still unsent** — one that went out is a fact.
      **D1's doors, all closed** through one helper
      (`packFlowRequestIds`): `getMyQuotesFn`, `getQuotesForRequestFn`,
      `getLinkedSuppliersFn` (match and quote traces; a deal or a contract
      still discloses), `getDocumentsFn`, and the `quote_received`
      notification. `requestQuotesFn` and `acceptQuoteFn` refuse a pack-flow
      request outright.
      **Differences from the task as written:**
      • **The buyer's selection is NOT removed.** With the switch off, every
        request is on the report flow and "the buyer picks" is still how a
        paying customer gets quotes — deleting it would remove the only path
        in production. It is refused on the pack flow instead. Delete it the
        day the switch is on for good.
      • **A panel on the dossier, not a separate screen.** Staff already open
        the dossier from `/demandes` and from the notification.
      • **Staff cannot add a lower-ranked supplier**: only the Top-N are
        `match` rows — nothing below rank N is stored. See D11.
      *Verified live in dev on request #3049, then restored:* the three fork
      cases through the real worker — switch on + plan without quotes →
      report (buyer notified); switch on + plan with quotes → `shortlisted`
      (two staff notified, buyer not); switch off + plan with quotes →
      report. The panel as staff: breakdown, contact warnings, confirm three,
      then drop one — « 2 fournisseur(s) — 0 ajouté(s), 1 retiré(s) », and
      the rows in `quote` match. **As the owning workspace: no supplier name
      on `/demandes/3049`, `/soumissions`, `/fournisseurs`, `/documents`,
      `/`, `/demandes` or the report route — neither in the page nor in the
      data embedded in it** — while the dossier shows the stage and « 3
      fournisseur(s) retenu(s) pour consultation ». Recording an offer on the
      pack flow created no notification.
      **Not exercised:** `requestQuotesFn` and `acceptQuoteFn` refusing a
      direct call on a pack-flow request (same helper as the lists, but those
      two lines were not hit), and the staff email's rendering — dev mail is
      silent.
      **For later tasks:** V12 must give the buyer something to read at
      `report_ready` on this flow — today that page is the stages and
      nothing else. V13 replaces `acceptQuoteFn`'s refusal with "must be an
      item of a released pack".
- [x] ~~**V05 · KPI #1 yields an internal shortlist.**~~ *Size M. Steps 05–06.
      Depends on: V04. Blocks: V06.*

      **What it does.** The ranking `matching.ts` already produces stops being
      the buyer's answer and becomes OSI's working list: staff see who ranked,
      why, and confirm who will be asked.

      **Files.** New `src/routes/interne/shortlist.tsx` (or a tab on
      `/soumissions` under `EmployeeTabs`) — the request's ranked `match`
      rows with **`score_breakdown` rendered** for the first time, the contact
      status from V02, and include/exclude per supplier. `src/lib/quote-fns.ts`
      — `confirmShortlistFn({ requestId, supplierIds[] })`, staff (`deals`),
      creating the `quote` rows `requestQuotesFn` creates today, with
      `requested_by` the staff member. `src/worker.ts` — the pipeline ends on
      `shortlisted` for plans with quotes.

      **Acceptance.** A finished search lands in `shortlisted` and notifies
      staff holding `deals`. Staff exclude one supplier and add a lower-ranked
      one → exactly those `quote` rows exist. The breakdown shows, per
      criterion, what matched and what did not. The buyer sees no supplier
      (D1) — **on every surface, not only the dossier** (see below).

      **D1 has four more doors than the dossier** (checked 2026-11-14, as the
      owning workspace). V04 closed `getRequestDetailFn`. Still open, and each
      names suppliers to the buyer the moment a pack-flow request has quotes:
      • `getMyQuotesFn` → `/soumissions` lists every quote by supplier name.
      • `getQuotesForRequestFn` → the dossier's own soumissions panel.
      • `getLinkedSuppliersFn` → `/fournisseurs`: matched and quoted suppliers.
      • the `quote_received` notification, sent to the buyer each time staff
        record an offer — by email, with the supplier in it.
      `getDocumentsFn` should be checked the same way once an offer document
      exists on a pack-flow quote. Write the test first: as the owning
      workspace, with a pack-flow request that has quotes, no page and no
      notification names a supplier before the pack is released.

      **Do not ship the fork alone.** A request that reaches `shortlisted`
      has no way forward until V06–V12 exist — it would sit there for ever,
      for every paying customer. Either slice 1 is deployed as a unit, or the
      fork sits behind a platform setting (V01 makes that a registry entry)
      that stays off until V12 is in. The second is safer: it lets each task
      deploy and be exercised by staff on a chosen request first.

      **Gotcha.** `requestQuotesFn` and the checkboxes on the buyer's Top-N
      are the feature D1 retires — and D1 is decided (2026-11-14), so they go
      in this task. Nothing is left to call them on either side of D2: a plan
      with quotes gets the shortlist, and a plan without was already refused
      with `plan_required`. D2 is decided too: a plan without quotes keeps
      reading the Top-N report, so leave that report and its upgrade prompt
      (`quotesPlanRequired`) exactly as they are — the fork is
      `plan.quotes_enabled`, read once when the pipeline finishes, and the
      two branches share everything up to `validating`. This reverses
      ADR-002's first acceptance decision, *"the BUYER picks"* — say so in
      the commit.

- [x] **V06 · RFQ rounds and the batch send — BUILT 2026-11-14** (migration
      **0048**, live since deploy #45). `rfq_round`, `quote.round_id`,
      `mail_outbox.reply_to`; the setting `rfq.reply_to`; the email in
      `src/lib/rfq-mail.ts`; `src/server/rfq.ts` (`previewRfq`,
      `sendRfqBatch`); `getRfqPreviewFn` / `sendRfqBatchFn`; `RfqPanel` on the
      dossier. 481 tests, 12 on the email.
      **`sent_at` is stamped AFTER the email, per supplier — never in the
      opening transaction.** Order: open the round and tie the quotes to it;
      `shortlisted → soliciting`; one email each; stamp `sent_at` only for a
      message that was handed to the provider or queued in the outbox. So on
      this flow, a quote in a round with no `sent_at` means exactly "not
      written to", and **calling the send again resumes** — it writes only to
      those. Everyone in the opening batch shares the round's own instant; a
      supplier reached by a later call gets the time they were actually
      written to. This replaces the "idempotency key = round + quote" the
      task named: a second send finds nobody left to write to, and two clicks
      arriving together are settled by `rfq_round_request_no_uq`.
      **The round** stores `closes_at` and snapshots `window_hours` and
      `target_offers`. It has no closing columns yet — V07 adds them with the
      thing that closes a round.
      **Two things the send refuses on, before opening anything:**
      • **no reply address.** The platform sends from no-reply@, so
        `rfq.reply_to` (new setting, no default) must be set — otherwise a
        supplier who answered would be writing into a mailbox nobody reads and
        would be recorded as silent. `MailInput.replyTo` carries it, and the
        outbox keeps it so a retried RFQ does not lose it.
      • **a supplier with no contact.** The batch is the confirmed shortlist,
        whole: add an address or take the supplier off the shortlist.
      **The email** is built by a pure function and shown to staff, word for
      word, before it leaves. It carries the need, the criteria (their
      English values for an English reader), the buyer's description as
      written, the deadline **in UTC**, and what to answer with. It is never
      handed the workspace, so it cannot name the buyer — the description is
      the one place identity can still slip in, hence the preview.
      **Guards added:** criteria are frozen on the server once the search has
      answered (`criteria-fns.ts` and the chat's operations — until now only
      the page stopped an edit); the manual « marquer comme envoyée » is
      refused on a pack-flow quote and replaced on `/soumissions` by a link
      to the dossier.
      *Verified live in dev on request #3049, then restored:* the panel
      refused for want of a reply address, then showed recipients and the
      email; the window was set to 48 h, the batch sent, and the round holds
      `window_hours` 48 and `closes_at` = `opened_at` + 48 h exactly; both
      quotes carry the same instant; the request is `soliciting`; the French
      and English emails were logged (dev mail is silent), deadline in UTC.
      **V01's deferred line holds:** putting the setting back to 72 left the
      open round at 48. One quote was un-stamped by hand to stand for a
      failed send — the panel listed it as not reached, the resend wrote to
      it alone and gave it its own time, and no second round opened. As the
      owning workspace: the stage, « Appel d'offres envoyé à 2 fournisseur(s) »,
      and no supplier name or address anywhere in the response.
      **Not exercised:** a real send through Resend with the `reply_to`
      field, and a retry from the outbox carrying it; the criteria freeze by
      direct call; two sends arriving at the same instant.
      **Limits to know:** attachments are not sent (the supplier asks, until
      the portal); the description goes out in the buyer's language; a mail
      outage long enough to queue the batch still starts the round's clock —
      the window is counted from the send, not from the delivery.
      **D9 is implemented as its default** — a quote outside a round has no
      clock, and only the batch opens one — and is still the owner's to
      confirm.
- [x] ~~**V06 · RFQ rounds and the batch send.**~~ *Size L. Step 07. Depends on:
      V01, V02, V05. Blocks: V07.*

      **What it does.** Sends the RFQ from the platform — today `sent_at` is
      stamped by a staff member after writing from their own mailbox — and
      opens the round whose clock the window runs on.

      **Schema.** `rfq_round` — `request_id`, `round_no`, `opened_at`,
      `closes_at`, `window_hours` and `target_offers` (**snapshots** of the
      settings at opening), `closed_at`, `close_reason` (`target_reached |
      deadline | early`), `closed_by` + name snapshot (null = the system),
      `early_note`. Unique on (`request_id`, `round_no`). `quote.round_id`.

      **Files.** New `src/lib/rfq-fns.ts` — `sendRfqBatchFn({ requestId })`:
      one transaction opens the round, stamps `sent_at` on every quote in it,
      and moves the request to `soliciting`; then one email per supplier
      through `sendMail`, so each lands in `mail_outbox` and survives an
      outage. New `src/server/rfq-mail.ts` — the FR/EN template, in the
      contact's `locale`: the specification, the reply deadline, and how to
      answer (by reply until slice 2 adds the link).

      **Acceptance.** One click sends N emails and stamps N `sent_at` values
      within the same second. `closes_at` equals `opened_at` + the configured
      hours. A supplier without a contact cannot be in the batch. Sending
      twice does not open a second round or a second email (idempotency key =
      round + quote). `sent_by` is the staff member who pressed send.

      **Freeze the specification server-side.** `criteria-fns.ts` has no
      status guard at all — the page is the only thing that stops a criterion
      being edited, through `criteriaEditable`. Once a round is open, a direct
      call would change the spec under suppliers already quoting against it.
      Refuse criteria writes on the server from `shortlisted` onwards, in this
      task. And decide what a buyer's **cancel** does to an open round: the
      machine allows it (V04), so the round must close and the suppliers who
      were written to must be told.

      **Gotcha.** The schema comment on `quote.sent_at` calls it "a human act,
      by email, outside the platform". That stops being true here — rewrite
      the comment in this commit. And the response-time signal now starts from
      a real send, so do not fall back to `requested_at` for any quote that
      belongs to a round.

- [x] **V07 · The window closes — BUILT 2026-11-14** (migration **0049**,
      live since deploy #45). `rfq_round` gains `closed_at`, `close_reason`,
      `closed_by` + name, `early_note`; `src/lib/rfq-round.ts` (the rules,
      pure); `src/server/rfq-window.ts` (`closeRound`, `closeRoundIfTargetReached`,
      `withdrawOpenRounds`, `sweepRounds`, `roundCounts`); `closeRoundEarlyFn`;
      the notification `rfq_window_closed`; the RFQ panel shows the round's
      count while open, the early close with its mandatory reason, and how
      the round ended. 513 tests (32 new).
      **`closeRound` is the only function that closes a round.** One
      conditional update (`WHERE closed_at IS NULL`) is the gate; the stamp,
      the declines, `soliciting → pack_review` and the `rfq.closed` event are
      one transaction (`transitionRequest` / `recordEvent` now take an
      executor for this). The notification, the emails and the audit row come
      after the commit. The audit row is written by `closeRound` itself, with
      no actor on a system close.
      **Four reasons, not three.** The task named `target_reached`,
      `deadline`, `early`. The buyer's cancel — left to this task by V06 —
      needed a way to close a round that is not one of them, so there is a
      fourth, **`withdrawn`**: no pack review, no staff notification; the
      suppliers who were written to are emailed that the RFQ no longer stands
      (`buildRfqWithdrawnMail`; a supplier who had already answered is
      thanked instead of told not to bother). `cancelRequestFn` withdraws the
      open round after the transition, and **the sweep withdraws the round of
      any request that is over**, so a cancel that dies half way is finished
      within the minute.
      **Three decline reasons, not two.** The task named `no_response`
      (deadline) and `closed_before_deadline` (early, target). Added:
      **`not_reached`**, for a supplier in the round whose RFQ never left
      (`sent_at` null) — whatever closed the round, deadline included.
      Recording them as `no_response` would repeat the `sent_at` mistake, and
      `closed_before_deadline` is not true of a round that ran its full time.
      Neither of the two new reasons can be chosen by hand: `declineQuoteFn`
      refuses them.
      **The sweep** runs once a minute on the pipeline worker and is the
      deadline's only trigger. It also re-checks the target, so an offer
      whose trigger was lost still closes its round.
      **Settings.** `rfq.target_offers` is live (`inert: false`); the count is
      the round's own snapshot. `pack.release_mode` stays inert — see the
      correction under V01.
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):*
      • **deadline** — a round past `closes_at` was closed by the worker's
        sweep within the minute: the supplier written to and silent carries
        `no_response`, the one never reached `not_reached`, the request is in
        `pack_review`, owner and manager were notified (not the accountant,
        who does not hold `deals`), the audit row has no actor.
      • **target** — with the round's target at 2 and one offer in, recording
        a second offer on `/soumissions` closed the round at once
        (`target_reached`, by the system); the remaining supplier was
        declined; both staff were notified, the person who keyed the offer
        included.
      • **early** — from the dossier: the confirm button is disabled on an
        empty reason; with one, the round closed, the note and the author are
        on the round and shown in the panel, the silent supplier carries
        `closed_before_deadline`, and only the manager was notified.
      • **by direct call** — no note and a blank note are refused
        (`note_required`) and leave the round open; three closes fired
        together produced exactly one close, one event, one notification, one
        audit row; closing again is a no-op.
      • **zero offers** — a round with no answer at all closed on `deadline`
        and the request reached `pack_review`.
      • **cancel** — as a buyer of the owning workspace, « Annuler la
        demande » during the open round: request `cancelled`, round
        `withdrawn` by that person, the two suppliers written to received the
        notice (logged — dev mail is silent), the one never reached did not,
        no staff notification, « Appel d'offres retiré auprès de 2
        fournisseur(s) » on the timeline. Setting the request to `cancelled`
        by SQL under an open round was picked up and withdrawn by the sweep.
      **Not exercised:** a real delivery of the withdrawal notice or the
      staff email through Resend; the English panel; a buyer's cancel racing
      a close; and the guard that turns ANY close of a round whose request is
      already over into `withdrawn` — added after the runs above and reached
      by none of them (the sweep asks for `withdrawn` itself).
      **Limits to know:**
      • **An answer keyed in late is refused.** Staff type what a supplier
        emailed; if the round closes first, the quote is `declined` and its
        form is frozen — a supplier who answered in time is then recorded as
        `no_response`. Nothing in V07 reopens it. **V08 must** (see there).
      • The withdrawal notice goes to the supplier's primary contact *as it
        is at that moment* — the address an RFQ was sent to is not kept.
      • A buyer who cancels from `pack_review` (round already closed) tells
        no supplier anything, including those whose offers are in. Left to
        V11, which has the same need when staff refuse.
      • A round nobody can answer any more stays open until its deadline
        unless staff close it — decision D12.
- [x] ~~**V07 · The window closes: three conditions, one handler.**~~ *Size L.
      Step 07 → 10. Depends on: V06. Blocks: V10, V11.*

      **Left for this task by V06:** the round's closing columns
      (`closed_at`, `close_reason`, `closed_by` + name, `early_note`) — V06
      created none of them; flip `rfq.target_offers` to `inert: false` when a
      round first closes on it; and **a buyer's cancel during an open round**
      — the machine allows it (V04) and nothing handles it: the round must
      close and the suppliers already written to must be told the RFQ is
      withdrawn.

      **What it does.** Closes a round when five offers are in, when the delay
      runs out, or when staff decide not to wait — and tells staff it
      happened.

      **Files.** New `src/server/rfq-window.ts` — `closeRound(roundId, reason,
      actor?, note?)`, the **only** function that closes a round.
      `src/worker.ts` — a sweep (pipeline worker only, like the others) that
      closes rounds past `closes_at`; `recordQuoteFn` and the portal submit
      call it when the count of `received` reaches `target_offers`.
      `src/lib/rfq-fns.ts` — `closeRoundEarlyFn({ roundId, note })`, staff,
      `note` **required and non-empty**. `src/lib/notification-types.ts` —
      `rfq_window_closed`, staff-facing, in-app + email, sent with
      `notifyStaff("deals", …)`.

      **What happens to a silent supplier.** On `deadline`: their quote goes
      `declined` with `decline_reason: "no_response"` — the window expired on
      them, and that is a fact about the supplier. On `early` or
      `target_reached`: `declined` with a **new** reason,
      `closed_before_deadline` — OSI stopped waiting, and that is not. Add the
      value to `QUOTE_DECLINE_REASONS` and its FR/EN label (the registry test
      fails until both exist).

      **Acceptance.** Five answers close the round at once, with
      `target_reached`. A round with two answers closes at `closes_at` with
      `deadline`, and its silent suppliers carry `no_response`. An early close
      without a note is refused; with one, it is stored on the round and the
      silent suppliers carry `closed_before_deadline`. Closing twice is a
      no-op. The request is in `pack_review` and staff holding `deals` are
      notified, except the person who closed it. A round that closes with
      **zero** offers still reaches `pack_review` — a person decides between
      relaunching and refusing; the system does not.

      **Gotcha.** Two closes can race — the fifth answer arriving as the
      deadline sweep runs. Close with a conditional update (`WHERE closed_at
      IS NULL`) and act on the row count, the way the accepted-quote index
      settles two acceptances.

- [x] **V08 · The staff route says what it is — BUILT 2026-11-14**
      (migration **0050**, live since deploy #45). `quote.channel`; `recordQuoteFn`
      takes `respondedAt`; `checkAnsweredAt` (`src/lib/deal-status.ts`);
      `lateAnswerOpen` / `answeredInRound` (`src/lib/rfq-round.ts`); the
      field, the chip and the late-answer entry on `/soumissions`. 531 tests
      (18 new).
      **`responded_at` is typed.** « Réponse reçue le », prefilled with now,
      editable; required on a first entry. Refused before the request reached
      the supplier (`sent_at`, else `requested_at`, compared to the minute —
      the field has no seconds) or in the future (a browser clock up to five
      minutes fast is clamped to now). Default validity counts from the
      answer, as before.
      **Two things beyond the task as written:**
      • **`channel` is nullable, not `not null default 'staff'`.** A
        solicitation still waiting has no answer and therefore no route; a
        default would have put `staff` on every unanswered quote. Null until
        an answer is recorded, cleared when a supplier is asked again;
        existing answers are backfilled `staff` in the migration.
      • **The answer time can be corrected.** It is a typed fact like the
        price, so a mistyped one must be fixable — the correction shows in
        `quote.corrected` with before and after. The form only sends it when
        it was changed, so correcting a price never moves it.
      **The late-keyed answer** (left to this task by V07). A quote declined
      by its round closing as `no_response` or `closed_before_deadline` can
      still take an offer while the request is in `pack_review`, if the typed
      answer time is not after the round's `closed_at`. `declined → received`
      is in `QUOTE_TRANSITIONS` for this and `recordQuoteFn` is its only
      door. The decline reason is cleared, the audit row carries `late` and
      what the reason was, and the timeline gets `rfq.offer_added`. Not for
      `not_reached`, not after a withdrawal, not once the request has left
      the review. **The offer joins the round** — see V09 and V10.
      **Also fixed in passing:** a declined quote on `/soumissions` read
      « En attente de réponse »; and the offer form closed silently on a
      refusal — it now stays open and says which rule it hit.
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* an offer entered with yesterday 09:30 as its answer time
      is stored as such and shows a response time of 21.6 h from the send,
      with the chip « Saisie par OSI »; a time before the send, a time
      tomorrow and an empty one were each refused with their own message; a
      price-only correction left the answer time untouched to the
      millisecond; correcting the time moved the response time to 27.1 h.
      After the worker's sweep closed the round on its deadline: the silent
      supplier had the late-answer button and the never-reached one did not;
      an answer dated one minute after the close was refused; one dated the
      day before was recorded (`received`, reason cleared, event and audit
      as described); with the form open and the request moved out of review
      by SQL, the save was refused and the button was gone on reload. The
      backfill statement was run by hand on a fixture row and set `staff` on
      the one quote with an answer.
      **Not exercised:** the migration's backfill on real rows (dev held no
      answered quote when it ran); a report-flow quote with no `sent_at`
      (the `requested_at` bound, unit-tested only); the English labels.
      **Limit to know:** the late answer is bounded by when the round
      actually closed. A supplier who answers after an early close but
      before the deadline their RFQ states is refused — decision D13.
- [x] ~~**V08 · The staff-mediated route says what it is.**~~ *Size S. Step 07.
      Depends on: nothing. Blocks: V16.*

      **Left for this task by V07 — the late-keyed answer.** A round closes
      on its own (deadline sweep, target) and declines every quote still
      `requested`. But on this route the offer reaches the platform when
      staff type it, not when the supplier sends it: an answer emailed on
      Tuesday and typed on Thursday, after the round closed on Wednesday,
      finds its quote `declined` / `no_response` and its form frozen — the
      supplier who answered in time is recorded as silent, which is the exact
      signal `no_response` exists to keep clean. With `respondedAt` this task
      has what it takes to fix it: let staff record an offer on a quote
      declined **by a round closing** (`no_response`,
      `closed_before_deadline`) when `respondedAt` is before the round's
      `closed_at`, while the request is still in `pack_review` — which needs
      a `declined → received` path that `QUOTE_TRANSITIONS` does not have
      today, and a decision on whether the offer then joins the pack.

      **What it does.** Keeps the hand-entered route honest now that it is one
      of two routes rather than the only one.

      **Schema.** `quote.channel` — `portal | staff`, not null, default
      `staff` for existing rows. Rewrite the comment on `recorded_by`: it
      means "this did not come from the supplier's own hands", not "staff
      keyed it because the supplier has no account".

      **Files.** `src/lib/quote-fns.ts` — `recordQuoteFn` takes
      `respondedAt`, **required when entered by staff**, defaulting in the
      form to now but editable, and refuses a value before `sent_at` or in
      the future. `soumissions.tsx` — the field, and a channel chip on each
      offer.

      **Acceptance.** Staff type on Thursday an offer the supplier emailed on
      Tuesday → `responded_at` is Tuesday and the response time shown is the
      supplier's. Every offer shows which route it came by.

      **Gotcha.** This is the `sent_at` lesson again: without `respondedAt`
      the hour staff got round to typing is recorded as the supplier's speed,
      and the one signal nobody can scrape is corrupted at the source.

- [x] **V09 · KPI #2, version 1 — BUILT 2026-11-14** (migration **0051**,
      live since deploy #45). `src/lib/kpi2.ts` (pure: `rankOffers`,
      `kpi2Fingerprint`, `readIncoterm`); `kpi_result`; `src/server/kpi.ts`
      (`runKpi2`, `refreshKpi2`, `loadOfferRanking`); `getOfferRankingFn` /
      `recomputeOfferRankingFn`; `OfferRankingPanel` on the dossier, staff
      only. 564 tests (31 on the scorer).
      **Factors and weights (v1):** price 40 · lead time 20 · KPI #1 score 20
      · verification 10 · incoterm 5 · validity 5. Price and lead time are
      scored against the best stated value; the weights are an argument, so a
      per-request profile (D8, V19) changes a call, not the scorer.
      **What is compared, decided by rule:**
      • **D7 is implemented as its default, strictly.** When the priced
        offers are not in one currency, price is compared for NOBODY — not
        within each currency — and every breakdown says `not_comparable`.
      • a factor nobody stated is dropped; one others stated and an offer did
        not earns 0 (`missing`); an incoterm the scorer cannot read is
        `unrecognised`, also 0. Dropped weight is redistributed.
      • the order is total: score, then KPI #1, then who answered first,
        then the quote id.
      **Differs from the task as written:**
      • **MOQ is not a factor.** `quote.moq` / `quote.quantity` are free text
        ("not something to compute with", says the schema) and the quantity
        needed is a free-text criterion. It is carried in the inputs and
        shown, unscored. Scoring it needs a structured quantity on both
        sides — its own task.
      • **No `kpi` column.** KPI #1 scores a supplier before anyone is asked
        and has no quote to hang on; it stays on `match`. A discriminator
        that only ever held 2 would be a column nobody writes.
      • **`inputs_version` became two columns**: `formula_version`
        (`kpi2.v1`) and `inputs_hash` (sha-256 of the offers, weights,
        reference instant and version). Plus `run_id` to group a
        computation's rows and `trigger` to say what caused it.
      • **A recomputation with identical inputs writes nothing.** Every
        caller can ask without working out whether anything changed.
      • **Validity is measured from the round's `closed_at`**, not from now —
        otherwise the same inputs would not give the same order.
      **When it runs:** on `closeRound` (before staff are notified); on a
      late-keyed answer (`offer_added`), a correction (`offer_corrected`),
      a received offer declined during the review (`offer_removed`); and on
      demand from the panel (`manual`, audited) — for a supplier's
      verification landing after the close, which nothing announces. The
      panel compares fingerprints at read time and says when the ranking is
      out of date. **Only while the request is in `pack_review`**: after
      that the ranking is a record.
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* the worker's sweep closed a round holding two USD offers
      and that close wrote the first run (worker log) — 80.08 and 74.83, both
      re-derived by hand from the factors; the panel shows the order, each
      factor's points × weight, and the note that prices are compared across
      different incoterms. « Recalculer » with nothing changed wrote nothing
      and said so. With one supplier set to `verified` by SQL the panel
      flagged the ranking as out of date; recomputing reversed the order
      (84.83 / 80.08) and the first run stayed under « calculs précédents ».
      A price correction on `/soumissions` wrote a third run; a late-keyed
      answer in EUR a fourth, in which price is `not_comparable` for all
      three offers; declining an offer a fifth. With the request moved out
      of review a recomputation was refused, the button and the out-of-date
      warning are gone, and the history is still readable. As a buyer of the
      owning workspace: nothing of the ranking and no supplier name in the
      page.
      **Not exercised:** the English panel; two recomputations arriving
      together (both could write a run with the same fingerprint — a
      duplicate, not a wrong order); a round whose last offer is declined
      (the panel's "no offer" state).
- [x] ~~**V09 · KPI #2, first version, and the stored result.**~~ *Size M. Step
      09. Depends on: V07. Blocks: V10.*

      **Left for this task by V08:** the set of offers in a closed round can
      still GROW while the request is in `pack_review` — a late-keyed answer
      (`recordQuoteFn`, event `rfq.offer_added`). The ranking computed at the
      close is then missing an offer: re-run it there. Append-only already
      covers the audit side.

      **What it does.** Ranks the offers a round closed with — the offers,
      not the suppliers. KPI #1 scored who is worth asking; this scores what
      they actually answered.

      **Schema.** `kpi_result` — `request_id`, `round_id`, `quote_id`, `kpi`
      (`1 | 2`), `rank`, `score`, `breakdown` (jsonb), `inputs_version`,
      `computed_at`. Append-only: a re-run writes new rows and the earlier
      order stays readable, which is V6's *"en conservant l'ancien ordre pour
      audit"*.

      **Files.** New `src/lib/kpi2.ts` — pure, no server imports, fully
      unit-tested: takes offers (+ enrichments when slice 4 exists) and the
      weights, returns ranks with a per-factor breakdown. Version 1 factors
      are the ones the `quote` row holds: price, lead time, MOQ against the
      requested quantity, incoterm, validity, plus the supplier's
      verification and KPI #1 score. New `src/server/kpi.ts` runs it when a
      round closes.

      **Acceptance.** The same inputs always produce the same order. Two
      offers in different currencies are **not** ranked against each other on
      price; the breakdown says "not comparable" (D7). Recomputing after a
      correction leaves the first result in the table.

      **Gotcha.** With no partner data this ranks on nearly the same facts as
      KPI #1 — README §2c says so plainly. Do not invent a landed cost to
      make the two scorers look different. The honest version 1 is a ranking
      of offers on what suppliers stated.

- [x] **V10 · The Decision Pack record — BUILT 2026-11-14** (migration
      **0052**, live since deploy #47). `decision_pack`, `decision_pack_item`;
      `src/lib/decision-pack.ts` (pure: `selectPackItems`, `samePackItems`,
      `projectPack`); `src/server/decision-pack.ts` (`syncPack`,
      `refreshPack`, `getPackView`, `loadPackForRequest`);
      `getPackForRequestFn`; `DecisionPackPanel` on the dossier, staff only.
      588 tests (14 on the pack's rules).
      **One entry point for "the round's offers changed":** `refreshPack`
      ranks (KPI #2) and then brings the pack in line. The close, a
      late-keyed answer, a correction and a decline all call it; the manual
      recomputation calls `syncPack` after its own run. `refreshKpi2` is
      gone — nothing should rank without the pack following.
      **Differs from the task as written:**
      • **The release columns are not here.** `released_at`, `released_by` +
        name and `refused_reason` are written by releasing and refusing,
        which are V11's — a column nobody writes reads as a capability (the
        same call as V06's closing columns). `status` exists with its three
        values; only `pending` is ever written by this task.
      • **Added:** `organization_id` (every buyer-facing table is
        workspace-scoped), `kpi_run_id` (the run the items came from),
        `built_at`, and **one pending pack per request**
        (`decision_pack_one_pending_uq`) — which is what a relaunch needs
        (D5: the same pack, rebuilt).
      • **A pack is built even with no offer in it.** The task said "of at
        most `target_offers` items"; a round that came back empty needs a
        row for the queue to show, or nothing puts it in front of a person.
      • **`release_mode` is stored when the pack is CREATED**, not when it is
        released: V14 reads it right after the build to decide between
        queueing and releasing.
      • **The frozen copy leaves out `quote.notes`** — staff's own remark on
        the offer, never written for the buyer. It holds the figures,
        validity, answer time, channel, and the supplier's name, country and
        verification as they stood.
      • **`getPackView(packId, "buyer")` has no caller yet.** The buyer's
        page is V12. The rule it will rely on — a buyer reads a *released*
        pack only, in the order shown, without the computed order or the
        internals — is `projectPack`, pure and tested now.
      **The acceptance, as far as it can go before a release exists:** a
      pack is a set of frozen copies, and nothing rebuilds it once the
      request has left `pack_review` (checked below). "Reads the same a
      month later" is V11's to demonstrate on a released pack.
      `pack.release_mode` is live (`inert: false`).
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* the worker's sweep closed a round with two offers and
      built a pending pack — `manual`, two items in the ranking's order,
      each pointing at the run; the panel shows them with their channel. A
      price correction rebuilt the items from the new run (order reversed,
      the copy's amount updated). A late-keyed answer brought a third item.
      With the round's target set to 2 the pack kept the two best and the
      panel says one more offer is not in it. With the setting changed to
      `automatic` by SQL, that pack stayed `manual` through further
      rebuilds, and the next pack created took `automatic`. Declining the
      offers one by one shrank the pack to **empty**, and both panels say
      so. A round closed with no answer at all got an empty pending pack.
      With the request out of review, `syncPack` refused and the pack did
      not move although an offer had changed. As a buyer of the owning
      workspace: nothing of the pack and no supplier name in the page.
      **Not exercised:** two rebuilds arriving together (the row lock and
      the unique index are there for it); a change the ranking does not
      depend on — payment terms, quantity — rebuilding the copy (unit-tested
      only: the offer form has no such field); the English panel.
- [x] ~~**V10 · The Decision Pack — a read-model with a memory.**~~ *Size M. Step
      10. Depends on: V09. Blocks: V11, V12.*

      **Left for this task by V07:** flip `pack.release_mode` to
      `inert: false` — this is its first reader (the pack stores the mode in
      force when it was built). `buildPack(roundId)` is called from
      `closeRound` (`src/server/rfq-window.ts`), after the commit and only for
      a close that leads to the review (`leadsToReview`), never for
      `withdrawn`.
      **Left for this task by V09:** the ranking is a RUN (`kpi_result.run_id`),
      and a round can have several. A pack item points at the `kpi_result`
      row it was built from; when a newer run appears while the pack is
      `pending` (`runKpi2` returns `written: true`), the items are rebuilt
      from it. Once the pack is released, `runKpi2` already refuses
      (`not_in_review`).
      **Left for this task by V08:** a late-keyed answer adds an offer to a
      closed round while its pack is still `pending` — rebuild the pending
      pack's items when that happens. And each pack item should carry the
      offer's `channel`: what the buyer is shown is either the supplier's own
      entry or OSI's transcription of an email.

      **What it does.** Records what a buyer was shown: which offers, in
      which order, built from which versions, released when and by whom. The
      pack has no content of its own — it points at offers, enrichments and
      KPI results.

      **Schema.** `decision_pack` — `request_id`, `round_id`, `status`
      (`pending | released | refused`), `release_mode` (the setting's value
      **at the time**), `released_at`, `released_by` + name snapshot (**null
      = the system**), `refused_reason`, `created_at`. `decision_pack_item` —
      `pack_id`, `quote_id`, `rank_computed`, `rank_shown`, `kpi_result_id`,
      and a frozen copy of the offer's figures as shown.

      **Files.** New `src/server/decision-pack.ts` — `buildPack(roundId)`
      (called when a round closes, creating a `pending` pack of at most
      `target_offers` items) and `getPackView(packId, audience)`.

      **Acceptance.** A released pack reads the same a month later even after
      the supplier edits their profile or an offer expires. `rank_computed`
      and `rank_shown` are equal until someone corrects (V11). Replaying a
      past decision needs no table other than these two and `kpi_result`.

      **Gotcha.** Release is the irreversible act — rule 4. `released_by`
      null must mean "automatic" and nothing else; a staff member whose
      account was later deleted is told apart by the name snapshot.

- [x] **V11 · The release queue and its four actions — BUILT 2026-11-14**
      (migration **0053**, live since deploy #47). `decision_pack` gains
      `assigned_to`, `released_at`, `released_by`, `refused_reason` (+ names);
      `decision_pack_item.rank_shown` becomes nullable; `decision_pack_event`;
      `request.unfulfilled_*`. `src/server/decision-pack.ts` — `approvePack`,
      `correctPack`, `relaunchPack`, `refusePack`, `assignPack`,
      `withdrawPendingPack`, `listPackQueue`; `planCorrection` and
      `relaunchState` in `src/lib/decision-pack.ts` (pure); the six fns in
      `src/lib/pack-fns.ts`; `/interne/packs`; the acts on the dossier's pack
      panel. 621 tests.
      **Every act** locks the request, then the pack, in one transaction, and
      checks under the lock that the pack is pending and the request in
      review. Each writes a `decision_pack_event` in that transaction and an
      `audit_log` row after it.
      **Differs from the task as written:**
      • **The acts are on the dossier, not on the queue page.** The queue is
        the desk — what waits, since when, on whose desk — and its one act
        is taking a pack. Approving or correcting needs the offers in front
        of the person, and they are on the dossier.
      • **Assignment is "take it" / "put it back".** Nobody assigns a pack
        to someone else: it lands on a desk because its owner took it.
      • **A withheld offer keeps its row** — `rank_shown` NULL — instead of
        being removed from the pack. The pack still says what was computed
        and what was withheld; the buyer's projection drops it without a
        trace.
      • **A correction that changes nothing is refused** (`nothing_changed`),
        and so is approving an empty pack (`empty`). Withholding everything
        is refused too: that is a refusal, with its own reason.
      • **A fourth pack status, `withdrawn`**: the buyer cancelled during
        the review. Not `refused` — nobody at OSI decided anything.
      • **The buyer is notified of a refusal HERE** (`request_unfulfilled`,
        in-app + email, with the reason) rather than in V12: its destination
        — the dossier's notice — already exists. `pack_ready` stays with
        V12, because its destination does not.
      • **Suppliers are told** (left to this task by V07): on a refusal,
        those whose offers are in hand get a closing notice
        (`buildRfqClosedMail`: the request is closed, no order follows —
        nothing about why); on a cancel from review, the withdrawal notice.
      **D5, built as its default — and what it took.** The offers in hand
      survive a relaunch; the new round has its own clock. So:
      • the relaunch opens round N+1 and moves the request in one
        transaction, then RESUMES the batch send (`sendRfqBatch`) for the
        quotes tied to the new round;
      • a supplier asked again keeps one quote row, reopened into the new
        round; what it had been closed as is written to the event's payload
        before the row forgets it;
      • **the ranking and the offer count now span the request's rounds**
        (`gatherOffers`, `roundCounts`, `closeRound`'s offers): the same pack
        is rebuilt from the held offers and the new ones together, and the
        target counts both.
      • eligible: never asked, `closed_before_deadline`, `not_reached`,
        `no_response` (the page says asking again is a decision). Not
        eligible: an offer in hand, `supplier_declined`.
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* the queue lists the pack with its age and « Personne ne
      l'a pris »; taking it shows on both pages. **Correct:** the form
      refused the computed order unchanged; with the two offers swapped and
      a reason, the pack was released, the request went `report_ready`, both
      ranks are stored (2→1, 1→2), and the buyer's projection returns the
      shown order with no computed rank, staff name or internals.
      **Frozen:** after the release the quotes were repriced, expired and
      declined and the supplier renamed and rejected by SQL — ranking and
      rebuild both refused, and the pack read exactly as before.
      **Approve vs refuse fired together:** one succeeded, the other got
      `not_pending`. **Empty pack:** listed in the queue with a warning;
      approve and correct are disabled and refused by the server; a blank
      refusal reason is refused. **Relaunch:** candidates listed with their
      state, the two without a contact disabled, the warning shown for the
      supplier who had not answered; round 2 opened, its RFQ logged, the
      request back in `soliciting`, the queue showing a relaunch under way;
      its offer recorded (« 3 offre(s) reçue(s) sur 5 »); round 2 closed
      early → the same pack rebuilt with three items, ranked together.
      **Refuse:** request `unfulfilled` with the reason; the buyer notified
      in the app and by email; the three suppliers holding offers sent the
      closing notice in their language; as a buyer, the dossier shows the
      notice and the reason and nothing of the pack, no supplier and no
      staff name. **Cancel from review**, as a buyer: pack `withdrawn`, the
      two suppliers holding offers told, and the pack gone from the queue
      (checked with the queue's own filter, in SQL).
      **Not exercised:** a relaunch whose RFQ fails for some suppliers
      (`partly_sent`); two relaunches clicked together; a late-keyed answer
      landing between the candidates list and the relaunch
      (`RelaunchConflict`); the English screens; real mail.
      **Limit to know:** a released pack has no page for the buyer yet —
      after an approval the dossier shows the last stage as done and nothing
      to open. That is V12, and why the switch stays off.
- [x] ~~**V11 · The release queue and its four actions.**~~ *Size L. Step 10.
      Depends on: V10. Blocks: V12, V14.*

      **Left for this task by V07:**
      • **the relaunch opens round N+1.** `sendRfqBatch` refuses when the
        latest round is closed (`nothing_to_send`) and always opens round 1;
        the relaunch must open the next one — and open it in the same act as
        `pack_review → soliciting`, because the round sweep treats "latest
        round closed" as final.
      • **tell the suppliers when a request ends in review.** A buyer's
        cancel during an open round emails every supplier written to
        (`withdrawn`). A cancel from `pack_review`, and a refusal
        (`unfulfilled`), tell nobody — including suppliers whose offers are
        in. `buildRfqWithdrawnMail` exists; decide the wording for a refusal.

      **Left for this task by V10:**
      • **the release columns** — `released_at`, `released_by` + name
        snapshot (null = the system, and nothing else), `refused_reason` —
        deferred here with the acts that write them. Releasing is what
        FREEZES a pack: `syncPack` already refuses anything that is not
        `pending`, and `runKpi2` anything outside `pack_review`.
      • **a correction writes `rank_shown` and never `rank_computed`**; the
        panel already shows « classée n° X par le calcul » when they differ.
      • **an EMPTY pending pack exists for a round that came back with
        nothing** — the queue must list it, and approving it must be
        refused: there is nothing to send.
      • **one pending pack per request** (`decision_pack_one_pending_uq`).
        A relaunch keeps it; `syncPack(roundId)` moves its `round_id` to the
        round that last closed, and reads that round's ranking only — so
        "offers already held stay in the pack" (D5) needs the ranking to
        span rounds, which `kpi_result` (keyed by round) does not do yet.
      • the acceptance V10 could not show: **a released pack reads the same
        a month later** — after a correction to the quote, an expired
        validity, a supplier renamed.

      **What it does.** The desk the diagram's step 10 happens at: every pack
      awaiting a decision, whose it is, and how long it has waited — with the
      four powers the owner named on 2026-10-25.

      **Schema.** `decision_pack.assigned_to` + name snapshot. Also
      `request.unfulfilled_reason`, `unfulfilled_at`, `unfulfilled_by` + name
      snapshot — deferred from V04 to here, where `refusePackFn` writes them;
      the dossier's `unfulfilled` notice then shows the reason.
      `decision_pack_event` — `pack_id`, `action` (`approved | corrected |
      relaunched | refused | assigned`), `actor` + name, `payload` (what
      changed, and why), `created_at`. Permanent, beside the pack — not
      `audit_log`, which is purged at three months.

      **Files.** New `src/routes/interne/packs.tsx` (`deals`), new
      `src/lib/pack-fns.ts`:
      • `approvePackFn` — releases as built.
      • `correctPackFn({ order, removals, note })` — writes `rank_shown`,
        leaves `rank_computed` alone, `note` required, then releases.
      • `relaunchPackFn({ supplierIds, note })` — pack stays `pending`,
        request `pack_review → soliciting`, a new round for the suppliers
        named; offers already held stay in the pack (D5).
      • `refusePackFn({ reason })` — pack `refused`, request `unfulfilled`,
        the buyer notified.

      **Acceptance.** The queue lists every `pending` pack oldest first with
      its age and assignee; an unassigned one is visibly so. A correction
      stores both orders and the reason, and the buyer sees only the shown
      order. A relaunch that brings two more offers rebuilds the same pack
      with the earlier offers still in it. A refusal with no reason is
      refused.

      **Gotcha.** Relaunch is the re-ask shape from deploy #36 (`declined` or
      `expired` → `requested`, clocks reset) applied to a round — read
      "Re-asking a supplier" above before writing it. A supplier closed with
      `closed_before_deadline` may be asked again; one closed with
      `no_response` already had a full window, and asking again is a
      decision, so say so in the UI.

- [x] **V12 · The buyer reads the pack — BUILT 2026-11-18** (no migration,
      live since deploy #48). `src/routes/demandes/$id_.pack.tsx`;
      `src/lib/pack-explain.ts` (pure: `explainOffer`, `landedCostLines`);
      `loadReleasedPackForRequest`, `disclosedQuoteIds` and the `pack_ready`
      notification in `src/server/decision-pack.ts`; `getRequestPackFn`;
      `RequestSummary.flow`; the status label and the timeline line for a
      released pack. 650 tests (21 on what the buyer is told).
      The "or is told there will be none" half — the `unfulfilled` notice
      with staff's reason and `request_unfulfilled` — was built in V11.
      **Differs from the task as written:**
      • **No fee is quoted.** The task wanted the block honest that OSI's
        fee is not the only one. It is: both fees are LISTED — « s'appliquent,
        montant non communiqué à ce stade » — and neither rate is shown.
        README §2c says, of anything financial, *do not build it yet*, and of
        the partner's schedule that it "needs confirming before it is quoted
        to anyone". `fee.rate_bps` therefore stays inert. **For the owner:**
        say when the 3 % may be shown to buyers.
      • **No total is computed**, by rule and not for lack of data: the
        price is a stated unit price against a free-text quantity. The block
        says so on the page.
      • **Incoterms decide "included" vs « non fourni »** for carriage,
        insurance and import duties (CFR/CIF/CPT/CIP/DAP/DPU/DDP · CIF/CIP ·
        DDP) — only what the rules themselves say; an incoterm the reader
        cannot parse includes nothing.
      • **The explanation is not the KPI #2 breakdown.** The task said "the
        KPI #2 breakdown, in plain words". Its factors are scored against
        every ranked offer, a WITHHELD one included: shown as they are, a
        lone offer would have read « un délai 50 % plus long que le plus
        court ». So the page compares only the offers it shows
        (`explainOffer`), the buyer's projection carries no factor at all —
        only the supplier's fit and whether the validity had lapsed — and no
        score is shown, since a corrected order would contradict it.
      • **Staff can open the buyer's page** (`requests.all`) and get the
        buyer's projection, under a banner.
      • **Documents:** a shown offer's quotation is listed on the pack page
        and downloadable once the pack is released; a withheld offer's stays
        a 404. The Documents page still lists nothing from a pack-flow
        request — the pack page is where they are read.
      **Found while building it — the report page was not reachable.**
      `demandes/$id.rapport.tsx` was a CHILD route of `demandes/$id.tsx`,
      which renders no `<Outlet />`: `/demandes/3049/rapport` showed the
      dossier under the report's title. It has been nested that way since
      the file was created (`b53f7fc`). Both pages are now
      `$id_.rapport.tsx` / `$id_.pack.tsx` — the trailing underscore takes a
      route out of its parent's layout. Seen in dev, on the same files prod
      ran at `b146484`; the fix is live since deploy #48 and **still not
      checked on prod** (it needs a signed-in session).
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* before the release the page sends a buyer back to the
      dossier and the quotation answers 404. After a release with the two
      offers swapped: the buyer was notified in the app and by email, with a
      link to the page; the page shows the offers in the shown order, the
      figures, « 7 % au-dessus de l'offre la moins chère » and « 50 % plus
      long », CIF's carriage and insurance as included, the two fee lines
      unquoted, no « 3 % », and both quotations download. A `viewer` reads
      the same page. As staff: the same content under « Aperçu OSI ». After
      a release with one offer WITHHELD: one offer on the page, nothing
      comparative said about it, no trace of the other or of any factor in
      the raw response, the withheld quotation 404 and the shown one 200.
      The dossier and the request list read « Decision Pack disponible »,
      never « Rapport prêt ». On a report-flow request, `/rapport` now
      renders the report and `/pack` redirects to the dossier.
      **Not exercised:** the English page; printing; a request with two
      released packs (the latest is read); mixed currencies on the page
      (unit-tested).
- [x] ~~**V12 · The buyer reads the pack — or is told there will be none.**~~
      *Size L. Steps 10–11. Depends on: V11. Blocks: V13.*

      **Left for this task by V11:** `pack_ready` — the notification an
      approval or a correction should send, withheld until there is a page
      to send the buyer to (today a release tells them nothing). The
      `unfulfilled` notice, its reason and `request_unfulfilled` are built.
      A withheld offer (`rank_shown` null) is already absent from the
      buyer's projection.
      **Left for this task by V10:** the buyer's reader exists —
      `getPackView(packId, "buyer")`, through `projectPack`: a *released*
      pack only, items in `rank_shown` order, no `rank_computed`, no
      internals, and for each item the KPI #2 factors and notes (not the
      scorer's raw inputs). This task wires it to a route and a server fn
      scoped to the owning workspace. The file download route refuses a
      supplier's quotation to the owner on the pack flow (review R4) — it
      must start allowing the documents of offers IN a released pack.

      **What it does.** The buyer's side of step 10: the released pack, and
      the card the diagram puts in the buyer's lane when staff refuse.

      **Files.** New `src/routes/demandes/$id.pack.tsx` — the offers in
      `rank_shown` order, each with its figures, **why it ranks where it
      does** (the KPI #2 breakdown, in plain words), the supplier's
      verification, and a *coût total rendu* block. `notification-types.ts` —
      `pack_ready` and `request_unfulfilled`, both in-app + email.
      `demandes/$id.tsx` — the `unfulfilled` state with staff's reason.

      **Acceptance.** A buyer with a released pack sees up to five offers and
      can explain the order from the page alone. The total-cost block shows
      what is known and **labels what is not** — "transport: not provided" —
      rather than a total that silently omits it. A refused request tells the
      buyer why, on the dossier and by email. A `viewer` reads the pack and
      cannot accept.

      **Gotcha.** The buyer never sees `rank_computed`, the correction note,
      an internal note, or how many suppliers stayed silent by name. And the
      pack must be honest that OSI's fee is not the only one: once slice 6
      exists, the settlement partner's own fee belongs in the same block.

- [x] **V13 · Choosing from the pack opens the dossier — BUILT 2026-11-18**
      (migration **0054**, live since deploy #48). `deal.decision_pack_id`;
      `acceptQuoteFn` on the pack flow; `packOfferingQuote`,
      `packOfferStates`, `reaskExpiredOffer` in `src/server/decision-pack.ts`;
      `packOfferState` (pure) in `src/lib/decision-pack.ts`;
      `reaskExpiredOfferFn`; the accept and re-ask buttons on the pack page.
      658 tests.
      **Accepting** is `acceptQuoteFn`, unchanged in what it does — one
      transaction, siblings closed as `lost`, the no-splitting index and the
      `already_accepted` path untouched — with one gate in front on the pack
      flow: the request must be `report_ready` and the quote a SHOWN item of
      its LATEST released pack. The deal is stamped with that pack.
      **Asking again** for an expired offer opens round N+1 for that one
      supplier, reopens the quote into it (old answer time, validity and
      channel cleared), moves the request `report_ready → soliciting` in the
      same transaction, and resumes the batch send. When the round closes a
      NEW pack is built and goes through the review again; the earlier pack
      stays as it was sent.
      **Beyond the task as written:**
      • **the live state of each offer on the page** (`packOfferState`):
        open, expired, accepted, not retained, asked again — the pack is
        frozen, whether an offer can still be taken is not;
      • **accepting takes two clicks**: it is terminal;
      • **`pack_reopened`** — a refusal of its own for an acceptance tried
        while the request is being solicited again;
      • **`cannot_send`** — the re-ask is refused, before anything opens,
        when there is no reply address or the supplier has no contact: the
        buyer cannot fix either, and the page tells them to contact OSI.
      *Verified live in dev on request #3049, then restored (baseline
      re-checked):* a `viewer` and staff previewing get no button; a `buyer`
      gets one per offer. Accepting Dongguan's offer (two clicks) opened the
      deal with `decision_pack_id` set, closed the other offer as `lost`,
      and the page shows the banner, « Offre acceptée » and « Non retenue »,
      with no button left. By direct call: a shown offer is acceptable from
      the pack, a withheld one and one never in it are not. With one offer's
      validity set in the past: « Offre expirée », no accept button on it, a
      « Redemander » button; an acceptance tried on the other offer while
      the request had been moved to `soliciting` behind the open page was
      refused with « Ce pack n'est plus à jour… » and opened no deal.
      Re-asking: round 2 opened by the buyer, the RFQ logged, the request in
      `soliciting`, the page showing the reopened notice and no button.
      Then, as staff: the new offer recorded, round 2 closed → a second,
      pending pack with the new price, the released one still holding the
      old; released → the buyer's page shows the new pack, the new price,
      and its accept buttons.
      **Not exercised:** two acceptances arriving together on this flow
      (the index that settles it is the report flow's, unchanged);
      `cannot_send`; the English page.
- [x] ~~**V13 · Choosing from the pack opens the dossier.**~~ *Size S. Steps
      11–12. Depends on: V12.*

      **Left for this task by V12:** the pack page
      (`demandes/$id_.pack.tsx`) is read-only — the accept button goes on
      each offer there, for a `buyer` seat and not a `viewer`.
      `disclosedQuoteIds` (`src/server/decision-pack.ts`) already answers
      "is this quote a shown item of a released pack?" — the test
      `acceptQuoteFn` needs. The buyer's `/soumissions` list still hides
      every pack-flow quote; the pack page is the only door.

      **What it does.** `acceptQuoteFn` already does steps 11 and 12 in one
      transaction (P3). This ties it to the pack and wires the second return
      the diagram shows.

      **Schema.** `deal.decision_pack_id`.

      **Files.** `src/lib/quote-fns.ts` — `acceptQuoteFn` refuses a quote that
      is not an item of a `released` pack for that request, and stamps the
      pack on the deal. The expired-offer path: an offer past `valid_until`
      cannot be accepted, and the buyer's "ask again" moves the request
      `report_ready → soliciting` with a new round for that supplier.

      **Acceptance.** Accepting from the pack opens the deal, closes the
      sibling offers with `lost`, and the deal names the pack it came from.
      An offer that expired while the buyer was deciding is refused with a
      message, not a 500, and asking again reopens a round.

      **Gotcha.** The no-splitting index and the `already_accepted` path are
      unchanged — do not re-derive them.

- [x] **V14 · Automatic release, built and switched off — BUILT 2026-11-18**
      (no migration, live since deploy #48). **This completes slice 1 (V04–V14).**
      `autoReleaseHold` (pure) in `src/lib/decision-pack.ts`;
      `releaseAutomatically` in `src/server/decision-pack.ts`, called by
      `closeRound` right after `refreshPack`; two event actions the system
      writes, `auto_released` and `held`; `PackView.reviewed`; the staff
      notification `pack_auto_released`; `RfqPreview.releaseOnClose`; the
      report: `src/lib/pack-review-report.ts` (pure),
      `src/server/pack-report.ts`, `getPackReviewReportFn`, and the tab
      « Ce que la revue a changé » on `/interne/packs`. 690 tests.

      **THE DEFAULT IS UNCHANGED: `manual` — a staff member triggers every
      release.** What changed is what the owner *can* select on
      `/interne/parametres`, and it is two things, in this commit:
      • `pack.release_mode` → `automatic` is no longer greyed out (this task:
        "turned on later, by a setting and not a deploy");
      • `flow.pack_enabled` → `on` is no longer greyed out (V05: "remove `on`
        from `unavailable` in the commit that completes slice 1, and not
        before"). **Once this is deployed, switching the pack flow on in
        production is one select and one click by the owner.** Before doing
        it: `rfq.reply_to` must be a mailbox someone reads, and the fee lines
        the pack page shows unquoted (V12) should have been looked at.
      Nothing in the code sets either; `unavailable` is now empty for both and
      the mechanism stays for the next option that exists before its reader.

      **The rule, as built** (`autoReleaseHold`), stricter than the task's
      two lines on purpose:
      • the mode read is the one stored on the pack, created at the close of
        its round — so flipping the setting changes the next pack created and
        none that exists;
      • no release when the round that just closed brought no offer of its
        own (this also covers an expired offer asked again and not answered:
        the pack still holds the others, the round added nothing) — the pack
        gets a `held` event by the system;
      • no release for a pack that already has ANY event (held, relaunched,
        taken): a pack that reached a person stays a person's. Decision
        **D14**, built as its conservative default.
      Only `closeRound` calls it. A late answer, a correction or a
      recomputation never releases anything.

      **Truthfulness, which the task did not ask for and the mode needs:**
      `tellBuyerPackReady` used to say the offers "ont été revues par notre
      équipe" and the pack page "après revue par notre équipe" — both false
      for a pack nobody looked at. The email now says *classées* and the page
      *dans l'ordre de notre classement* when `reviewed` is false (released
      with no person). The notification preference label lost its "(revues)".
      **Not fixed, and written down as D15:** the request timeline still
      shows the `pack_review` step and « en revue chez OSI » for the instant
      an automatic pack spends there.

      **Warnings where the close has become the send:** while a round is
      open and its pack would leave by itself, the RFQ panel says so, and the
      early-close form says it again with "cela ne s'annule pas". The queue
      page states the mode in force under its title — in `automatic`, an
      empty queue does not mean nothing was sent.

      **The report.** A pack DECIDED in the period counts as exactly one of
      untouched · corrected · relaunched (sent as built after ≥ 1 relaunch) ·
      refused · automatic. "The review changed the pack" = corrected +
      relaunched + refused, over the packs a person decided. The waits are
      MEANS over the decided packs so that window + desk is the total; a
      relaunched pack adds every round and every desk; a request's second
      pack starts its wait after the first was sent. Early closes are listed
      with their notes, from `rfq_round`. Nothing reads `audit_log`.

      *Verified live in dev, request #3049:*
      • **The settings page:** both selects offer both options, none marked
        « bientôt »; the owner set « Envoi du Decision Pack » to Automatique,
        the page showed « Modifié par Owner », `audit_log` got
        `platform_setting.updated {from: manual, to: automatic}`.
      • **Automatic, two offers, deadline reached** (closed by the worker's
        sweep): pack `released`, `release_mode = automatic`, `released_by`
        and `released_by_name` both null; one `auto_released` event with no
        actor; request `report_ready`; `pack_ready` to the buyer, whose email
        read "ont été classées"; `pack_auto_released` to owner and manager
        (and no `rfq_window_closed`); `pack.auto_released` in the journal
        with no actor; the dossier shows « envoi automatique · envoyé … par
        le système »; the pack page's first line reads « présentées dans
        l'ordre de notre classement », as staff preview and signed in as the
        workspace owner, with no internal field in the response.
      • **Automatic, no offer:** pack `pending` and empty, one `held` event
        `{cause: no_offers, round: 1}` with no actor, request `pack_review`,
        staff got `rfq_window_closed`, the buyer nothing; the dossier says
        the pack did not leave and why. **Then relaunched** (Changzhou):
        `releaseOnClose` read `manual` while round 2 was open; an offer came
        in, the round was closed early — the pack was rebuilt with 1 item and
        stayed `pending`, no second `held`; a person approved it and it was
        released by « Owner ».
      • **Flipping does not reach back:** in `manual`, a round closed with
        two offers left a `manual` pack pending; the setting was then set to
        `automatic` and two sweeps passed — the pack stayed pending until a
        staff member approved it from the dossier (« envoi manuel · envoyé …
        par Owner »).
      • **Flipping changes the next round, and the warnings:** with the
        setting on `automatic` and a round open, the RFQ panel showed the
        warning; « Fermer la fenêtre maintenant » showed the second one; the
        close, with its note, released the pack in the same second.
      • **The report:** after the relaunch scenario — « Un seul pack est passé
        par une personne ; la revue en a changé 1 (100 %) », Relancés puis
        envoyés 1, « 1 relance envoyée », « 1 pack en envoi automatique
        retenu », Fenêtre 2 j 2 h + Bureau 5 min = Total 2 j 2 h, the early
        close with its note. After the automatic scenario — « Aucun pack
        n'est passé par une personne… », Envoyés automatiquement 1, Bureau
        0 min. The 30-day button reloaded the same figures.
      Dev data restored afterwards (request, quote, events, notifications,
      journal and settings back to their baseline; no pack, round or ranking
      left).
      **Not exercised:** `automatic` on production (it is off there, and the
      pack flow with it); a release failing mid-way (the code path logs and
      leaves the pack pending — read, not provoked); the report over more
      than one request, and its `corrected` and `refused` rows (unit-tested
      only — dev has one request to build fixtures on); the English pages.
      Also in this commit, seen in the console while verifying: the country
      label `IN` was missing from both locale files (a supplier in India
      printed `countries.IN`).
- [x] ~~**V14 · Automatic release, built and switched off.**~~ *Size M. Step 10.
      Depends on: V01, V11.*

      **Left for this task by V10 and V11:** the mode to read is the one
      STORED ON THE PACK (`decision_pack.release_mode`, set when the pack is
      created), not the setting again. `release()` in
      `src/server/decision-pack.ts` takes a person today — the automatic
      path passes none, so `released_by` and the event's actor are null,
      which must mean "the system" and nothing else. The report's raw
      material exists: `decision_pack_event` (approved · corrected ·
      relaunched · refused, with notes) and `rfq_round` (`close_reason`,
      `early_note`, `closed_at`).

      **What it does.** The other value of `pack.release_mode`. When it is
      `automatic`, a closing round releases its pack without a person —
      designed in now, turned on later, by a setting and not a deploy.

      **Files.** `src/server/rfq-window.ts` — after `buildPack`, read the
      setting: `manual` → queue, `automatic` → release with `released_by`
      null. New `src/routes/interne/packs.tsx` tab **« Ce que la revue a
      changé »** — over a period: packs approved untouched, corrected,
      relaunched, refused; early closes with their notes; and the two waits,
      window and desk, shown separately and summed.

      **Acceptance.** Flipping the setting changes the next round and no
      round already closed. An automatic release never happens on a round
      with zero offers — that one always goes to a person. The report answers
      "how often did review change the pack?" from stored rows, without
      reading a log.

      **Gotcha.** Do not flip it. The precondition is evidence that review
      stopped changing packs, and this task is what produces that evidence.
      The buyer's wait is the window **plus** the desk; show the sum, because
      that is the number the buyer lives with.

---

#### Slice 2 — The supplier portal (step 07, the supplier's lane)

- [x] **V15 · The invitation link and the account it creates — BUILT
      2026-11-18** (migration **0059**, live since deploy #49).
      `src/lib/portal-invitation.ts` (pure: `invitationState`,
      `invitationOffer`, the 30-day expiry); `src/server/portal-invitations.ts`
      (`issueInvitation`, `viewInvitation`, `redeemInvitation`,
      `withdrawInvitation`); `src/lib/portal-auth-fns.ts`
      (`getRfqInvitationFn`, `redeemRfqInvitationFn` — public, by token);
      `src/server/rate-limit.ts` (new); `routes/portail/inscription.$token.tsx`;
      `rfq-mail.ts` (the link block), `rfq.ts` (one invitation per email,
      issued just before it leaves); `auth-guard.ts` (`isPublicPath`). Table
      `rfq_invitation`. 786 tests.

      **Where the build departs from the task text:** `redeemInvitationFn`
      "creates … a session" — it does not. The page signs in through
      better-auth's own `/sign-in/email` with the password just chosen, so
      there is one way to open a session (its cookies, its rate limit, its
      journal line), not a second home-made one. And the link is in
      `src/lib/rfq-mail.ts`, where the mail builder lives, not a new
      `src/server/rfq-mail.ts`.

      *Verified live in dev on request #3049 (fixture kept for V16, restored
      after it):*
      - **The send.** The batch sent from the dossier to three suppliers: three
        emails in the log, each with its own
        `/portail/inscription/<token>` link; three `rfq_invitation` rows with
        a 64-character hash and an expiry 30 days out. The preview showed the
        placeholder in the link's place. *(This also exercised what V19 could
        not: the round and the three quotes carry `spec_version` 1.)*
      - **From the email to a session in one form.** Mei's link → the form in
        English (her contact's language), her name prefilled, the address
        fixed → a password → `/portail`, signed in as a `supplier` account,
        verified, no active workspace. Organisations, memberships and
        subscriptions unchanged. Invitation marked opened and registered;
        audit `supplier.account_created`.
      - **A used link, an expired one, an unknown one** each say so and offer
        sign-in, with no supplier name and no address.
      - **A second contact of the same supplier** (Li, on his own link):
        a second account, the same supplier.
      - **An existing account with a new invitation** (Mei, invited for
        another supplier): « Attach to my account » — two `supplier_user`
        rows, still one account; audit `supplier.account_attached`.
      - **An address that belongs to a customer:** refused, with the
        explanation; nothing created.
      - **The rate limit.** After 30 lookups from one address in the window,
        the next ones answer « limited », and so does a redemption.

      **Not exercised:** a link whose email failed to leave (the withdrawal);
      two submissions of the same link at the same instant; the failure of
      the automatic sign-in after creation; an RFQ sent again to a supplier
      who already has an account (they get a link, and « attach »); the limiter
      without Redis; production. **Known and left:** the portal's header stays
      in the site's language while the form below it is in the contact's.

      ~~**What it does.** The RFQ email gains a link; the supplier follows it,
      sets a password, and has an account — free, and live immediately,
      because the link is the vouching (owner, 2026-10-25). **Schema.**
      `rfq_invitation` — `quote_id`, `contact_id`, `token_hash`, `expires_at`,
      `opened_at`, `registered_user_id`, `created_at`. **Acceptance.** A
      supplier goes from the email to a working session in one form. No
      approval step, no moderation queue, no plan row. A second contact of the
      same supplier redeeming their own link joins the same supplier. A used
      or expired token explains itself and offers sign-in. An existing account
      using a new invitation is linked, not duplicated. **Gotcha.** There is
      no unsolicited supplier signup, and this task must not create one.
      Redemption needs its own rate limit.~~

- [x] **V16 · The portal: answer, decline, attach — BUILT 2026-11-18** (no
      migration, live since deploy #49). `src/lib/portal-rfq.ts` (pure:
      `portalRfqState`, `canSubmitOffer`, `canDecline`, `windowOpen`);
      `src/server/portal.ts` (`listRfqs`, `readRfq`, `submitOffer`,
      `declineRfq`, `quoteForUpload`, `fileForDownload` — every query
      filtered by the caller's `supplierIds`); `src/lib/portal-fns.ts`
      (`getMyRfqsFn`, `getRfqFn`, `submitOfferFn`, `declineRfqFn`);
      `routes/api/portal/quote-document.ts`, `routes/api/portal/file.$id.ts`;
      `routes/portail/index.tsx`, `routes/portail/rfq.$id.tsx`; two
      staff-facing notification types. The register
      (`external-access.ts`) lists the four functions and the two routes as
      opened to external accounts, and its test checks each reads its session
      through the supplier guard. 810 tests.

      **Where the build goes beyond the task text:** a supplier may **revise**
      their offer while the window is open, and may **answer after having
      declined** — "after the round closes the form is read-only" says the
      form is not read-only before. `responded_at` stays the first answer's.
      A price and a currency are **required** from a supplier (staff keying
      in an email may leave them out). The audit rows go to the platform's
      journal, not the buyer's workspace's: the actor is a supplier's person.

      *Verified live in dev on request #3049, with the accounts V15 made (Li:
      one supplier; Mei: two, then three):*
      - **V03's partition, against these functions.** As Li: the list holds
        his supplier's RFQ only; another supplier's RFQ, a third one's and an
        id that does not exist all answer `null`; sending an offer or a
        refusal on another supplier's RFQ answers `not_found`. The payload of
        his own RFQ holds the specification, the deadline, his offer and his
        documents — no buyer, no other supplier, no count, no rank.
      - **Answer.** From the page: 0,98 USD, 30 days → `received`, 98 cents,
        `channel` portal, `recorded_by` null, the server's time, validity one
        month out; audit `quote.received` by Li, on the platform's journal;
        staff notified.
      - **Revise.** A second submission (by Mei, same supplier): 95 cents, 28
        days, `responded_at` unchanged; audit `quote.corrected`. A validity
        date in the past is refused.
      - **Decline, then change of mind.** A refusal with its note →
        `declined` / `supplier_declined`; a second refusal is refused; an
        offer sent afterwards → `received`, the reason cleared.
      - **Documents.** A PDF on one's own RFQ: stored, owned by the BUYER's
        workspace, listed, read back (200). On another supplier's RFQ: 404. A
        text file: 415. A colleague of the same supplier reads it; a person
        of another supplier gets 404; the buyer's file route refuses a
        supplier; an anonymous caller gets 401.
      - **The buyer sees none of it.** The owner of the request's workspace:
        an empty Documents list, 404 on the supplier's file, and `null` /
        `not_found` / 401 from the portal's functions and routes.
      - **The offer that fills the round closes it.** With the target set to
        three, the third portal offer closed the round (`target_reached`, by
        the system), moved the request to the pack review, and the pending
        pack holds the three offers, ranked.
      - **Read-only after the close.** No field, no button; the offer as it
        was sent, the documents still readable; a late revision answers
        `closed`, a late upload 404.

      **Not exercised:** an offer and the round's close in the same instant
      (the locks are read, not raced); the upload limits (size, number of
      files); the French pages; an account answering for several suppliers on
      the same request beyond the test's own setup; production. **Known and
      left:** an RFQ's criteria are shown with the label as the buyer wrote it
      and the value in English when the reader's account is in English — the
      same choice the RFQ email makes. A refusal sent twice answers `closed`.

      ~~**What it does.** The supplier's own surface: the RFQs addressed to
      them, and the form to answer one. **Files.** New
      `src/routes/portail/index.tsx` and `portail/rfq.$id.tsx`, in their own
      shell; new `src/lib/portal-fns.ts`, every fn through
      `requireSupplierSession`: `getMyRfqsFn`, `getRfqFn`, `submitOfferFn`,
      `declineRfqFn`, and document upload through a portal variant of
      `/api/quote-document`. **Acceptance.** A supplier sees only quotes whose
      `supplier_id` is one of theirs. They see the specification and the
      deadline, and not the buyer's name (D6). Submitting stamps the response
      time and, if it is the fifth, closes the round (V07). After the round
      closes the form is read-only and says so. V03's partition tests pass
      against every fn in this file. **Gotcha.** The document belongs to the
      buyer's workspace even though the supplier uploads it — and the supplier
      must still be able to read back their own upload. Test both.~~

- [x] **V17 · What a supplier is told, and the response funnel — BUILT
      2026-11-18** (no migration, live since deploy #49). **This completes slice 2
      (V15–V17), the supplier portal.** `rfq-mail.ts` (`buildRoundClosedMail`,
      `buildOutcomeMail`); `rfq-window.ts` (`closeRound` tells the round's
      suppliers, new `tellOutcome`); `quote-fns.ts` (`acceptQuoteFn` calls it
      after the commit); `src/lib/response-funnel.ts` (pure) +
      `src/server/response-funnel.ts`; `getResponseFunnelFn` in `pack-fns.ts`;
      a third tab on `/interne/packs`. 829 tests.

      **Where the build departs from the task text:** the task puts the three
      supplier-facing messages in `notification-types.ts`. That register is
      for USERS — in-app notifications with preferences — and most suppliers
      have no account; a supplier is written to at their contact's address,
      as the RFQ itself is. So they are mail builders beside the RFQ's, sent
      to the primary contact in its language. **And one rule the task does
      not state:** a supplier who had not answered is told the window closed
      only when it closed BEFORE their deadline — which settles decision
      **D13** for the email side. On a deadline close they are told nothing.

      *Verified live in dev on request #3049 with the portal accounts, then
      everything removed (1 request, 6 users, audit 33, events 16, no
      invitation, no supplier account, no document):*
      - **The buyer chooses.** Pack approved by staff, one offer accepted by
        the buyer's workspace owner: three emails in the log — « Your offer
        has been retained… a member of the OSI team will contact you » to the
        supplier chosen; « It was not retained this time. » to the two others,
        one in English, one in French, each with the request's title, a
        courtesy line and the reference, and nothing else. The two quotes are
        `declined` / `lost`; the timeline has `rfq.outcome_told` with 3.
      - **A round closed early by staff**, one offer in: the supplier who
        answered is told it is being reviewed; the two who had not are told it
        closed « earlier than the deadline we gave you »; timeline
        `rfq.suppliers_told` with 3.
      - **The funnel.** On the first round of the day: 3 sent, 2 links opened,
        2 accounts (« 67 % des fournisseurs invités ont créé un compte »), 3
        offers, all before the close, all through the portal; one row for the
        round.

      **Not exercised:** a round closing on its deadline (answered suppliers
      told, silent ones not) and on its target with the new code — the early
      close is the one that was run; a supplier with no contact left at the
      time of the message (logged, not counted); the funnel over several
      rounds, with staff-keyed answers and refusals (unit-tested only); the
      90-day and 12-month periods; the English page; production. **Known and
      left:** the messages go to the supplier's PRIMARY contact as it is at
      that moment, not to the person who entered the offer in the portal — so
      a colleague who answered from their own account hears through the
      primary contact. The portal itself shows « Offer sent » and « Closed »
      and does not show the outcome; the email is the only place it is said.

      ~~**What it does.** Closes the loop on the supplier's side and measures
      the thing the whole five-offer window rests on. **Files.**
      `notification-types.ts` — supplier-facing types (round closed; offer
      retained; offer not retained), delivered by email in the contact's
      locale. `/interne/packs` or `/analyses` — per round and over time:
      invited → opened → registered → answered → answered in time, split by
      channel. **Acceptance.** A supplier whose offer lost learns that it was
      not retained and **nothing else** — not who won, not at what price, not
      how many answered. Staff can read, for the last thirty days, what share
      of invited suppliers registered and what share answered. **Gotcha.** If
      suppliers do not register, rounds close short and `no_response` stops
      meaning what the schema says. This funnel is the early warning; build it
      with the portal, not after.~~

---

#### Slice 3 — Specification and validation (steps 02–04)

- [x] **V18 · The AI clarifies and restructures — BUILT 2026-11-18**
      (migration **0055**, live since deploy #49; behind `AI_CHAT` — **on in prod
      since deploy #50, 2026-11-19, owner's instruction; D16 not settled**).
      `src/lib/clarification.ts` (pure: `absentBasics`, `normalizeProposals`,
      `supersededAdds`, `normalizeQuestions`, `CLARIFY_MAX_TURNS`);
      `src/server/ai/chat.ts` (`clarifyRequest` — replaces `chatAboutRequest`);
      `src/server/clarification.ts` (`runClarification`, `resolveProposal`,
      `proposalsByMessage`); `src/server/criteria.ts` (the ONE place criteria
      are written after intake — the edit form and an accepted proposal both
      call it); `src/lib/chat-fns.ts` (`askClarificationFn`,
      `resolveProposalFn`, `clarificationAvailableFn`); `requests-fns.ts`
      (`createRequestFn` takes `hold`, new `launchDraftFn`, the detail carries
      questions, proposals and turns left); `HeroPrompt.tsx` (the second
      button), `RequestChat.tsx` (rewritten), `demandes/$id.tsx` (the draft
      banner, launch, cancel on a draft). Tables: `criterion_proposal`,
      `request_message.questions`. 716 tests.

      **How it answers the task.** « Préciser avec l'assistant » creates the
      request and leaves it a `draft` — the state has existed since E3 and
      nothing ever rested in it. On the draft the buyer asks for a reading,
      answers, and accepts or ignores each proposal; « Lancer la recherche »
      does `draft → received` and enqueues. **Before a request is launched**
      therefore means what it says: nothing is searched, and the worker's
      sweep does not adopt a draft (`IN_FLIGHT_STATUSES`).

      **Where the build departs from the task text**, and why:
      - *"`chat.ts` already returns criteria operations"* — it did, and
        `chat-fns.ts` **applied them as returned**. The acceptance asks that
        accepted proposals become rows, so the model's output now stops in
        `criterion_proposal` and only the buyer's click writes.
      - *"it uses the plan's `model_tier`"* — built so, and it turns out to be
        the first call that does (D16).
      - Two limits the task does not name: six turns, drafts only (D17).

      *Verified live in dev with `AI_CHAT=true`, real calls on the `cheap`
      tier (`claude-haiku-4-5`), then everything removed and the flag put
      back:*
      - **Held draft.** Form filled with no quantity → « Préciser avec
        l'assistant » → #3050 in `draft`; events `request.created` +
        `criteria.extracted` only, **no pg-boss job**, audit
        `request.created` with `held: true`.
      - **A draft missing a quantity gets asked for one.** First turn: a
        restatement and five questions, the first two being the quantity and
        the lead time; no proposal. Log: `in=1404 out=212 ~$0.0025`.
      - **Proposals, and the buyer's answers.** Answering "500 pièces, 8
        semaines, NSF/ANSI 61, commande manuelle" brought four proposals.
        Accepting « Quantité » wrote `quantity | Quantité | 500 | pièces |
        required | source user` and a `criteria.updated` event — the row and
        the event a manual add produces. Ignoring « Commande » wrote nothing.
        An accepted update (« Pression 16 bar → 10 bar ») rewrote the row in
        place. The request stayed `draft` throughout.
      - **Stale.** A pending update on « Matériau », the criterion deleted by
        hand, then Accept → refused, « Non appliqué — le critère a changé »,
        nothing written.
      - **Launch.** « Lancer la recherche » → `received` → `searching`, audit
        `request.launched`, the pipeline job ran; the panel closed. A proposal
        left open was still accepted while `searching`. (The research worker
        was stopped for this, so no research ran; the pipeline's own
        translation call did.)
      - **The limit.** Six counted turns simulated in the database: the page
        shows « Aucun échange restant » and no input; `runClarification`
        answers `limit` — and `not_draft` on the cancelled request — **without
        calling the model** (zero `clarify:` log lines).
      - **Read-only.** Staff, from the internal workspace: the draft banner
        without its button, the transcript, no input, no Accept.
      - **Cancel** on a draft works (the button was hidden at `draft` before).
      - **Flag off.** No second button on the form, no assistant panel on the
        dossier; the criteria accepted earlier are still there; a draft still
        shows its banner with launch and cancel, in wording that no longer
        mentions the assistant.

      **Three things the first live run showed, fixed before this commit:**
      a proposal the buyer had just ignored came back on the next turn; the
      model proposed making a criterion mandatory that nobody had called
      mandatory, and the page showed that change as if nothing changed; and
      correcting an unanswered proposal left two competing ones on screen
      ("8 semaines" and "10 semaines"). Declined proposals are now filtered
      and named to the model, a flipped obligation is shown as « devient
      obligatoire », and a replaced proposal is withdrawn as `superseded`.

      **Not exercised:** the `balanced` and `best` tiers (D16) — they think by
      default, and the call was only ever made on Haiku; a model refusal or an
      unusable answer (`no_answer`) and an outage (`unavailable`) — coded,
      never provoked; `hold` sent to the server with the flag off (the form
      does not offer it then; the server ignores it by reading the same flag);
      two clarifications started at the same instant on one request (the page
      disables the button; the server does not lock, so both would run and
      both would count); attachments on a held draft; the English pages;
      production. **Known and left:** on the cheap tier nearly every proposal
      comes back marked « obligatoire » — the buyer sees it before accepting
      and can edit the criterion afterwards, as at intake where typed fields
      are mandatory too.

      ~~**What it does.** Before a request is launched, the assistant asks for
      what is missing and restates the need. The machinery exists:
      `src/server/ai/chat.ts` already returns criteria operations, behind
      `AI_CHAT`, off by default. **Files.** `src/server/ai/chat.ts` — a
      clarification prompt that takes the draft and its parsed criteria and
      returns questions plus proposed operations. `HeroPrompt.tsx` /
      `RequestChat.tsx` — the exchange on the draft. `src/server/ai/flags.ts`.
      `parse-criteria.ts` stays as the free first pass. **Acceptance.** A
      draft missing a quantity gets asked for one. Accepted proposals become
      `request_criterion` rows exactly as a manual edit would. With the flag
      off the flow is today's. **Gotcha.** "A pending draft never spends money
      on its own" (owner, 2026-08-29) — the clarification runs when the buyer
      asks for it, never on a timer, and it uses the plan's `model_tier`.~~

- [x] **V19 · Cahier des charges and KPIProfile v1 — BUILT 2026-11-18**
      (migration **0056**, live since deploy #49). `src/lib/request-spec.ts` (pure:
      `buildSpecContent`, `specFingerprint`); `src/lib/kpi-profile.ts` (pure:
      `defaultProfile`, `criterionWeight`, `profileFingerprint`, and KPI #1's
      weights, moved out of `matching.ts`); `src/server/spec.ts`
      (`ensureSpec`, `refreshSpecIfAny`, `specForReading`, `readSpec`);
      `src/lib/spec-fns.ts` (`getRequestSpecFn`); `SpecPanel.tsx` on the
      dossier. Changed: `matching.ts` (`scoreSupplier` takes the weights;
      the ranking ensures the spec and records both versions), `kpi.ts`
      (weights from the profile, versions on `kpi_result`), `rfq.ts` (the
      mail is built from the round's spec; versions on the round and on each
      quote as it is sent), `decision-pack.ts` (the two other places a round
      opens), `criteria.ts` (`criteriaEdited` writes the next version),
      `research.ts` (attachment criteria), `requests-fns.ts` (version 1 at
      launch). Tables `request_spec`, `kpi_profile`; `spec_version` on
      `rfq_round`, `quote`, `match`, `kpi_result`; `profile_version` on the
      last two. 734 tests.

      **The profile, and decision D8.** The task asks for "default weights
      from the criteria the buyer marked required". Built as the reading that
      **moves no ranking**: a required criterion already counted double in
      KPI #1; the profile writes that out per criterion (2 / 1), and carries
      every other number unchanged, KPI #2's six factors included. Nothing
      was invented, and `kpi-profile.test.ts` pins that a default profile
      scores exactly as no profile. Shifting weights between factors because
      of what is required (a mandatory lead time weighing more than the
      price, say) is a ranking rule — it is the buyer's adjustment of V20, or
      an owner decision, not a default to slip in here.

      **When a version is written.** At launch (creation, or the launch of a
      held draft); whenever the criteria change once a spec exists; and,
      defensively, when a ranking or an RFQ round is about to rely on one —
      which is also how a request launched before this deploy gets its
      version 1. A held draft has none. The English form of a value
      (`value_en`, filled after launch by the translation pass) is NOT part
      of the spec: it is read from the criterion row at send time, so the
      translation pass does not make a version 2 of every request.

      **Where the build departs from the task text:** "builds the spec from
      criteria, attachments and the clarification" — the attachments enter as
      a count (their names are the buyer's) and through the criteria the
      research stage reads out of them; the clarification enters through the
      proposals the buyer accepted, which are criteria. Its transcript is not
      sent to suppliers: the assistant's sentences are not the buyer's
      requirement.

      *Verified live in dev, then restored (1 request, 0 spec, 0 profile,
      audit 33, events 16):*
      - **Existing request.** `ensureSpec` on #3049 wrote spec v1 and profile
        v1; a second call wrote nothing. The five stored matches re-scored
        with the profile's weights give the stored scores (75 each). The
        panel shows version 1, « par la plateforme », each criterion with
        « poids 2 », and the six offer factors.
      - **Launch.** A request created from the form (#3050): spec v1 by
        « Buyer », profile v1 with weights 2 / 2 / 1, a « Cahier des charges —
        version 1 » line on the timeline.
      - **Editing creates version 2 and leaves version 1 readable.** One
        criterion deleted while `searching`: spec v2 (two criteria), profile
        v2 (two weights), buttons v2 / v1 on the panel, and v1 still shows the
        three criteria with « remplacée par la version 2 ».
      - **The RFQ text.** On the pack-flow fixture, the preview's sample mail
        is built from the spec — need, specifications, the buyer's
        description, no buyer name — and reading it wrote no version.
      - **The ranking records its versions.** The same fixture's round closed
        by the sweep: two `kpi_result` rows with `spec_version` 1 and
        `profile_version` 1; the pack was built from them as before.

      **Not exercised:** `sendRfqBatch` itself — so `rfq_round.spec_version`
      and `quote.spec_version` being stamped on a real send, and on a relaunch,
      are type-checked and read, not seen (dev would have sent real mail); the
      fixture's round was inserted by SQL and has no version, which is the
      fallback path. `match.spec_version` on a real pipeline run (the research
      worker was stopped for the test, to spend nothing). Attachment criteria
      making a version. The warning for offers answering different versions.
      A `buyer` profile (nothing writes one). The English pages. Production.
      **Left as it was:** `countQualifyingCandidates` (the store-first check in
      `research.ts`) still scores with the platform's weights rather than the
      request's profile — identical while every profile is the default.

      ~~**What it does.** Turns the structured request into the two artefacts
      the diagram names: a specification a supplier can quote against, and
      the weights both scorers will use. **Schema.** `request_spec` —
      `request_id`, `version`, `content` (structured jsonb + rendered text),
      `created_by`, `created_at`; immutable, a change is a new version.
      `kpi_profile` — `request_id`, `version`, `weights` (jsonb), `source`
      (`default | buyer`), `created_at`. **Files.** New `src/server/spec.ts`,
      `src/lib/kpi-profile.ts`, `src/lib/spec-fns.ts`, and the spec view on
      the dossier. **Acceptance.** The spec states everything a supplier needs
      and nothing identifying the buyer — it is the text V06 sends. Editing
      criteria after a spec exists creates version 2 and leaves version 1
      readable. `matching.ts` and `kpi2.ts` read their weights from the
      profile. **Gotcha.** The RFQ, the offers and the KPI results must each
      record **which spec version** they were made against; an offer
      answering version 1 ranked against version 2 is the kind of error
      nobody notices.~~

- [x] **V20 · The buyer validates the cahier — BUILT 2026-11-18**
      (migration **0057**, live since deploy #49). **This completes slice 3
      (V18–V20).** `request-status.ts` (`spec_review`, `entryStatus`,
      `beforeLaunch`); `platform-settings.ts` (`flow.spec_validation`);
      `requests-fns.ts` (`createRequestFn` enters `spec_review`, new
      `validateSpecFn` and `getIntakeOptionsFn`, `launchDraftFn` presents a
      held draft for validation); `demandes/$id.tsx` (the validation banner),
      `SpecPanel.tsx` (the validated mark), `HeroPrompt.tsx` (the button's
      wording); `api/upload.ts` (a file uploaded while the spec can still
      change makes its next version); `clarification.ts` (the assistant may be
      asked in `spec_review`). Columns `request.validated_at`, `validated_by`
      + name, `validated_spec_version`, `validated_profile_version`. 751
      tests.

      **Two owner decisions, 2026-11-18, both built:**
      - **Behind a setting, ON by default** (`flow.spec_validation`, group
        « Demandes » in Paramètres). So the deploy changes every buyer's next
        request; the switch is the way back.
      - **Step 02 folded into step 04.** One stop before the search: the
        validation screen shows what is missing (free, from the criteria),
        lets the buyer correct, and — when `AI_CHAT` is on — offers the
        assistant there. The form's second button (V18) exists only while the
        validation step is off.

      **Where the build departs from the task text:**
      - *"`spec_review → draft`" and a « Modifier » button* — not built. The
        criteria are edited in place while the request waits, each edit
        making the next version; a round trip through `draft` would be a
        second state for the same screen.
      - *"A request cannot reach `received` without a validated version"* —
        true while the setting is on, by construction: `entryStatus` sends
        every new request to `spec_review`, and `validateSpecFn` is the only
        caller of `spec_review → received`. With the setting off, `draft →
        received` is the older flow, by the owner's choice.
      - **`validated_profile_version`**, beyond the schema listed: the buyer
        validates the weights too, so which ones is recorded.
      - **The weights are shown and validated, not edited by number.** D8 says
        the buyer "adjusts and validates"; what a buyer may change, and within
        what bounds, was asked of the owner on 2026-11-18 and not answered.
        Marking a criterion mandatory (it then counts double) is the one
        adjustment available. `kpi_profile.source = buyer` is still written
        by nothing — see **D18**.

      *Verified live in dev, then restored (1 request, audit 33, events 16,
      no setting row, no pending job):*
      - **Creation waits.** The form's button reads « Vérifier le cahier des
        charges »; a request with no quantity → #3050 « À valider », events
        `request.created`, `status.spec_review`, `criteria.extracted`,
        `spec.versioned` v1, **no pg-boss job**, `launched_at` null.
      - **What is missing, without a model.** The banner lists « La quantité »
        and « Le délai de livraison souhaité ». Adding a quantity criterion on
        that screen → spec v2, the list keeps only the lead time, the button
        reads « Valider la version 2 ».
      - **A stale validation is refused.** A criterion deleted behind the
        page's back, then Valider on version 2 → refused with the message,
        the page now showing version 3.
      - **Validating launches.** Valider on version 3 → `received` →
        `searching`; `validated_by_name` Buyer, spec 3, profile 3; audit
        `request.validated`; the timeline reads « Cahier des charges validé —
        version 3 »; the panel shows « Validé le … par Buyer ».
      - **The assistant on the same screen** (`AI_CHAT=true`): on #3051
        « À valider », one reading and one answer brought two proposals;
        accepting both emptied the missing list and made version 3 — the
        request still waiting. The form showed ONE button.
      - **Read-only.** Staff, from the internal workspace: the banner in its
        read-only wording, no Valider, no cancel, no input.
      - **Cancel** while awaiting validation works.
      - **The setting.** `/interne/parametres` shows « Demandes → Validation
        du cahier des charges », default Activé; set to Désactivé there
        (stored, audited `on → off`). Then: the form shows « Préciser avec
        l'assistant » and « Lancer la recherche » again, a request already
        waiting kept its Valider button, and a new request went straight to
        `searching` with no validation.

      **One thing the build check caught, fixed before this commit:**
      `scripts/verify-build.sh` boots the bundle with no database, and the
      public landing answered **500** — its loader now read the setting, and
      nothing on that page had needed a table before. `getIntakeOptionsFn`
      falls back to the registry default when the setting cannot be read;
      `createRequestFn` still reads the real value when a request is created.

      **Not exercised:** a `viewer` seat pressing Valider (the seed has none;
      the function uses the same `requireMember` guard as every other write,
      and the page hides the button — the refusal itself was not provoked);
      two validations at the same instant; a file upload while awaiting
      validation making a version (and the `stale` it would cause); a draft
      held under V18 presented for validation after the switch goes on;
      validating a waiting request after the switch went off (same function,
      not clicked); the anonymous landing's button wording; the English
      pages; production. **A cost not planned for:** restarting the dev stack
      while a research job was waiting let the research worker pick it up for
      a few seconds before it was stopped again — no search turn was logged
      and no supplier was added, but one API call may have been in flight.

      **Known and left:** a request left « À valider » waits indefinitely —
      no reminder, no expiry, and it counts against the quota from creation
      (the task's own gotcha). Criteria read out of an attachment during the
      search make a version after the validated one, by the platform; the
      panel says which version the buyer validated.

      ~~**What it does.** Adds the gate the diagram calls `Request VALIDATED`:
      nothing is searched and no supplier is written to until the buyer has
      approved the specification. **Schema.** `REQUEST_STATUSES` gains
      `spec_review` between `draft` and `received`. `request.validated_at`,
      `validated_by` + name snapshot, `validated_spec_version`. **Files.**
      `request-status.ts` (`draft → spec_review → received`, `spec_review →
      draft`), the dossier (the spec, the weights, **Valider** / **Modifier**),
      `requests-fns.ts` — launching requires a validated spec.
      **Acceptance.** A request cannot reach `received` without a validated
      version. A `viewer` cannot validate. Quota is counted exactly where it
      is today — the gate adds a step and moves no count. **Gotcha.**
      `checkRequestQuota` runs when the request row is **created**, so a draft
      waiting in `spec_review` has already been counted. Keep it that way: it
      is what stops a buyer from holding unlimited drafts that each ran a
      paid clarification (V18).~~

---

#### Slice 4 — The Partner Hub (steps 08–09)

- [x] **V21 · Partners, and the adapter they sit behind — BUILT 2026-11-18**
      (migration **0060**, live since deploy #49). `src/lib/partners.ts` (pure: the
      kinds, which are available, the providers);
      `src/server/partners/adapter.ts` (the interface and `adapterFor`),
      `src/server/partners/manual.ts` (the only provider);
      `src/server/partner-directory.ts` (`listPartners`, `createPartner`,
      `updatePartner`); `src/lib/partner-fns.ts`; `routes/interne/partenaires.tsx`;
      a new staff permission `partners` (owner, manager) with its sidebar
      entry; `requirePartnerSession` now reads `partner_user`. Tables
      `partner`, `partner_user`. 838 tests.

      **Decision D10, as built:** the five kinds exist; staff assign (V22).
      **`settlement` exists in the vocabulary and cannot be created** — shown
      greyed in the form, refused by the server. The task calls the settlement
      slot "the first real case" of the adapter; the money circuit is behind
      the legal gate, and a settlement partner on file would read as a
      capability the platform does not have. It becomes creatable in one line
      (`PARTNER_KINDS_AVAILABLE`) when slice 6 opens.

      **Acceptance, as tests:** `partners.test.ts` reads the source — one
      provider file per provider beside the adapter, and nothing but the
      adapter imports one.

      *Verified live in dev (partners kept for V22–V24, removed after):* the
      sidebar shows « Partenaires »; a transport partner created from the
      form, an inspection partner from the function; the same name again in
      the same kind → `name_taken`; the same name in another kind → a second
      partner; `settlement` → `kind_unavailable`; renamed and switched off;
      four audit rows (`partner.created` ×3, `partner.updated` with the old
      name); a buyer gets `null` and `forbidden`.

      **Not exercised:** the adapter's five operations — nothing calls them
      until a case is opened (V22); a manager's access; the English page.

      ~~**What it does.** Makes "a partner" a thing the platform knows, behind
      one interface, so that two providers can fill the same slot — the
      settlement slot being the first real case. **Schema.** `partner` —
      `name`, `kind`, `provider`, `active`, contact fields. `partner_user`
      (see V03). **Files.** New `src/server/partners/adapter.ts` — the
      interface V6 names: `createCase`, `requestDocument`, `getStatus`,
      `redirectUrl`, `receiveWebhook`. New `src/server/partners/manual.ts`.
      New `src/routes/interne/partenaires.tsx`. **Acceptance.** Staff create a
      transport partner and an inspection partner. No domain code imports a
      provider directly — only the adapter. **Gotcha.** Do not write an
      escrow.com or Globex client here.~~

- [x] **V22 · Cases and enrichments — BUILT 2026-11-18** (migration
      **0061**, live since deploy #49). `src/lib/partner-case.ts` (pure: which cost
      line each kind of partner fills, the figure that counts, whether it can
      stand next to the supplier's price); `src/server/partner-cases.ts`
      (`openCase`, `recordEnrichment`, `cancelCase`, `casesForQuote`,
      `currentEnrichments`); four functions added to `src/lib/partner-fns.ts`
      (permission `partners`); `PartnerWorkPanel.tsx` on each received offer
      of `/soumissions`; the offer snapshot of a pack carries `enrichments`;
      `landedCostLines` gains the state `quoted`. Tables `partner_case`,
      `partner_enrichment`. 861 tests.

      **As built.**
      - **A case is opened with a partner, about one offer** (D10: staff
        assign, per offer) — through `adapterFor(partner.provider).createCase`,
        never a provider. One live case per offer per kind of partner; a
        cancelled one frees the slot. A switched-off partner is not offered.
      - **The kind of partner decides which line its answer fills** —
        transport → main carriage, insurance → insurance, customs → import
        duties, inspection → inspection. Nobody picks a line by hand.
      - **A figure is never edited: a correction is the next version**, and
        the earlier one stays (`unique (case_id, version)`). The latest
        version of each non-cancelled case is the one that counts.
      - **Each figure keeps ITS currency and ITS validity.** Next to the
        supplier's price it is one of four things, and the screen says which:
        addable (same currency, still valid) · in another currency (D7 — not
        added) · expired · **already covered by the supplier's price** (see
        below). **No total is computed** — that is V24.
      - **Step 08 blocks nothing.** A round closes, ranks and produces its
        pack with no case at all. A figure recorded or cancelled while a pack
        is under review rebuilds that pack (trigger `enrichment_changed`);
        one recorded after release changes nothing that was sent.
      - **The buyer never sees the partner's name** — the frozen copy holds
        kind, amount, currency, validity. Their counterpart is OSI.

      **Found in the live run and fixed.** A freight figure recorded on a
      **CIF** offer was shown to the buyer as a cost on top of a price that
      already carries the freight. The figure is still shown — somebody asked
      for it — with the standing `already_included` (« déjà couvert par le
      prix du fournisseur (CIF) : ne s'additionne pas au prix »), which comes
      before currency and validity. **V24 must not add such a figure.** Also
      fixed: the note beside the amount squeezed the line's name in the cost
      block (now its own row); a validity shown as a raw ISO date.

      **Deviations from the task as written.** `partner_case` has `quote_id`
      only — no `deal_id`: nothing opens a case on a deal before slice 5
      (V28, V29), and a nullable column nobody writes is a guess. An
      **exchange rate** is not an enrichment kind: a rate is not a cost line;
      it belongs to V24's `fx_rates`. The enrichment functions live in the
      existing `partner-fns.ts` (the task said "new").

      *Verified live in dev, on the V14 fixture (request #3049, two USD
      offers, FOB and CIF):* case opened from the panel with a brief; figure
      recorded from the form and shown on the offer's card; a second
      transport case on the same offer → `already_open`; a correction →
      version 2, version 1 kept; a validity in the past → `validity_past`;
      an unknown offer → `quote_not_found`; a customs figure in CAD on the
      USD offer → « autre devise … non additionnable »; a cancelled case
      stops counting, refuses a new figure (`case_cancelled`) and frees its
      slot; the round closed by the sweep → the pending pack's frozen copies
      carry the figures, the offer without any carries none; a figure
      recorded during review → `pack: … rebuilt (enrichment_changed)`; pack
      approved, a later correction left the released copy untouched; the
      buyer's pack page shows each figure on its line with its standing; a
      buyer calling the four functions gets `null`, `forbidden` or
      `ok: false`; signed out, `null`. The switched-off inspection partner was not offered.

      **Not exercised:** an `insurance` or `inspection` case; a figure shown
      as expired on a real page (unit-tested only); the `portal` channel —
      nothing writes it before V23; a relaunch (an offer of round 1 reviewed
      in round 2's pack — the code looks up the request's latest round, never
      run); the adapter's four other operations; a manager's access; the
      English pages.

      ~~**What it does.** Lets a partner add to an offer what only a partner
      knows — freight, duties, inspection cost, insurance, an exchange rate.
      **Schema.** `partner_case` — `partner_id`, `quote_id` and/or `deal_id`,
      `kind`, `status`, `opened_by`, timestamps. `partner_enrichment` —
      `case_id`, `quote_id`, `kind`, `amount_cents` + `currency`, `details`
      (jsonb), `valid_until`, `channel` (`portal | staff`), `version`,
      `created_by`. **Files.** New `src/lib/partner-fns.ts` — staff open a
      case on an offer and record an enrichment on the partner's behalf (rule
      3). The offer view on `/soumissions` shows what has been added.
      **Acceptance.** Staff attach a freight figure to an offer; it appears on
      the offer and in the pack's total-cost block. Step 08 blocks nothing: a
      round with no enrichment at all still produces a pack (owner,
      2026-10-24). **Gotcha.** An enrichment has a validity and a currency of
      its own. A freight quote in USD on an offer in EUR is not added to it —
      D7 again.~~

- [x] **V23 · The Partner Hub surface — BUILT 2026-11-18** (migration
      **0062**, live since deploy #49). `src/lib/partner-need.ts` (pure: what each
      kind of case is shown); `src/server/partner-hub.ts` (`listCases`,
      `readCase`, `answerCase`, `tellCaseOpened`);
      `src/server/partner-invitations.ts`; `src/lib/partner-portal-fns.ts`
      (through `requirePartnerSession`), `src/lib/partner-auth-fns.ts` (the
      public link); `src/lib/partner-mail.ts`; `routes/partenaires/*` (home,
      `dossier/$id`, `inscription/$token`); `invitePartnerUserFn` and a
      « Partner Hub » block on `/interne/partenaires`. Table
      `partner_invitation`. 892 tests.

      **As built.**
      - **Each external kind has ITS surface.** A supplier account reaches
        `/portail`, a partner account `/partenaires`; each is sent back to
        its own from anywhere else, the other surface included
        (`externalMayOpen(path, kind)`, `authRedirect`).
      - **The need-to-know is a table** (`CASE_NEEDS`): transport — goods,
        quantity, origin, incoterm, lead time; insurance and customs — goods,
        quantity, origin, incoterm, **value of the goods** (their answer is
        computed from it); inspection — goods, quantity, origin, **the
        supplier's name** (they go there). `factsForCase` removes the rest
        on the server: a fact a kind does not need is absent, not hidden.
        No kind gets the buyer, another offer, a rank, OSI's fee, payment
        terms, the supplier's notes, or a staff member's name.
      - **Every read goes through `ownCases`**, filtered by the caller's
        `partnerIds`; a case of another partner reads as one that does not
        exist.
      - **A partner answers in the Hub** — same rows as a figure staff key
        in, channel `portal`; a correction is the next version.
      - **Staff invite, by address** — no partner signup. The V15 rules
        reused (`invitationState`, `invitationOffer(type, "partner")`, token
        hash, 30 days, shared rate limit); an address held by a customer or
        a supplier account is a conflict. A partner is invited once, not per
        case.
      - **Added beyond the task:** opening a case emails the partner's
        people who already have an account (reference and kind only — no
        supplier, no buyer, no price).

      **Acceptance, as tests:** `partner-need.test.ts` (per kind);
      `account-types.test.ts` (four populations, both surfaces);
      `external-access.test.ts` extended — each external audience has its own
      functions file behind its own guard and never names the other's; each
      invitation module creates one kind of account; the Hub's reads all go
      through `ownCases` and `factsForCase`.

      *Verified live in dev:* invitation sent from the staff page (mail
      logged, link in it); `buyer@osi.dev` → `conflict`; a switched-off
      partner → `partner_inactive`; signed out → `forbidden`; the link opened
      signed out, account created, landed on the Hub in English; the two
      transport cases listed, the customs cases (another partner record) not;
      a transport case's payload holds no price and no supplier name; a
      foreign case → `null` / `not_found`; staff and buyer functions throw
      for this session, the supplier portal's answer `null`; `/portail`,
      `/demandes/3049`, `/interne/partenaires` → `/partenaires`; a figure
      sent from the form became version 3, « sent by you ».

      **Not exercised live** (unit-tested where a rule exists): a customs,
      insurance or inspection case in the Hub; the attach flow (an existing
      partner account invited for a second partner); the used / expired /
      limited link pages; a supplier account opening `/partenaires`; the
      case-opened notice email; the French Hub; a withdrawn case's page.
      **Not built:** a partner declining a case; documents on a case;
      revoking a partner account from the staff page.

      ~~**What it does.** The fourth surface: a partner's person — the transit
      agent the owner named — sees the cases assigned to them and answers
      there. The account is free and created from a link, like a supplier's.
      **Files.** New `src/routes/partenaires/*` in its own shell, new
      `src/lib/partner-portal-fns.ts` through `requirePartnerSession`, and the
      invitation flow of V15 reused for `partner_user`. **Acceptance.** A
      partner sees only the cases assigned to their partner, and within a case
      only what the case needs: the goods, the route, the quantities — not the
      supplier's price unless the case kind requires it, never another
      supplier's offer, never OSI's fee. V03's partition tests are extended to
      partner sessions. **Gotcha.** A partner is a second external audience
      with a *different* need-to-know from a supplier's. Do not reuse the
      supplier guard with a flag; write the rule down per case kind.~~

- [x] **V24 · KPI #2 on landed cost — BUILT 2026-11-19** (migration
      **0063**, live since deploy #50). **This completes slice 4 (V21–V24).**
      `src/lib/landed-cost.ts` (pure: the calculation), `src/lib/incoterm.ts`
      (what a term puts inside the price — moved out of kpi2 and
      pack-explain); `src/lib/kpi2.ts` → **`kpi2.v2`**; `src/server/kpi.ts`
      (partner figures and stored rates are inputs of a run);
      `setPackFxRate` / `setPackFxRateFn`; a units field on the staff panel
      and in the Partner Hub; the arithmetic on `OfferRankingPanel`; rates on
      `DecisionPackPanel`; « Coût connu par unité » on the buyer's pack.
      Columns `partner_enrichment.units`, `decision_pack.fx_rates`. 913 tests.

      **The decision that shaped it (owner, 2026-11-19).** The task says
      "landed cost = price + enrichments". The supplier's price is a UNIT
      price (the RFQ and the portal both ask for « Prix unitaire »; quantity
      is free text) and a partner's figure is for a shipment: the sum as
      written is a wrong number. Chosen: **each partner figure records how
      many of the supplier's units it covers, and landed cost is compared per
      unit.** A figure with no quantity is shown and added to nothing.

      **As built.**
      - `landed unit cost = unit price + Σ (figure ÷ units)`. Each line of an
        offer is *included* by the incoterm, *added* from a figure, or
        *unknown* with its reason (not provided · expired · no quantity ·
        other currency without a rate).
      - **Incomplete is a state, not a number.** The price factor compares
        over the lines known for EVERY priced offer; a line one offer lacks
        is left out for all, and that offer is noted `landed_incomplete`. The
        documented offer is not punished, the silent one is not flattered.
      - **Rates are stored on the pack by staff** (`fx_rates`: from, to, rate,
        source, date), used for their pair in their direction only. Storing
        or removing one recomputes the ranking (`fx_rates_changed`) and
        leaves a pack event. Frozen with the pack.
      - **With no partner figure the order is version 1's** (tested).
      - The buyer gets only the rates a figure they are shown is converted
        with — a rate that serves a withheld offer would reveal it.

      **Acceptance, as tests** (`kpi2.test.ts`): an EXW offer at 0.90 with
      0.20 of freight ranks below a CIF offer at 1.05, and on stated price
      alone the order is the reverse; the breakdown carries each component;
      a missing figure takes the line out for everyone; an expired figure, one
      with no quantity, one in another currency and one duplicating the
      incoterm add nothing; a rate is never used backwards.

      *Verified live in dev, on the V14 fixture put back under review:* first
      run on `kpi2.v2` with figures lacking a quantity → compared on the unit
      price alone, the FOB offer noted incomplete; freight corrected from the
      staff panel to 1 600,00 USD for 20 units → new run
      (`enrichment_changed`), 1 060,00 against the CIF offer's 1 050,00 — the
      price points flipped (100 / 93 → 99 / 100); a duty figure in CAD stayed
      out until the rate CAD → USD 0,72 was stored from the pack panel → new
      run (`fx_rates_changed`), duties in the basis at 15,12 a unit; `USD →
      USD` refused, a rate on a released pack refused, a buyer and a signed-
      out caller refused; pack approved; the buyer's page shows each figure
      per unit, the rate with its source and date, and « Coût connu par
      unité » 1 075,12 and 1 065,00 with what each leaves out.

      **Not exercised live:** offers in two currencies compared through a
      rate (unit-tested); removing a rate from the panel; the units field in
      the Partner Hub (rendered by the same code path, not submitted); a
      relaunch; the English screens.
      **Known limits, not built:** the buyer's « Ce que nous avons relevé »
      lines still compare the STATED unit prices, so "le prix le plus bas"
      can sit above a higher known unit cost; the fees are not in the landed
      cost (slice 6); validity is judged at the round's close for the ranking
      and at reading time on the buyer's page; a unit price takes two
      decimals at most (`parseAmountToCents`).
      **Followed up 2026-11-19 — the contracts said the opposite.** The same
      decision (the supplier's price is a unit price) was contradicted by the
      two contract templates, which printed that amount as the total. Fixed
      as template version 2 — see P5, « Corrected 2026-11-19 ».

      ~~**What it does.** The version of KPI #2 the diagram describes: offers
      re-ranked on what the goods cost delivered, and on risk. **Files.**
      `src/lib/kpi2.ts` — landed cost = price + enrichments (+ the fees, once
      slice 6 exists), computed **only** when every component shares a
      currency or a stored rate covers the gap. `decision_pack` gains
      `fx_rates` (jsonb): the rates used, their source and date.
      **Acceptance.** Two offers, one cheaper ex-works and dearer delivered:
      KPI #2 puts the delivered-cheaper one first and the breakdown shows the
      arithmetic. An offer missing a component is ranked on what exists and
      marked incomplete — never treated as zero. **Gotcha.** A missing freight
      figure read as zero makes the least documented offer look cheapest.
      Incomplete is a state, not a number.~~

---

#### Slice 5 — Execution (steps 13–14 and 16–20)

The diagram draws these dashed: *recommandé / cible*, not confirmed. They are
specified here so the path is visible, and they absorb Phase P's open tasks
rather than duplicating them — P7 becomes V27, the rest of P8 lands in V25,
P10 in V25, P11 in V31.

- [x] **V25 · The Transaction Room — BUILT 2026-11-19** (migration
      **0064**, live since deploy #50). `src/lib/dossier.ts` (pure: what each of the
      four readers sees); `src/server/dossier.ts` (the reader → its party →
      its slice; parties, disclosure, threads, upload plan, file access);
      `src/lib/dossier-fns.ts` (buyer and staff), four functions each added to
      `portal-fns.ts` and `partner-portal-fns.ts`; `DossierRoom.tsx`, one
      component for the four pages; `routes/dossiers/$id.tsx`,
      `routes/portail/transaction.$id.tsx`,
      `routes/partenaires/transaction.$id.tsx`; `/transactions` is the list
      and « Commandes » is enabled in the menu; `etapesTransaction` deleted;
      `/api/dossier-document` (upload), `/api/partner/file/$id` (new),
      `/api/portal/file/$id` and `/api/files/$id` extended. Tables
      `deal_party`, `message_thread`, `message`; columns on `document` and
      `deal`. 952 tests.

      **As built.**
      - **A reader's page is defined by its `deal_party` row.** Buyer, OSI
        and supplier are put on the dossier inside the transaction that opens
        the deal; a partner when staff add it. Not a party = "no such
        dossier", for a supplier, a partner and a buyer of another workspace
        alike.
      - **The whole dossier is built, then cut down** by `projectDossier`
        before it leaves the server. See README for the table of who is named
        to whom.
      - **The disclosure is a step** (D6): `discloseBuyer`, its own column,
        its own timeline line, called on purpose by `acceptQuoteFn` after the
        commit. A dossier opened before V25 gets its parties the first time it
        is read and is NOT disclosed until a staff member presses the button.
      - **Threads state who is in them**; OSI is in all and listed in none.
        Only staff put two sides together. A thread a reader is not in is
        "not found" to read, to answer and to guess.
      - **Documents carry their audience** (`shared_with`), the buyer's
        included: the file sits in the buyer's workspace and `/api/files` and
        the Documents page now ask the dossier's rule before serving it. A
        new version is a new row that inherits the audience of the one it
        replaces.
      - **The retention sweep** no longer treats a dossier's document as an
        orphan (it hangs from a deal, not from a request or a quote).

      **Found in the live run and fixed.** (1) A partner writing in a thread
      staff had shared with the supplier was shown « Participants : OSI,
      Transit Boréal » — nothing said a third party read it. A reader is now
      told THAT others are there (« 1 autre partie du dossier ») even when not
      told who; same for a document. (2) An external account calling a
      workspace-only route got a 500 (the session getter throws for it);
      `/api/files/$id` now answers 404 and `/api/dossier-document` 403.

      **Acceptance, as tests** (`dossier.test.ts`, 27): one dossier, four
      projections, no two alike; the carrier's page holds no price, no buyer,
      no supplier; a buyer–OSI thread is absent from the supplier's page; a
      version chain keeps every earlier file's address and stops at a version
      the reader was never given. `external-access.test.ts`: every dossier
      read resolves the reader's party first and returns the projection; the
      partner's routes use the partner guard and never name the supplier's.

      *Verified live in dev, with four real accounts on one dossier* (pack
      approved → buyer accepted an offer → deal): three parties and the
      disclosure line written at opening; a buyer refused adding a partner
      and disclosing; staff added a carrier and an inspector, the same one
      twice → `already_party`; five uploads with different audiences, one
      new version; a bad audience → 409, a text file → 415; threads with the
      buyer, with the supplier, with supplier + carrier, with nobody →
      `bad_parties`. Then each account: **buyer** — partners listed without a
      name, 2 documents of 4, 1 thread of 4, downloads 200/200/404/404/200;
      **supplier** — no partner, buyer named, 1 document with its earlier
      version, 2 threads, downloads 200/200/404/404/404, the other dossier
      `null`, a foreign thread `not_found`; **carrier** — OSI and itself,
      five facts and no price, 1 document, 1 thread, downloads
      404/404/404/200/404. Each side's download route refused the other
      sides (401). No name, price or subject of another slice in either
      external page. The pre-V25 dossier: parties created on first read, not
      disclosed, disclosed by the staff button, idempotent.

      **Not exercised live:** the inspector's page (unit-tested); a closed
      dossier refusing exchanges; a workspace *viewer*; the upload forms
      through the browser's file picker (uploads were posted to the route
      from the page's own session); the Documents page's new filter.
      **Deviations and limits.** `document.contract_id` is not added — V26
      writes it. No upload by a supplier or a partner yet (V27–V29). No
      notification or email on a new message. A party cannot be removed. In a
      shared thread a participant's ROLE shows on its messages (« Carrier »),
      which tells a supplier that a carrier is on the dossier although the
      parties list does not — staff decide who shares a thread. `quantity`
      is free text on the offer and often empty.

      ~~**What it does.** One page per dossier where every party sees its own
      slice: the parties, the retained offer, the documents, the exchanges.
      **Schema.** `deal_party` — `deal_id`, `role` (the `CONTRACT_PARTY_ROLES`
      vocabulary), `supplier_id` / `partner_id` / `organization_id` (nullable,
      with name snapshots). `document.deal_id` and `document.contract_id`,
      `document.version` + `supersedes_id`, and the kinds the later tasks
      produce — each added by the task that writes it. `message_thread` +
      `message` (P10), scoped to a deal and to the parties in the thread.
      **Files.** New `src/routes/dossiers/$id.tsx` for buyer and staff, with
      the portal and Partner Hub reading the same data through their own
      guards. `/transactions` becomes the list of dossiers and
      `etapesTransaction` in `src/data/osi.ts` is deleted. **Acceptance.**
      Buyer, staff, supplier and a partner each open the same dossier and see
      four different pages. A thread between buyer and staff is invisible to
      the supplier. Uploading a new version keeps the old one readable.
      **Gotcha.** P10 said external parties "never get an account"; that line
      is superseded by slice 2, and a thread now has to state who is in it.
      Disclosing the buyer's identity to the supplier happens **here**, when
      the deal opens (D6) — make it an explicit step in the code, not a side
      effect of a join.~~

- [x] **V26 · Contracts: the supplier signs in the platform — BUILT
      2026-11-19** (no migration, live since deploy #50; **behind
      `contracts.supplier_signature`, off by default**).
      `src/lib/signature.ts` (`canSupplierSign`, `signatureWays`);
      `src/server/signatures.ts` (new: the supplier's reads and signature,
      plus `syncContractStatus` and `notifyContractComplete`, moved out of
      `signature-fns.ts` so the three ways share them); three functions added
      to `portal-fns.ts`; `routes/portail/contrat.$id.tsx`; a contracts list on
      the supplier's dossier page; a hint on the staff contract page; a
      « Contrats » group on `/interne/parametres`. 962 tests.

      **As built.** With the setting on, a supplier's person signs their own
      line in the portal; staff can still record a countersigned PDF for any
      supplier. Both stay. A supplier reads a contract only if their supplier
      is a party to it, it has been sent, and the buyer has been disclosed on
      that dossier. See README.

      **Deviation from the task as written.** The task puts the supplier's
      signing function in `signature-fns.ts`. It is in `portal-fns.ts`
      (`signMyContractFn`): since V23 a file of external functions uses ONE
      guard and never names another, and `signature-fns.ts` is the
      workspace's. The task also says the mechanism is "decided by whether
      the party has a linked account": it is decided by that AND the setting,
      and the paper route is never closed by either.

      **Acceptance, as tests** (`signature.test.ts`): the supplier's line
      signs with the setting on and is `feature_off` without it; another
      supplier's line is `not_your_party` whatever the setting; a draft, a
      dead contract and a signed line are refused; the paper route is open in
      all four combinations of setting and account.

      *Verified live in dev* (the V25 dossier, a real supplier account): two
      contracts drafted; as the supplier, the draft purchase order is absent
      and `not_found`; once sent it is listed and readable, `feature_off`,
      and the buyer–OSI mandate is `null`; setting switched on → the staff
      page shows the supplier line as signable in the portal AND on paper;
      the supplier read the text and signed from the page → 1/2, « Being
      signed », party row `in_platform` / `Mei Lin` / `signedAs:
      supplier_account` with IP, event `contract.signed {role: supplier,
      method: in_platform}`; a second signature → `already_recorded`; the
      buyer signed → `signed`. On the older dossier, whose supplier has no
      account: no portal route offered, staff recorded a paper signature →
      event `contract.signed {method: manual_upload}`. **The two trails
      differ in `detail.method` only.**

      **Not exercised:** a contract voided or expired while the supplier's
      page is open; two simultaneous signatures (the row is locked; not
      raced); the French page; the settings page's new group by hand (the
      setting was changed through its server function).
      **Found, not fixed here:** the purchase-order template prints the
      supplier's UNIT price as « Prix total convenu » — a pre-existing
      wording error in a document people sign (task chip spawned).
      **Still open — owner / counsel:** whether this signature is sufficient
      evidence. Until answered, the setting stays off.

      ~~**What it does.** A supplier with an account signs the way the buyer
      and OSI do. Without one — or refusing to — staff upload the
      countersigned PDF, as today. Both stay, permanently. **Files.**
      `src/lib/signature.ts` — whether a party signs in the platform is
      decided by whether the party has a linked account, not by
      `IN_PLATFORM_ROLES` alone. `signature-fns.ts` — `signContractFn` for a
      supplier session through `requireSupplierSession`. The portal's contract
      view. **Acceptance.** A registered supplier signs a purchase order in
      the portal and the `N/M` indicator moves. An unregistered one is handled
      by `recordManualSignatureFn` exactly as now. Both produce the same
      `contract_event` trail and differ only in the recorded method.
      **Gotcha.** Whether an in-platform signature by an *external* party is
      sufficient evidence is a legal question, not a technical one — put it to
      Zack with the money circuit. Ship behind a flag (V6: *"feature flags
      pour … signatures"*), default off. The five contract types beyond the
      two built are separate work and not part of this task.~~

- [x] **V27 · Production: milestones and proofs — BUILT 2026-11-19**
      (migration **0065**, live since deploy #50). `src/lib/milestones.ts` (pure: the
      list, who records, the order, derived lateness);
      `src/server/milestones.ts` (`planMilestone`, `completeMilestone`,
      `planProof`, `recordProof`); `src/lib/milestone-fns.ts` (staff), two
      functions added to `portal-fns.ts` (supplier);
      `/api/portal/milestone-proof` (new), `/api/dossier-document` extended; a
      « Suivi » section in `DossierRoom.tsx` for all four readers;
      `formatCalendarDay`. Table `order_milestone`; `document.milestone_id`.
      988 tests.

      **As built.** Four milestones in order — production started, production
      finished, shipped, delivered — and **`transitionDeal` gets its callers**:
      completing one moves the dossier (`contracting → in_production →
      shipping → delivered`). The supplier records production; staff record
      anything for a party. See README.

      **P7's open question is answered** ("who updates milestones?"): the
      party whose work it is, or OSI for it; the row says which.

      **Deviations from the task as written.**
      - **No `status` column.** With `planned_at` and `completed_at` a status
        is derivable, and the task's own gotcha forbids storing lateness. A
        stored status would be a second source for the same fact.
      - **No "dépôt" milestone** (P7 listed one): a deposit is money, and
        nothing financial is built before the legal gate.
      - **Production cannot start while a contract of the dossier is
        unsigned** — my reading of "the dossier moves after contracts are
        signed". If production really starts before the paperwork, this rule
        is the one to relax.
      - Inspection, booking and customs milestones are V28–V29's; shipped and
        delivered are staff's to record until a carrier can (V29).

      **Found in the live run and fixed.** A milestone planned for the 17th
      was shown to the buyer as planned for the 16th: the planned DAY, stored
      as midnight UTC, went through the instant formatter on OSI's clock.
      `formatCalendarDay` renders it in UTC; a regression test pins it.

      **Acceptance, as tests** (`milestones.test.ts`, `dossier.test.ts`):
      lateness derived from the planned day alone, late from the day after;
      a supplier records production and nothing else, staff everything, the
      buyer and a partner nothing; steps refused out of order, from the wrong
      status, twice, or before the contracts are signed; every milestone's
      transition is one the deal machine allows; the buyer is shown the date,
      the photo and which side recorded — not the person.

      *Verified live in dev* (the V25 dossier): as the supplier — two dates
      planned, the carrier's milestone refused (`forbidden`), a proof
      attached, production refused while the mandate was unsigned
      (`contracts_pending`); the buyer and OSI signed the mandate; a buyer
      recording → `forbidden`; staff shipping before production →
      `out_of_order`; the supplier started production with a note and a
      second proof → dossier `in_production`; a second time →
      `already_done`; re-planning it → `already_done`. Staff then recorded
      production finished, shipped (with a proof) and delivered on the
      parties' behalf → `shipping`, then `delivered`; planning after delivery
      → `closed`. The buyer's page: each step dated, « Enregistré par le
      fournisseur » / « par OSI pour le fournisseur », the proofs, and « en
      retard sur la date prévue » on the two steps done after their planned
      day. The carrier's page: four steps done, no note, no proof.

      **Not exercised live:** a milestone turning late on screen by the
      passage of a day (unit-tested: late from the day after); the forms
      through the page (the functions and routes were called from the page's
      session); a proof larger than 10 MB; the English page.
      **Not built:** undoing a milestone marked done by mistake; a
      notification when one is recorded.

      ~~**What it does.** The dossier moves after contracts are signed — today
      nothing moves it. Milestones with dates, and the evidence for each.
      **Schema.** `order_milestone` as P7 specified it (deal_id, kind, status,
      planned_at, completed_at, note, updated_by + name snapshot), plus
      `channel` (`portal | staff`) and proof documents by `document`.
      **Files.** `src/lib/milestone-fns.ts`; the dossier; the portal — the
      supplier updates production and attaches photos or reports; staff can do
      the same on their behalf. `transitionDeal` finally gets its callers:
      `contracting → in_production → shipping → delivered`. **Acceptance.** A
      supplier marks production started with a photo → the buyer sees it,
      dated, with who recorded it. A milestone past its planned date shows
      late without anyone marking it late. Staff can enter the same update for
      a supplier off the platform. **Gotcha.** This answers P7's open question
      — who updates milestones — with "the supplier, or staff for them".
      Lateness is **derived** from `planned_at`, never a stored flag and never
      a cron.~~

- [x] **V28 · Inspection and conformity — BUILT 2026-11-19** (migration
      **0066**, live since deploy #50). `inspection` added to `MILESTONES` (optional,
      the inspector's); `mayRecordMilestone` opened to a partner for the
      milestones of its role; `src/server/issues.ts` (`raiseIssue`,
      `settleIssue`); issue rules in `src/lib/dossier.ts` (`maySeeIssue`,
      `mayRaiseIssue`, `openIssues`); `raiseIssueFn` / `settleIssueFn`
      (workspace), `planHubMilestoneFn` / `completeHubMilestoneFn` /
      `raiseHubIssueFn` (partner); `/api/partner/milestone-proof`; an « Écarts
      et litiges » section and the partner's controls in `DossierRoom.tsx`.
      Table `deal_issue`; document kind `inspection`. 1006 tests.

      **How the task's "inspection case" was built.** Not as a case of the
      V22 kind (a request for a figure): as a **milestone** of the dossier,
      owned by the inspector that staff put on it (V25). "Staff open an
      inspection case" = staff add the inspection partner to the dossier,
      and may plan the date; "the inspector (or staff for them) files the
      report" = records the inspection and attaches the report; "a gap
      becomes an issue" = the inspector, or staff, raises one. One mechanism
      for every step of a dossier instead of a second one for inspections.

      **Decisions taken here, the owner's to confirm.**
      - **The supplier does not read an issue**, nor the inspector's note or
        report: what is found about its goods reaches it through OSI. The
        other reading — the supplier sees and answers issues itself — is one
        line in `maySeeIssue`.
      - **The supplier cannot raise an issue** (it writes to OSI).
      - **A disputed issue does not block closing**; only an open one does.
      - **Staff alone settle.** A buyer who disagrees with a resolution
        writes to OSI; there is no "reopen".
      - **The inspection waits for « Fin de production »** (steps are
        completed in order); an inspection during production is not modelled.

      **Found in the live run and fixed.** (1) An inspector could not see the
      report it had just uploaded: proofs were withheld from every partner.
      They follow `shared_with` now, one rule for every reader. (2) A
      milestone's note was shown to every non-partner — so a supplier would
      have read the inspector's note. It is read by staff, the buyer and the
      side whose work it is. Both pinned by tests.

      **A side effect on V27:** a proof is now shared with the buyer and the
      party whose work the milestone is (it was buyer + supplier for every
      milestone) — a bill of lading goes to the buyer and the carrier.

      *Verified live in dev* (a second dossier brought into production; a
      real inspector account created from an invitation): the inspector's
      page names the supplier and shows no price and no buyer; it planned
      the inspection, was refused the supplier's milestone (`forbidden`) and
      a proof on the carrier's (403), and the supplier's upload route (401);
      uploaded its report; completing was refused until production was
      finished (`out_of_order`), then recorded; raised a nonconformity. The
      **buyer** sees the issue « signalé par : Inspecteur », the inspection
      and the report (download 200), cannot settle (`forbidden`), raised a
      delay. **Staff** see who raised each, resolved one, disputed the
      other; a second settlement → `already_settled`.

      **Not exercised live:** the « Écarts et litiges » forms through the
      page (the functions were called from the page's session; the section
      itself was read on the buyer's page during V29's run — both issues,
      their side, their settlement);
      the supplier's page of that dossier (its supplier has no account —
      unit-tested); a closed dossier refusing an issue.
      **Not built:** reopening an issue; a notification when one is raised;
      blocking the close itself (V31 calls `openIssues`).

      ~~**What it does.** An inspection partner is asked, reports, and what
      does not conform is tracked to a resolution. **Schema.** `deal_issue` —
      `deal_id`, `kind` (`nonconformity | damage | shortfall | delay |
      other`), `raised_by` + role, `description`, `status` (`open | resolved |
      disputed`), `resolution`, timestamps. Document kind `inspection`.
      **Acceptance.** Staff open an inspection case; the inspector (or staff
      for them) files the report; a gap becomes an issue the buyer sees, and
      the dossier cannot be closed while one is `open`.~~

- [x] **V29 · Transport and customs — BUILT 2026-11-19** (no migration,
      live since deploy #50). `booking` and `customs_cleared` added to `MILESTONES`
      (both optional); `PAPERWORK` / `paperworkKind` in
      `src/lib/milestones.ts`; document kinds `packing_list`,
      `bill_of_lading`, `customs`, `insurance`; the three proof routes accept
      `documentKind`; a partner reader may hold SEVERAL parties on a dossier
      (`also`, `ownParties`, `partnerKindsOf`); the page names each document
      and asks what it is where a milestone produces more than one kind.
      1013 tests.

      **As built.** See README. No parallel status table: seven milestones,
      four of them the logistics partners'. No carrier or customs API — a
      document's kind is what its uploader says, within what the milestone
      produces.

      **The acceptance needed something the model did not have.** "A transit
      agent records a booking and a customs clearance": that is one person
      and TWO partners (`transport`, `customs` — a partner is a slot). A
      partner reader was matched to one party of a dossier; it is now matched
      to every party its account answers for, and reads and records as each.

      **Acceptance, as tests:** a carrier records booking, shipment and
      delivery and not the clearance; a broker the clearance; one account
      holding both roles gets the union of milestones, documents and facts,
      still without the buyer or the supplier; the optional steps never hold
      a later one back; a document's kind falls back to the milestone's
      default when it is not one the milestone produces.

      *Verified live in dev:* a `customs` partner created with the same
      contact as the transport one; **the invitation's "attach" path,
      exercised for the first time** — the link showed « Vous avez déjà un
      compte partenaire », one click, « C'est fait »; both partners put on a
      dossier in production. As that one account: both parties marked as its
      own, the value of the goods now among its facts; booking planned and
      recorded with an insurance certificate; clearance refused before
      shipment (`out_of_order`); shipment recorded with a bill of lading and
      a packing list → dossier `shipping`; a document sent as "customs" on
      the shipment was stored as a bill of lading; clearance recorded with
      its customs document; the inspector's milestone refused (`forbidden`).
      **The buyer's page** lists the seven steps, each « Enregistré par le
      transporteur » / « le courtier en douane », each document named
      (« Connaissement — … », « Document de douane — … »). **Staff recorded
      the delivery instead** → `delivered`, « Enregistré par OSI pour le
      transporteur ».

      **Found in the live run and fixed.** « Enregistré par le inspecteur »:
      the role was interpolated into a French sentence. One sentence per role
      now.

      **Not exercised live:** the document-kind select through the page's
      file picker; a broker that is NOT also the carrier (unit-tested); a
      packing list on « Fin de production ».
      **Limits.** Delivery is the carrier's milestone; under an incoterm
      where the buyer arranges its own transport nobody on the dossier is the
      carrier, and staff record it. A milestone's attached document can be
      re-labelled only by uploading it again.

      ~~**What it does.** Booking, transit and customs statuses from the
      logistics partners, with the paperwork each produces. **Schema.**
      Document kinds `packing_list`, `bill_of_lading`, `customs`, `insurance`.
      Statuses are `order_milestone` rows of the transport and customs kinds —
      no parallel status table. **Acceptance.** A transit agent records a
      booking and a customs clearance from the Partner Hub; the buyer follows
      them on the dossier; staff can record either one instead. **Gotcha.** No
      carrier or customs API. The `manual` provider is the whole integration
      until a partner contract says otherwise.~~

- [x] **V30 · The buyer confirms reception — BUILT 2026-11-19** (no
      migration, live since deploy #50). `src/lib/deal-fns.ts` (`confirmReceptionFn`);
      `src/server/reception.ts` (`confirmReception`); `mayConfirmReception`,
      `isSatisfaction` in `src/lib/dossier.ts`; a reception form and summary
      in `DossierRoom.tsx`. The four `deal` columns nothing wrote since P1 —
      `satisfaction`, `review_comment`, `reviewed_at`, `reviewed_by` — are
      written. 1019 tests.

      **As built.** `delivered → reviewed`, by the buyer alone. Discrepancies
      reported at reception become `deal_issue` rows raised by the buyer, in
      the same transaction that checks the dossier is still `delivered`; the
      reception is recorded whatever their number. See README.

      **Acceptance, as tests** (`dossier.test.ts`): the act is the buyer's on
      a delivered dossier and nobody else's — staff, supplier, partners
      refused; it waits for the delivery and happens once; a satisfaction is
      a whole number from 1 to 5; the review is shown to the buyer and staff
      and absent from the supplier's and the partners' pages.

      *Verified live in dev:* staff calling the function → `forbidden`, and
      the staff page offers no form; a satisfaction of 0 refused by the input
      check; another workspace's dossier → `not_found`; **as the buyer,
      through the page**: satisfaction 4, a comment, one discrepancy added
      and described → the page shows « Réception confirmée par le client le
      19 nov. 2026 · Satisfaction : 4 / 5 », the dossier is `reviewed`, the
      discrepancy is an open issue raised by the buyer; confirming again →
      `not_delivered`.

      **Not exercised live:** a workspace *viewer* (the `buyer` seat check is
      `requireWorkspaceRole`'s, used the same way elsewhere); two members
      confirming at once (the deal row is locked; not raced); the English
      page.
      **Not built:** changing a review once given; a notification to staff
      that a dossier awaits closing (the `status.reviewed` line is in the
      activity feed).

      ~~**What it does.** The buyer's act the `deal` table has been waiting
      for: `satisfaction`, `review_comment`, `reviewed_at` and `reviewed_by`
      exist and nothing writes them. **Files.** New `src/lib/deal-fns.ts` —
      `confirmReceptionFn({ dealId, satisfaction, comment, issues[] })`, buyer
      role, `delivered → reviewed`. The dossier. **Acceptance.** Only a
      `buyer` seat confirms. Reporting a discrepancy creates `deal_issue` rows
      and still records the reception. Staff cannot confirm for the buyer —
      the rule is two acts by two actors.~~

- [x] **V31 · Closure, and what the platform remembers — BUILT 2026-11-19**
      (migration **0067**, live since deploy #50). **This completes slice 5
      (V25–V31).** `src/lib/supplier-performance.ts` (pure: the facts of a
      deal, the aggregate, the adjustment and its reasons);
      `src/server/supplier-performance.ts` (`rememberDeal`,
      `performanceBySupplier`); `src/server/closure.ts` (`closeDeal`);
      `closeDealFn` in `deal-fns.ts`; `mayCloseDossier` and the staff-only
      `closing` in `src/lib/dossier.ts`; `scoreSupplier` reads
      `Scoreable.performance`; the shortlist breakdown shows the reasons; a
      close control on the staff page. Table `supplier_performance`.
      1044 tests.

      **As built.** See README: staff close a `reviewed` dossier with no open
      issue; the dossier's facts are written in the same transaction; KPI #1
      derives −5 per late deal (cap −15), ±2 per point of average
      satisfaction away from 3, −3 per disputed issue (cap −9).

      **Decisions taken here, the owner's to confirm.**
      - **The weights** above. They are constants of the platform, not part
        of a request's KPI profile: how much a late delivery costs is not
        something a buyer tunes per request.
      - **Only the supplier's OWN steps make it "late"** (production). A late
        delivery by the carrier is recorded (`delivered_late`) and held
        against nobody. So the acceptance's "two late deliveries" is read as
        "two dossiers the supplier was late on".
      - **The history is platform-wide**: one buyer's dossier informs every
        buyer's next search. No row names the buyer.
      - **Response time is stored and not scored yet** — a fact kept for the
        day a rule for it is decided.
      - **No history moves nothing** — a new supplier is neither rewarded nor
        penalised for having no closed deal.

      **Acceptance, as tests.** `matching.test.ts`: a supplier with two late
      deliveries scores exactly 10 below an identical one without, its
      breakdown carrying `{late, 2 deals, −10}`; nothing changes — not a
      field — for a supplier with no closed deal; a good history does not
      make an irrelevant supplier relevant. `supplier-performance.test.ts`:
      the facts, the aggregate, each weight and its cap. `dossier.test.ts`:
      closing is staff's, refused before the buyer's review whatever else is
      true (and `delivered → closed` is not a transition), refused with an
      open issue.

      *Verified live in dev:* the buyer closing → `forbidden`; staff closing
      with an issue open → `open_issues`, and the page says so; closing a
      delivered-but-unreviewed dossier → `not_reviewed`; the issue settled →
      the page offers « Clore le dossier »; **closed from the page** →
      `closed`, `closed_by` recorded, one `supplier_performance` row —
      satisfaction 4, 3 issues raised / 2 resolved / 1 disputed, no planned
      supplier step, no response time (the offer had no send date); closing
      again → `not_reviewed`; on the closed dossier a new issue →
      `forbidden`, a new thread → `closed`, no milestone recordable.

      **Not exercised live:** a search ranking a supplier that has a
      performance row (the scorer and the breakdown reader are unit-tested;
      no request was re-ranked in dev); the shortlist line « Historique sur
      les dossiers clos » on a page.
      **Not built:** reopening a closed dossier; showing a supplier's history
      on its own record page; scoring response time.

      ~~**What it does.** Staff close the dossier, and what happened is
      written back to the supplier graph so the next search is better
      informed. **Schema.** `supplier_performance` — one row per closed deal:
      `supplier_id`, `deal_id`, response time, on-time against planned
      milestones, satisfaction, issues raised and resolved. Append-only.
      **Files.** `closeDealFn` (staff, `reviewed → closed`, refused while an
      issue is open); `matching.ts` — KPI #1 reads the aggregate.
      **Acceptance.** A supplier with two late deliveries ranks lower on the
      next comparable request, and the breakdown from V05 says why. Closing
      over an unreviewed dossier stays illegal. **Gotcha.** This is the moat
      ADR-001 describes — facts nobody can scrape. Store the facts per deal
      and derive the score; a stored score cannot be re-weighted when the
      formula changes.~~

---

#### Slice 6 — Settlement (step 15) — 🔒 blocked on the legal opinion

**Nothing in this slice starts before Zack has answered** whether a partner
can remit OSI's fee without OSI being deemed to hold the commercial funds.
README §2c's rule stands: for anything financial, *do not build it yet*. The
tasks are written so the day the answer comes, the work is already cut.

- [ ] **V32 · The settlement record and the fee grid.** *Size L. Depends on:
      V01, V21, V25, **and the legal opinion**. Replaces P9.*

      **2026-12-28 — the fee grid is built ahead of the gate** (owner's list,
      priority 7; see "OSI's commission" under START HERE): brackets by
      transaction amount in `commission_bracket`, `fee.method` and
      `fee.base` as settings, the commission calculated on each dossier from
      the units staff confirm. It is not the `fee_rule` table sketched below
      (no fixed amount, triggering event or partner dimension), and there is
      still no `settlement`: that part waits for the opinion.

      **Schema.** `settlement` — `deal_id` (**unique: one settlement partner
      per dossier, never both**), `partner_id` (kind `settlement`),
      `status`, `goods_cents` + `currency`, `fee_bps` and `fee_cents`
      (**snapshots** — a later rate change never rewrites a dossier),
      `partner_fee_cents`, `partner_reference`, timestamps. `fee_rule` — the
      grid §8 asks for: fixed amount, percentage, threshold, currency,
      triggering event, partner; the 3 % is the row it ships with.

      **Acceptance.** Choosing escrow.com for a dossier makes Globex
      unavailable for it, at the database, not in the form. The buyer sees
      one amount, composed of the supplier's price and OSI's fee, and the
      partner's own fee beside it. Track-only: staff record what the partner
      reports.

      **Gotcha.** No table here holds a balance. OSI is never on the money
      path, and a ledger that looks like one is the first thing a regulator
      reads.

- [ ] **V33 · Settlement providers.** *Size L. Depends on: V32 and a signed
      partner agreement.* escrow.com and Globex as two implementations of the
      V21 adapter — `createCase`, `redirectUrl`, `receiveWebhook`. Behind a
      feature flag. The buyer is redirected to the partner; no card, account
      or wire detail ever reaches OSI.

- [ ] **V34 · The fee's supporting document.** *Size M. Depends on: V32.*
      *(2026-12-28: a numbered invoice exists — table `invoice`, PDF drawn
      from a frozen snapshot, issued by staff holding `finance`. Not yet
      stored as a `document`, not tied to a remittance, no tax.)*
      The *pièce justificative* for OSI's fee — a client-paid service fee
      carries tax and needs one, a partner revenue share would not (README
      §2c). Numbered, stored as a `document`, issued when the partner remits.

---

#### Order, and what each slice needs from the one before

```
V01 ─┬─────────────► V06 ─► V07 ─► V09 ─► V10 ─► V11 ─► V12 ─► V13
V02 ─┘                ▲                           └─► V14
V04 ─► V05 ───────────┘
V08 (anytime)

V03 ─► V15 ─► V16 ─► V17            needs slice 1 running
V18 ─► V19 ─► V20                   independent — any time
V03 ─► V21 ─► V22 ─► V23 · V22 ─► V24 (needs V09)
V13 ─► V25 ─► V26 · V27 ─► V28 · V29 · V30 ─► V31
V32 ─► V33 · V34                    🔒 legal
```

**Recommended order: slice 0 → 1 → 2 → 3 → 4 → 5, slice 6 when cleared.**
Slice 3 can move earlier at no cost; it touches the front of the funnel and
nothing after it.

**What "done" means for E13.** A buyer describes a need, validates the cahier
des charges, and receives a Decision Pack of up to five offers ranked on
landed cost, released by staff or by the platform; picks one; and the dossier
runs to closure with the supplier and the partners acting from their own
surfaces or through staff — with OSI never on the money path. Slices 0–5
deliver all of it except payment; slice 6 delivers payment.

**What Phase V does to Phase P's open tasks.** P7 → V27. P8's remainder →
V25 (deal and contract documents, versions) and the kinds added by V28–V29.
P9 → V32. P10 → V25. P11 → V31 for supplier performance; the « économies »
tile stays blocked on the same missing baseline price. G2 (supplier portal
access, deferred 2026-08-29) is decided: slice 2.

### Sequencing & dependencies

```
A1 → A2 → A3 → A4 (A8 discussion feeds A4 thresholds)
A5, A6, A7 ride along inside Phase A
B1 → B2 → B3/B5 → B6/B7 · B4 + real email need B9 · B8 anytime after B1
C1 needs A1-A3 · C2 needs C1 · C3/C4 independent of C1-C2 · C5 gates alibaba
MVP1 (E6 facilitation, E10 verification) interleaves freely — verification
feeds C3/C4 value (Recommandé requires Vérifié)
V01+V02 → V04 → V05 → V06 → V07 → V09 → V10 → V11 → V12 → V13 (slice 1)
V03 gates every external surface (V15-V17, V23) · V18-V20 independent
V32-V34 (settlement) wait on the legal opinion — full graph in Phase V
```

## Epics → tasks

### E0 — Dev foundations

- [x] Enable `database` (postgres:16) in both compose files: volume, healthcheck, `depends_on`
- [x] `DATABASE_URL` wiring — secrets in `.env.local`, never in committed `.env`
- [x] Drizzle + drizzle-kit: schema layout in `src/database/`, migration workflow, `npm run db:migrate` / `db:seed`
- [x] API route structure under TanStack Start (`/api/*` upload/download routes, zod on every server fn) — typed error envelope still ad-hoc
- [x] pg-boss bootstrap + worker entrypoint (`src/worker.ts`, separate compose service, same image) — jobs: criteria extraction + pipeline
- [x] Seed script: demo accounts per role (named after the role) + 6 demo dossiers for the buyer — suppliers arrive with E4

### E1 — Auth & user management

- [x] better-auth setup (email/password, argon2, httpOnly session cookie)
- [x] Signup flow → creates user + personal workspace (owner)
- [x] **Email verification + password reset** (E1, 2026-08-23 — full detail
      in README → "Email verification & password reset"). better-auth
      built-ins + the SendGrid adapter: `sendOnSignUp` verification with
      auto sign-in, resend button in Paramètres → Profil, reset via
      `/mot-de-passe-oublie` → email link → `/reinitialiser?token=`.
      ~~Enforcement deliberately OFF~~ → **ENFORCED at login since
      2026-08-28** (owner decision; `requireEmailVerification` +
      `sendOnSignIn`, dev opts out via `REQUIRE_EMAIL_VERIFICATION=false`).
      No-enumeration on the forgot form. Verified end to end in dev
      (MAIL_SILENT logs). **To send real mail in an env:** SENDGRID_API_KEY
      set, MAIL_SILENT absent, MAIL_FROM verified in SendGrid
- [x] Login/logout UI (new routes) — bilingual
- [x] Route guards: `/` public (anonymous = hero + value props; logged-in = personal
      dashboard); all other app routes require auth
- [x] **“Lancer l’analyse IA” auth gate**: anonymous click → preserve the typed draft →
      login/signup → the draft comes BACK IN THE FORM and the buyer presses
      the button (no retyping, but no automatic spend either — owner
      2026-08-29; drafts expire after 1 h)
- [x] User profile: name, locale (persist language server-side, sync with the existing toggle) — B5, 2026-08-23; password, 2FA and theme joined 2026-08-27
- [x] `platform_role` on users; guard helper — built as `effectivePlatformRole` + `effectiveHasPermission` (server, `src/server/workspace-guard.ts`) and `requirePlatformFeature` (routes, `src/lib/auth-guard.ts`); staff powers exist only inside the internal workspace
- [x] **Signup abuse controls** (2026-08-16) — before this, 12 consecutive POSTs
      to `/api/auth/sign-up/email` from one IP all returned 200, and every account
      creates a workspace that can spend API budget. Now: per-IP rate limits
      (3 signups/hour, 10 logins/5 min, 3 password resets/hour), a honeypot field,
      and rejection of disposable domains and plus-addressing. All rejections
      return one generic message so a script cannot learn which check it tripped
      (`src/lib/signup-guard.ts`). **In-memory storage — needs Redis before the
      web tier is replicated**
- [x] Quick-login facilitator on /login (Buyer/Manager/Accountant/Owner) — always in dev builds, elsewhere via runtime `SHOW_TEST_LOGIN=true` (on during the test phase; off before real users)
- [x] Shell session from router context (no stale "Se connecter" after sign-in/out)

### E2 — Workspaces, roles & tenancy

> The SaaS account model (Individual vs Enterprise, invitations, rights,
> managerial view) is specified in the README under **"Account model —
> Individual & Enterprise (SaaS)"** — **validated 2026-08-22**; its use cases
> and decisions are the specification for the tasks below and the Enterprise
> items in E12 (only Q4, enterprise pricing, remains open).

- [x] Workspace CRUD — create at signup (user-create hook, individual or enterprise), rename (`renameWorkspaceFn`, 2026-08-27), destroy/archive (`destroyWorkspace`, 2026-08-27 / 2026-09-12)
- [x] Memberships + role checks — B1: `requireMember` / `requireWorkspaceRole` in `src/server/workspace-guard.ts`, membership re-read per call
- [x] Tenancy scoping — every server fn reads the workspace from the session through `requireWorkspaceRole`; the only fn taking an organizationId from input is the staff-gated `assignPlanFn` (audited 2026-08-23, B2)
- [x] Invitations: send (email via SendGrid adapter), accept (`/invitation/$id`), revoke — B3, 2026-08-23
- [x] Team management UI in Paramètres → Utilisateurs (list, invite, change role, remove, transfer ownership) — B5/B7, 2026-08-23
- [x] **Audit log — BUILT 2026-08-27** (see ②i in Resume here: audit_log
      table + emitter + journal on /interne/utilisateurs, per org / per
      user)

### E3 — Requests core loop

- [x] `requests` CRUD + status state machine (guarded transitions in `src/lib/request-status.ts` + `src/server/requests.ts`, launchedAt/completedAt timestamps, request_event trail)
- [x] Hero prompt → creates request (sequence ids from 3000; draft→received + extraction job; a post-auth draft is RESTORED into the form, never auto-submitted — see the 2026-08-29 entry)
- [x] File upload endpoint + storage adapter (`/api/upload`, `/api/files/$id`, local volume behind S3-shaped `src/server/storage.ts`)
- [x] **Criteria at intake** — the pre-search AI analysis was **removed entirely (decided 2026-08-05)**: an ℹ️ info helper on the hero prompt guides buyers to structured input, and `src/server/parse-criteria.ts` parses criteria synchronously at creation (zero tokens). Requests go **straight to supplier search** — no pause, no `AI_PROMPT_ANALYSIS` flag. Legacy `analyzing` dossiers keep a manual launch button.
- [x] Criteria review/edit UI (add/remove/edit) — editable on the dossier until it closes
- [x] **Per-request AI chat** *(replaced 2026-11-18 by the clarification of V18 — same flag, still off; operations are proposed, no longer applied)* — behind `AI_CHAT` (default **false**: UI + transcripts hidden, server refuses; the hero prompt is the only AI-facing input): message → Claude with criteria context → optional criteria mutations applied (persisted in `request_message`)
- [x] Worker recovery sweep: requests stranded mid-pipeline (crash/lost enqueue) are re-adopted on boot + every 60s
- [x] Pipeline orchestrator job: `analyzing → searching → validating → report_ready` with progress events — **simulated stages (~10s each) until E4/E5 provide real search/matching**
- [x] Wire demandes list + detail pages to real data (drop mock) — `request` table (migration 0001), workspace-scoped queries; detail criteria/top-5/chat remain showcase until E3/E5
- [x] **Personal dashboard** (Accueil): real session user greeting, stats + "Vos dossiers
      récents" scoped to the logged-in user, per-role workspace visibility
- [x] Activity feed — **Activités récentes** on the dashboard (deploy #27, 2026-08-29): merged from `request_event` + `deal_event` + `contract_event` via `getRecentActivityFn`, no fourth store
- [x] **Structured request form as primary intake** — ✅ **BUILT 2026-08-26
      as Phase S task S2** (see the Phase S entry for the implementation
      facts). Original scoping below (owner decision
      2026-08-26 — context in ADR-001, the supplier-
      provisioning review: https://claude.ai/code/artifact/a537df29-e576-4725-b8de-661efd1d1438).
      Replace the free-text-only intake with a form: **category (required,
      from a new in-house taxonomy ~50–100 nodes, mapped behind the scenes
      to HS/NIC/SSIC codes)** · product name · spec chips (material,
      standards) · certifications multi-select · quantity + unit · target
      lead time · free-text details field for nuance. The form writes
      `request_criterion` rows directly — `createRequestFn` stays the single
      choke point; the regex parser is superseded wherever the form covers
      it. **Why it matters beyond UX:** the category field is the intake
      half of the taxonomy spine — it unlocks category→activity-code
      retrieval over the registry stores (prefilter v2, fixing the
      name-only prefilter gap at `src/server/sources/scope.ts:147`), makes
      the cache key honest, and makes coverage measurable per
      category × corridor. **Pre-launch, no conversion constraint** (no
      customers on dev or prod): build form-first now; the low-friction
      plain-language hero is a launch-time design task, and the form's
      fields will define exactly what that parser must extract. Dependency:
      the taxonomy (ADR-001 open question #2) — resolve it first.

### E4 — Supplier data platform

- [x] Supplier schema core (provenance, verification_status, confidence, risk — platform-global) — satellites (capabilities, certifications, contacts) still pending
- [ ] CSV/JSON import pipeline v1 — now an `import`-type **connector**; its
      audit rows are `source_run` (which absorbed the planned `import_runs`).
      Seed script stands in for now
- [ ] **Static data source with AI extraction** *(recorded 2026-09-14, owner:
      "permettre de charger des sources de données, l'AI se chargera de
      l'analyse pour extraire les données")*. Staff upload a file on
      `/interne/sources`; the AI reads it and produces `SourceCandidate` rows;
      the core persists them into that source's store like any connector.
      The file-fed seam already exists (`registry-qc`: `PUT /api/source-upload`,
      `SearchBrief.fileKey`, `meta.requiresFile`) and so does prose→rows
      extraction (`extractPhase` in `src/server/ai/research.ts`, cheap model,
      zod output). **Decide before coding:** one generic `import` source row or
      one row per upload (affects store wipe/ban granularity); which formats
      (CSV/XLSX/PDF — `.docx/.xlsx` are refused elsewhere because nothing reads
      them); the role — *discovery* (enters matching; must carry a description
      to clear the product gate) or *verification*; the cost ceiling per file
      (a 10k-row sheet through the cheap model is real money); and the
      confidence to stamp (AI-extracted rows sit under the 70-point ceiling).
- [x] **Job: AI research agent** (2026-08-16) — real web search per request, results persisted as `ai_researched` suppliers, `research_run` rows for the audit trail. Runs in the `searching` stage behind `AI_RESEARCH` (default **on**). Gateway: `src/server/ai/research.ts`; orchestration + persistence: `src/server/research.ts`
- [x] **Attachment reading** (2026-08-16) — buyer uploads are opened, not just stored: text/CSV decoded directly, PDF and images read by the model. Criteria parsed out of them with the same intake regexes, and the content feeds the search brief (`src/server/attachments.ts`)
- [x] Dedup / entity resolution v1 — normalized `name|COUNTRY` key on `supplier.dedup_key` with a **unique index**, so a repeat search cannot re-add a known company (`src/lib/supplier-key.ts`). **Merge tool in admin still pending**
- [x] Supplier directory UI wiring (list) — real data with match counts, plus a link back to the request whose research found each company (workspace-gated). Detail page + filters still pending
- [ ] Country risk reference table (seed data)
- [x] **Supplier cache — coverage check before research** (built 2026-08-22,
      `6ad0232`) — `evaluateStoreCoverage` scores the eligible pool before any
      research; store-hit / research paths, `research_run.fingerprint`,
      `supplier.last_researched_at` (90-day freshness), report says which path
      ran, store-only costs the same quota unit. Verified both paths in dev
- [x] **`data_source` catalogue** — table + `global_web` row seeded and
      consulted by the pipeline (2026-08-22); the `/interne/sources` admin
      screen (enable/disable, per-source store browser, health from
      `source_run`) shipped 2026-08-24 → C1 done
- [x] **Source connector architecture** (built 2026-08-22, `6ad0232`) —
      `src/server/sources/`: one contract (`collect(brief) →
      SourceCandidate[]`, pull-only, self-describing meta), registry keyed by
      `data_source.code`, per-source isolated failure recorded on
      `source_run`. Dedup/provenance/confidence applied by the platform core
      after collection, never inside a connector. `global_web` refactored in
      as connector #1 — adding any later source is one module + one row
- [ ] ~~**Next connectors** (roadmap): `registry-ca` ✅ → `alibaba` →
      `registry-us` → per demand~~ — **SUPERSEDED by ADR-001 (2026-08-26)**:
      no more registries are built for discovery; connector priority is
      demand-driven over **genuinely free sources only** (customs/BoL is
      CLOSED — no free route + the owner's no-paid-data constraint).
      Existing registry connectors + stores are retained as verification
      backends. The alibaba ToS/licensing gate still applies if a
      marketplace connector is ever wanted (marketplaces are
      discovery-role, and free-tier only).
- [ ] **`registry-us` — SPEC'D but DEPRIORITIZED by ADR-001** (registries
      are verification-role now; build it only when discovery demand
      surfaces US-verification volume — the spec below then applies
      unchanged, feeding a verification store instead of matching)
      (investigated 2026-08-25,
      full plan in README §9 → "registry-us investigation"): v1 = SAM.gov
      monthly public entity extract via the Extracts API (free personal key
      → `SAM_API_KEY`; autonomous static pull; NAICS code titles become the
      record description, so its records are matchable like registry-qc's).
      Prerequisite before coding: create the SAM.gov account/key and verify
      the key-based extract download works server-side; the registry-qc
      file-fed seam is the drop-in fallback if it doesn't. Seed disabled,
      warm, then decide enabling.
- [x] **`registry-qc` — BUILT 2026-08-25** (owner decision 2026-08-24 to
      proceed) as the first **FILE-FED static source**: the registry endpoint
      sits behind an anti-bot wall, so autonomous fetching is impossible —
      staff downloads the ZIP in their own browser and uploads it on the
      source's tab (`PUT /api/source-upload`, streamed to the uploads volume,
      never buffered; the run consumes then deletes the file). Connector
      parses `Entreprise.csv` (status `IM` only, **activity descriptions —
      the matching signal no other registry has**) joined with `Nom.csv` by
      NEQ (legal-type in-force name first, other in-force name as fallback,
      retired/anterior names and numbered shells skipped), UTF-8 with a
      windows-1252 fallback sniff, confidence 65. New seams built for it:
      `SearchBrief.fileKey`, `meta.requiresFile`, `putFileStream`, the
      upload control on the tab, error `file_required`. Migration 0015 seeds
      the row **disabled**. *Verified end to end in dev with a
      guide-conformant fixture ZIP through the real UI: 4 enterprises → 3
      records with accents + descriptions intact (deregistered excluded,
      numbered legal name replaced by its fallback, retired name replaced by
      the current one); upload deleted after the run.* **Real archive pulled
      2026-08-25** (staff flow exercised for real): **830 419 candidates →
      814 921 records in 65 s**, activity descriptions populated. Store
      warmed while disabled; upstream refreshes twice a month — re-download
      + re-upload on that cadence, idempotent. The tab carries the download
      link (`meta.downloadUrl`). **Why not autonomous:** the endpoint sits
      behind an anti-bot JS challenge (verified: server fetch → 403
      challenge page; automated browser → never released). We do not
      circumvent bot detection. The clean path to automation: ask the
      Registraire (guide contact `groupe.pilotage@req.gouv.qc.ca`) for a
      machine endpoint or IP exemption — the connector then flips to
      autonomous with the parsing unchanged.
- [x] **`registry-sg` — BUILT 2026-08-25/26** (Asia wave): AUTONOMOUS static
      source over data.gov.sg's open datastore (no key, no account) — the
      ACRA corporate-entities collection, 27 datasets paged at 1000
      rows/page with a server-side LIVE-status filter and a `fields`
      selection (full rows carry 50+ columns). Every record has its
      **primary SSIC activity code + description** → matchable records,
      like registry-qc. Retries with backoff on every call (~600 sequential
      requests make transient blips a certainty — the first attempt died on
      one), per-dataset progress logs, confidence 65. Seeded disabled
      (migration 0016). *First real pull ran in dev at commit time —
      dataset-by-dataset totals matching the probes (16 031 live in
      "others", 115k+ through 6/27); final store count in the source tab.*
- [x] **`registry-jp` — BUILT 2026-08-25/26** (Asia wave): FILE-FED static
      source (the NTA download is a per-session CSRF-token form POST —
      probed; `downloadUrl` on the tab points at the 全件データ page). Staff
      uploads the Unicode CSV ZIPs chunk by chunk — each pull is an
      idempotent partial sync that accumulates. Parses the NTA's HEADERLESS
      30-column format: keeps latest (col 24), open (col 19 empty),
      displayed (col 30 ≠ 1), non-government (kind ≠ 101/201) rows; name =
      official English name when present, else the registered kanji name.
      No activity data → confidence 60, name-only like registry-ca.
      **Prerequisite fixed in `src/lib/supplier-key.ts`: the dedup tokenizer
      is Unicode-aware now — the old `[^a-z0-9]` class reduced kanji names
      to empty keys and every Japanese company would have been silently
      dropped (unit-tested).** *Fixture verified through the real UI: 2 of
      5 rows kept — the active kanji corp and the English-named one; closed,
      non-latest and government rows excluded.*
- [ ] **`registry-in` — BUILT 2026-08-26, first pull PENDING a free key**:
      AUTONOMOUS static source over data.gov.in's consolidated MCA resource
      ("RoC-wise Company Master Data", 3.67M rows, updated 2026-07 — probed:
      **2 597 823 Active companies**, every record with an NIC code +
      industrial-classification text → matchable records). Pages the API
      with a server-side Active filter, retries/backoff, progress logs;
      confidence 65. **Prerequisite: `DATA_GOV_IN_API_KEY` in `.env`** —
      free signup at data.gov.in; the public sample key is capped at 10
      rows/page and rate-limited (smoke run failed cleanly with HTTP 429 —
      the error path is verified end to end: retries fired, run failed
      clean, error surfaced on the tab). `REGISTRY_IN_PAGE_SIZE` /
      `REGISTRY_IN_MAX_PAGES` env knobs exist for tuning/smoke. Migration
      0017 seeds the row disabled. Full-pull verification happens when the
      key lands (expect ~2.6M records, ~30-45 min).
- [x] **`supplier_source` memberships + bans** — schema + persistence built
      2026-08-22 (uq pair, payload, first/last_seen, upserts on every
      collection, bans sticky across re-collection via the dedup key; banned
      memberships never resurrected, matcher skips global bans). The staff
      ban/unban surfaces (per-source + global, mandatory reason, who/when
      trail) shipped 2026-08-24 in `/interne/sources` → C1 done
- [x] **`source_run` audit + "Mettre à jour" trigger** — table built and
      written on every request-triggered collection (2026-08-22); the
      admin-triggered refresh (`trigger=admin`, category + optional country
      scope, `triggered_by`, rides the research queue) shipped 2026-08-24
      from `/interne/sources` → C1 done
- [x] **Store-first thresholds + cross-source order settled (= A8,
      2026-08-22)** — see the Phase A entry above and the README flow section
      for the decisions; the token-matching defects were fixed in the matcher
      (numeric-token guard + aliases) rather than by moving thresholds.
      Numbers stay env-tunable for re-tuning against real prod usage

### E5 — Matching & scoring

- [ ] **Define the 32 compatibility criteria** (product workshop — weights per category)
- [x] **Matching v1 — criteria-aware** (2026-08-16). v0 never read the criteria at all (confidence + verification + risk + a hash jitter), so a supplier that genuinely matched could rank below one that did not. v1 scores each criterion against the supplier's own text: `10 base + 55×coverage + 20×confidence/100 + verification(12/5/0/−25) − risk(0/4/10)`, required criteria weighted ×2, ties broken deterministically. `sourcing_rules` still unused (E11)
- [x] Compatibility score: weighted per-criterion, **breakdown persisted in `match.score_breakdown` jsonb** — which criteria matched, which were unverifiable, how each modifier landed
- [x] **Numeric criteria are scored as `unverifiable`, not as misses** (`UNVERIFIABLE_CATEGORIES` in `src/server/matching.ts`) — pressure/flow/quantity/lead_time cannot be checked against a one-line supplier description, so they are excluded from the denominator rather than penalising every supplier equally. They become checkable once `supplier_capabilities` / `supplier_certifications` exist
- [ ] Confidence score: provenance + profile completeness + verification
- [ ] Risk level: country risk + data flags (v1 heuristic)
- [x] Top-5 persistence in `match` + ranking; "N fournisseurs analysés" is real (matches.created event)
- [ ] Comparison view wiring ("Comparer" side-by-side)
- [ ] **Band + tier ordering** (validated 2026-08-22, README → visibility
      tiers) — 5-point score bands; within a band Recommandé > Vérifié > none;
      Recommandé adds zero score points (Vérifié keeps its +12); band and tier
      recorded in `score_breakdown`; one-line disclosure in the report

### E6 — Facilitation (engagements) · the OSI moment

> **⚠️ SUPERSEDED 2026-08-29 — the gate is discharged and the design below is
> RETIRED.** The owner's portal brief brought its own process; the decision
> record is [ADR-001 Part II](README.md#adr-001-part-ii) and the
> plan is **Phase P** above. There is no `engagement` entity, no "Engager"
> button, no ops queue, no "connected" state — a **soumission (quote)** is the
> unit of facilitation, and accepting one opens the `deal`. The unchecked
> tasks below are kept only to show what was replaced; do not build them.

- [x] Ops list view on `/interne/facilitation`: all buyer dossiers + Vue globale/Mes données tabs (engagement queue below still pending)
- [ ] Engagement creation from a match (buyer clicks "Engager" on a Top-5 supplier)
- [ ] Status machine + `engagement_events` timeline
- [ ] Ops queue in admin: list, assign to ops user, transition statuses, add notes
- [ ] Buyer-side status panel on request detail ("OSI is connecting you…")
- [ ] Notifications on every transition (buyer + assigned ops)

### E7 — Report generation

- [x] Report data assembly (2026-08-16) — `/demandes/$id/rapport`: the need in the buyer's own words, criteria applied, ranked suppliers with scores/risk, and a methodology section citing the research pass
- [x] "Voir le rapport" button wiring + download — the button now opens the report; **Télécharger en PDF** uses the browser's own print-to-PDF (print stylesheet in `src/styles.css`, chrome hidden via `print:hidden`)
- [ ] **Server-rendered PDF stored as a `documents` row** — needs the `documents` table (unbuilt) and Playwright/Chromium in the image. The route is the seam that feeds it; browser print covers the need until then

### E8 — Transactions (tracking only)

> **⚠️ SUPERSEDED 2026-08-29 by ADR-001 Part II.** There is no standalone
> `transaction`: the `deal` opened by an accepted quote IS the dossier, and
> milestones, documents and payments hang from it as **P7 · commandes**,
> **P8 · documents** and **P9 · paiements** in Phase P above. The tasks below
> are kept only to show what was replaced; do not build them.

- [ ] Create transaction from a `connected` engagement (ops action)
- [ ] Milestones CRUD — manual updates by ops, manufacturing progress %
- [ ] Buyer timeline UI wiring (page exists) + linked documents

### E9 — Notifications

- [x] **`notification` table + API** (2026-08-23) — one row per recipient;
      `type` + `params` rendered client-side via i18n (same pattern as
      request_event, so language switches re-render history), `link` for
      navigation, `read_at`. `getNotificationsFn` (latest 20 + unread count),
      `markNotificationsReadFn` (one or all). Emitter: `src/server/notify.ts`
      — the ONE door; failure-tolerant (a notification must never break the
      action that caused it); optional localized email through the mail
      adapter
- [x] **Bell made real** (2026-08-23) — `NotificationBell.tsx`: gold dot
      only when unread > 0 (hardcoded dot removed), dropdown lists latest 20,
      click marks read + navigates the link, "Tout marquer comme lu". Fetch
      on mount + on open; no realtime until the product needs it
- [x] **Bell alerts** (2026-09-14, owner request) — count badge on the icon
      ("9+" past nine) and in the tab title; 30 s poll of the unread count
      while visible + refetch on return to the tab (`getUnreadCountFn`);
      WebAudio chime when the count rises; per-browser mute in the menu.
      Details in "Staff get told when a buyer asks for quotes" above
- [x] Email sender + FR/EN templates — verification & reset (E1),
      invitations (B3), **report-ready** (2026-08-23: in-app + email from the
      worker on the report_ready transition). Phase P emitters live since
      2026-08-29: `quote_received` (buyer), `contract_to_sign` and
      `contract_signed`; **staff alert on `quotes.requested`** (2026-09-07,
      `notifyStaff` keyed on the `deals` permission, one mail per action).
      Six registered types, all labelled in bell AND prefs panel
      (`notification-types.test.ts` enforces it)

### E10 — Admin backoffice (`/admin`, staff-gated)

- [x] **Platform user management `/interne/utilisateurs`** (2026-08-23, own
      nav entry) — every account with platform-role badge, email-verified
      mark, workspace, **plan assignment** (moved here from the Abonnements
      screen: people are managed user-centric; Abonnements only edits what
      plans grant), 24h + lifetime usage (the Free-trial counter), signup
      date. Gated by the new `users` platform feature (owner + manager)
- [x] Layout + staff guard — every `/interne/*` route calls `requirePlatformFeature(session, key)` in `beforeLoad`; the INTERNE nav block greys ungranted entries; server fns re-check with `effectiveHasPermission`
- [ ] ~~Facilitation queue (E6 surface)~~ — SUPERSEDED: `/interne/facilitation` was deleted 2026-09-12 (deploy #32); the ops queue is `/soumissions` (Vue globale) + the pending-dossiers block on `/contrats`
- [x] **Verification workflow — BUILT 2026-08-26 (ADR-001 S5b/S5c)**:
      evidence-derived tiers + the `/interne/verification` review screen
      (battery evidence, sanctions alerts, Vérifier/Retirer via
      `human_review` rows). Supplier search/edit + merge duplicates still
      pending
- [x] ~~Import runs: trigger, monitor, error report~~ — delivered as `/interne/sources` (C1, 2026-08-24): "Mettre à jour" trigger, `source_run` health column, error surfaced on the tab; the Imports nav entry itself was removed 2026-08-26
- [ ] Ops dashboard: counts (pending quotes, pending verifications, active requests)
- [ ] **Customs-agent / freight-forwarder staff role** *(recorded 2026-09-14,
      owner: "ajouter un employé agent des douanes / transitaire, qui gère la
      partie logistique")*. Phase R makes this cheap to *create* — a row in
      `platform_role` from Rôles & accès, with `deals` and later the P7
      milestone keys granted — but the role has nothing to drive until **P7
      commandes** exists. The logistics steps (dépôt · production · inspection
      · transport · douanes · livraison) are to be analysed and the features
      decided later; whatever lands must answer README §9 question 3 (who
      updates milestones). Update the docs when that analysis happens.
- [ ] **`supplier_partner` table + `/interne/partenaires`** (validated
      2026-08-22, README → visibility tiers) — grant/renew/suspend Recommandé
      (`paid` or `granted`, time-boxed, `granted_by` trail); requires Vérifié;
      read-time expiry. **The seam for the future supplier-side space** —
      `claimed_by_user_id`, supplier logins and partner dashboards attach here
- [ ] Supplier badges in dossier + report UI — none / ✓ Vérifié / ★ Recommandé
      (absence of a badge stays neutral — no "unverified" mention)

### E12 — Plans & quotas

- [x] **`plan` / `subscription` tables** (2026-08-16) — limits are rows, editable
      at runtime; seeded in a migration since prod never runs `db:seed`
- [x] **Daily request quota** — enforced in `createRequestFn` before the insert,
      counted over a rolling 24h window from `request` rows (no counter column).
      The refusal is surfaced as a prominent warning alert on the hero prompt
      (amber border, icon, title — was a quiet grey line; flagged too subtle
      2026-08-20), typed text still preserved
- [x] **Per-plan overrides** — `suppliers_returned` and `model_tier` come from the
      plan, falling back to the env values when a workspace has no subscription
      *(2026-11-18: this was written and never true — `resolvePlan` returned
      both, and nothing in the pipeline read either. `model_tier` is fixed:
      the search brief carries it and `searchModelFor` picks the model and its
      search tool; 5 tests. **`suppliers_returned` is still not read** — the
      Top-N is the env's `SUPPLIERS_RETURNED` for everyone, while Paramètres
      shows the plan's number. Not exercised: a real search on `balanced` or
      `best` — dev's plans are all `cheap`, so the fix changes nothing there
      and a paid run would not have told the tiers apart.)*
- [x] **Manager screen** `/interne/plans` — edit limits with validation and a live
      cost estimate (requests/day is a cost commitment; a form that hides the money
      is a footgun), assign plans to workspaces, `updated_by` trail
- [x] **Soumissions are a paid feature** (owner, 2026-09-14; migration 0044,
      `plan.quotes_enabled`): Pro for an individual account, Business or
      Enterprise for an organisation; `free` and `org_trial` only allow
      requests. Enforced in `requestQuotesFn` (`plan_required`, before any
      row is touched); the dossier replaces the checkboxes with the reason and
      a "Changer de forfait" link; Paramètres → Abonnement states it; the
      Abonnements screen has the switch per plan. Env fallback (no
      subscription) says true, like every other fallback. Answers the
      record's open question 2 — the deal layer IS a plan dimension.
- [ ] **Billing provider** (Stripe or equivalent) — plans work without it; the
      provider columns stay null until it lands
- [x] **New workspaces land on Free** (2026-08-17) — the seeding migration only
      covered workspaces that existed when it ran, so every account created
      afterwards had no subscription, fell through to the env fallback, and got an
      **unlimited** daily quota. Now assigned in better-auth's user-create hook, so
      it covers social sign-up too
- [x] **Free-tier integrity** — signup creates a personal workspace, so one person
      with several emails gets several free allowances. Rate limits and
      disposable-domain blocks slow this; **email verification enforced at
      login (2026-08-28)** closes it — a trial now costs a real inbox
- [x] **Google sign-in — live on prod** (2026-08-17), verified by a real signup
      that arrived with `email_verified = true`, a provisioned workspace and the
      Free plan. **Production only**: the credentials are deliberately absent in
      dev, where the button would fail with `redirect_uri_mismatch`. The email
      signup guards do **not** apply to the social route, and account linking is
      left on better-auth's default (an email/password user clicking Google with
      the same address will likely be refused rather than linked — undecided)
- [ ] AI chat as a plan feature — postponed until the chat is exercised
- [ ] **Staff workspaces land on Free** — the user-create hook assigns Free to
      every new workspace, and granting `platform_role` later (SQL) does not
      touch the plan, so a staff member's personal workspace stays quota-bound.
      Bitten 2026-08-20: the platform owner's own workspace was on Free (1/day)
      until moved to `internal` by hand. Either auto-move workspaces to
      `internal` when a platform role is granted, or exempt employees in
      `checkRequestQuota`
- [ ] **Subscription flow for buyers** (requested 2026-08-20) — 🟡 the
      read-only half shipped as Paramètres → **Abonnement** (B5, 2026-08-23:
      plan, limits, usage bars, "Contactez-nous" CTA). Self-service
      upgrade/downgrade waits for the billing provider
- [x] **Enterprise plan** (requested 2026-08-20) — the `enterprise` row (B8,
      100/day · 20 suppliers · custom seats · pooled) plus `org_trial`
      (2026-08-26) for self-serve organisation signups; the managerial view is
      the Utilisateurs panel (B6). Pricing per seat vs flat stays the open Q4
- [x] **Per-user quota on the Free plan** (requested 2026-08-20) — B8:
      `plan.quota_scope` (`user` | `workspace`); individual plans count
      `request.created_by`, organisation plans pool the workspace. Original
      reasoning kept below. — today the
      quota counts `request` rows per *workspace*. That is the right unit for
      paid team plans, but on Free it should bind per *user* so that limits
      follow the person. Mostly equivalent today (signup = personal workspace,
      one member) but it closes the gap once invitations (E2) let several users
      share a workspace — and it is the right base for the Enterprise
      distinction above: Free limits the user, Enterprise pools the team.
      Implementation seam: `createRequestFn` already knows the caller; count on
      `request.created_by` instead of `organization_id` when the plan says so
      (add a `quota_scope` column to `plan`: `workspace` | `user`)

### E11 — Settings

- [x] Profile + language (server-persisted) — B5, 2026-08-23
- [x] **Abonnement panel** — B5, 2026-08-23: active workspace's plan, limits, live usage vs
      quota, upgrade CTA ("Contactez-nous" until billing; self-service after
      Stripe). Buyer-facing read-only mirror of `/interne/plans` (README →
      account model UC-9)
- [x] **Utilisateurs view** (enterprise, owner-gated; hidden on individual workspaces since 2026-08-27) — B5/B6, 2026-08-23: members + roles,
      invite, change rights, remove, transfer ownership, pending invitations (README →
      account model UC-10; the surface for the E2 flows)
- [x] **Sourcing preferences UI** (`sourcing_rules`, B5 2026-08-23; discovery sources only since S5a 2026-08-26) —
      per-workspace: **activate** available data sources once (requests never
      specify a source afterwards — effective set = platform-enabled ∩
      workspace-activated) and supplier country origin (global / country list
      / local). Editable by workspace owner/admin; consumed by the pipeline
      (which connectors run) and the matcher (hard filter, not a down-score)
      — E4/E5
- [x] Notification preferences — Paramètres → Notifications, 2026-08-26 (`notification_pref`, gates only `notify.ts`; transactional mail never silenceable)

### Growth — acquisition & onboarding *(new 2026-09-14; nothing built)*

- [ ] **Vendeur / rabatteur programme** *(recorded 2026-09-14, owner: "option
      vendeur, possibilité de rabatteur de buyers vers notre plateforme,
      employés indépendants qui prennent une commission des deals des
      entreprises qu'ils auront envoyées; on pourra ajouter un code
      représentant")*. Shape to design: a `representative` entity (independent,
      not staff — no platform powers), a **representative code** captured at
      signup and stored on the workspace, a commission rule computed from the
      `deal` (amount snapshot already exists; the payout itself is track-only
      like every other money here), and a staff view of which customers each
      representative brought. Touches signup, `organization`, E12 and P9.
      **Not started; task to be specified later with the owner.**
- [ ] **Promotion / onboarding video** for buyers — how to use the platform.
      *(recorded 2026-09-14, "to be done later".)* Where it lives (landing
      hero, `/demandes` empty state, both) is a product call; nothing in code
      until the video exists.

### Cross-cutting (throughout)

- [x] Audit log on all mutations of money/status/membership — the journal (2026-08-27) covers account/workspace/member/plan/source actions; the commercial spine (quotes, deals, contracts, signatures) joined in deploy #33 (2026-09-12); sign-ins in #34
- [ ] Error monitoring hook (server logs first)
- [ ] Postgres backup cron on the VM (`pg_dump` → dated dumps)
- [ ] Security pass before exposing beyond LAN (rate limits, headers, TLS/reverse-proxy)

---

## Suggested execution order

```
E0 → E1 → E2         (foundations: ~the "login and persist" milestone)
E3 → E4 → E5         (the core loop: request → research → Top 5)
E6 → E7              (facilitation + report = MVP1 demo-able)
E10 in parallel from E4 (admin grows with supplier data)
E8, E9, E11          (execution & comfort)
E13 = Phase V        (slices 0 → 1 → 2 → 3 → 4 → 5; slice 6 after legal)
```

**MVP1 = E0–E7 + E10.** Definition of done — **restated by ADR-002
(2026-08-29)**: a real buyer signs up, submits a real need, gets a real Top-N,
OSI solicits quotes, the buyer accepts one, the required contracts are signed by
every mandatory party, and the commande is tracked to delivery.

## Open items

- The 32 criteria list (E5 task — needs a product session)
- External data sources & licensing for imports (E4)
- ~~Web-search provider for the research agent~~ — **decided 2026-08-16: none needed.** Claude's server-side `web_search` tool runs the search inside the existing API call, so there is no second vendor, key or bill. It is called only from `src/server/ai/research.ts`, so a Tavily/Brave adapter can replace it without touching domain code (INFRA principle 4)
- ~~Email provider choice~~ — **decided 2026-08-23: SendGrid** (see B9)
- ~~When to put a reverse proxy + TLS in front of prod~~ — **done: Cloudflare Tunnel** (`cloudflared` → traefik on the VM, shared infra) terminates TLS on osi-solutions.com; the app container is never internet-exposed (README §6)
