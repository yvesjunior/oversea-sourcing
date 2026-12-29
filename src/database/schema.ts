import { sql } from "drizzle-orm";
import {
  doublePrecision,
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgSequence,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
// Type-only, so erased at compile time: the schema still pulls in no runtime
// code from src/lib.
import type { PackOfferSnapshot } from "@/lib/decision-pack";
import type { FxRate } from "@/lib/landed-cost";
import type { MilestoneKind } from "@/lib/milestones";
import type { KpiProfileSource, KpiProfileWeights } from "@/lib/kpi-profile";
import type { EnrichmentKind } from "@/lib/partner-case";
import type { PartnerKind, PartnerProvider } from "@/lib/partners";
import type { SpecContent } from "@/lib/request-spec";
import type { ReleaseMode } from "@/lib/platform-settings";
import type { InvoiceSnapshot } from "@/lib/commission";

// ─────────────────────────────────────────────────────────────────────────────
// Identity & tenancy — better-auth core tables + organization plugin.
// "organization" IS the OSI workspace (see BACKLOG.md). Members carry the
// workspace role (buyer companies): owner | buyer | viewer — "admin" stays
// schema-valid but unused (owner/admin merged 2026-08-23; owner manages
// account AND team).
// user.platformRole is for OSI *employees* (admin backoffice):
//   user (default — not an employee) | owner | manager | accountant
// ─────────────────────────────────────────────────────────────────────────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  // OSI custom fields
  locale: text("locale").notNull().default("fr"),
  platformRole: text("platform_role").notNull().default("user"),
  /** Signup intent (owner decision 2026-08-26): the account type chosen at
   *  signup — 'individual' | 'organization'. Consumed once by the
   *  user-create hook to provision the right workspace; kept as audit. */
  /** `AccountType` (src/lib/account-types.ts). `individual` and
   *  `organization` are WORKSPACE accounts — customers. `supplier` and
   *  `partner` are EXTERNAL accounts (V03): no workspace, no plan, their own
   *  surface and guard. Set at creation, never changed. */
  accountType: text("account_type").notNull().default("individual"),
  /** Company name typed at an organisation signup (becomes the workspace
   *  name; kept as audit). */
  companyName: text("company_name"),
  /** 2FA (E1, 2026-08-27) — flipped by the better-auth twoFactor plugin
   *  only (enable → verify TOTP → true; disable → false). */
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  /** Personal accent theme (owner request 2026-08-27) — a key of THEMES in
   *  src/lib/themes.ts; "gold" is the product default. */
  themeColor: text("theme_color").notNull().default("gold"),
  /** Which of the two DESIGNS this person uses — `light` (the original) or
   *  `dark` (the portal brief's noir/anthracite identity). Owner decision
   *  2026-08-29: both are kept and the user switches between them. Follows
   *  the account across devices; the `osi-design` cookie is what each browser
   *  sends so the SERVER can render it (see src/lib/themes.ts). */
  design: text("design").notNull().default("light"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/** better-auth twoFactor plugin storage (E1, 2026-08-27): one row per user
 *  with 2FA set up — the TOTP secret and hashed backup codes. Never read by
 *  app code; the plugin owns it entirely. */
export const twoFactor = pgTable("two_factor", {
  id: text("id").primaryKey(),
  secret: text("secret").notNull(),
  backupCodes: text("backup_codes").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  verified: boolean("verified").notNull().default(true),
  failedVerificationCount: integer("failed_verification_count").notNull().default(0),
  lockedUntil: timestamp("locked_until"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  // organization plugin: the workspace the user is currently acting in
  activeOrganizationId: text("active_organization_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ── Workspaces (better-auth organization plugin) ─────────────────────────────

/** Account model made explicit (owner, 2026-08-26):
 *  - `internal`   — the one staff workspace, "Oversea Sourcing Intelligence"
 *                   (every platform staff member belongs to it)
 *  - `individual` — a buyer's personal workspace (created at signup)
 *  - `enterprise` — a buyer company's shared workspace */
export const ORGANIZATION_TYPES = ["internal", "individual", "enterprise"] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const organization = pgTable("organization", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").unique(),
  type: text("type").$type<OrganizationType>().notNull().default("individual"),
  logo: text("logo"),
  metadata: text("metadata"),
  /**
   * Archived instead of destroyed (owner, 2026-09-12) — set when the owner
   * asks to delete a workspace that carries FINANCIAL activity.
   *
   * Deleting an organisation cascades fifteen tables, and among them are the
   * contract, its parties and its event trail — which is to say the signature
   * evidence on a mandate OSI ITSELF signed. ADR Part II §4 states that
   * evidence is "never purged, never FK-cascaded away"; before this column
   * that was simply untrue, and one Danger Zone confirmation away.
   *
   * So a workspace with a contract or a deal is never hard-deleted. The
   * archive is the deletion: it disappears from the product, the data stays,
   * and the owner can bring it back by signing in. A workspace with no
   * financial trace — an abandoned signup, which is most of them — is still
   * erased outright, because there is nothing there to keep.
   */
  archivedAt: timestamp("archived_at"),
  archivedBy: text("archived_by"),
  archivedByName: text("archived_by_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const member = pgTable("member", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  // owner | buyer | viewer ("admin" schema-valid but unused since 2026-08-23)
  role: text("role").notNull().default("buyer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Requests (demandes) — the core loop (BACKLOG.md E3) ─────────────────

/** Display ids for requests ("#3000", "#3001", …) — seed uses 2536-2541, so no collision. */
export const requestIdSeq = pgSequence("request_id_seq", { startWith: "3000" });

export const REQUEST_STATUSES = [
  "draft",
  /** The buyer is reading the cahier des charges and has not approved it yet
   *  (Phase V · V20). A RESTING state: nothing is searched, and nothing moves
   *  until the buyer validates. Entered at creation while the platform
   *  setting `flow.spec_validation` is on. */
  "spec_review",
  "received",
  "analyzing",
  "searching",
  "validating",
  // ── the V6 parcours (Phase V · V04, 2026-11-14) ──────────────────────────
  // The stretch between "candidates found" and "the buyer has something to
  // decide on". Three RESTING states — none moves on its own, so none is
  // swept or polled — and one new ending. The machine, the two flows and what
  // each state shows live in src/lib/request-status.ts.
  /** KPI #1 has ranked the candidates; staff confirm who is asked. */
  "shortlisted",
  /** An RFQ round is open: suppliers have been written to and a clock runs. */
  "soliciting",
  /** The round closed; staff decide — approve, correct, relaunch, refuse. */
  "pack_review",
  /**
   * On the report flow: the Top-N report is ready (what it has always meant).
   * On the pack flow: the Decision Pack has been released to the buyer.
   * The name is kept because renaming it is a migration across every reader
   * for no change in behaviour.
   */
  "report_ready",
  /**
   * Terminal: staff refused to send a pack. Neither `report_ready` — the buyer
   * received nothing — nor `cancelled`, which means the BUYER withdrew. The
   * reason and its author are stored by the task that writes them (V11).
   */
  "unfulfilled",
  "closed",
  "cancelled",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const request = pgTable(
  "request",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Nullable since 2026-08-26 (UC-6 re-interpreted): removal from your
     *  only workspace DELETES the account, but the tenant keeps the work —
     *  a deleted creator leaves null, displayed as "utilisateur supprimé". */
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    /** Attribution snapshot taken at creation — the display fallback once
     *  the creator's account is gone ("Créé par …" must survive UC-6). */
    createdByName: text("created_by_name"),
    title: text("title").notNull(),
    descriptionRaw: text("description_raw").notNull().default(""),
    /** Taxonomy node id (src/lib/taxonomy.ts) — ADR-001 S2: the structured
     *  form makes the category explicit; null = legacy/free-text intake.
     *  The cache/coverage key of the demand-pull design. */
    categoryId: text("category_id"),
    status: text("status").$type<RequestStatus>().notNull().default("draft"),
    locale: text("locale").notNull().default("fr"),
    /** Per-request supplier origin (owner 2026-08-29). NULL = fall back to the
     *  workspace's `sourcing_rules` (itself worldwide unless the workspace
     *  restricted it), so leaving the field empty means "monde entier" for
     *  everyone who has not set a policy — and a workspace that deliberately
     *  restricted itself is not silently widened by an empty form field.
     *  A non-empty list overrides for THIS request only: a buyer sourcing in
     *  Europe today and Asia tomorrow should not have to edit Settings. */
    countryCodes: jsonb("country_codes").$type<string[]>(),
    // Denormalized display cache — source of truth becomes `matches` at E5.
    compatibilityScore: integer("compatibility_score"),
    launchedAt: timestamp("launched_at"),
    completedAt: timestamp("completed_at"),
    /** The buyer's approval of the specification (V20): when, who — with the
     *  name as it was, which survives the account — and exactly WHICH
     *  versions of the spec and of the KPI profile they had in front of them.
     *  All null on a request launched without the validation step (the
     *  setting off, or before the step existed). */
    validatedAt: timestamp("validated_at"),
    validatedBy: text("validated_by").references(() => user.id, { onDelete: "set null" }),
    validatedByName: text("validated_by_name"),
    validatedSpecVersion: integer("validated_spec_version"),
    validatedProfileVersion: integer("validated_profile_version"),
    /**
     * Why staff refused to send a Decision Pack (Phase V · V11) — set
     * together, by `refusePack`, when the request goes `unfulfilled`. The
     * reason is REQUIRED and is shown to the buyer: a request that ends with
     * nothing owes them the why. On the request and not only on the pack,
     * because this is the request's own ending and the dossier reads it
     * without knowing packs exist.
     */
    unfulfilledReason: text("unfulfilled_reason"),
    unfulfilledAt: timestamp("unfulfilled_at"),
    unfulfilledBy: text("unfulfilled_by").references(() => user.id, { onDelete: "set null" }),
    unfulfilledByName: text("unfulfilled_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("request_org_idx").on(table.organizationId),
    index("request_created_by_idx").on(table.createdBy),
    // Coverage measurement per category (ADR-001): cheap to hold from day one.
    index("request_category_idx").on(table.categoryId),
  ],
);

export const CRITERIA_CATEGORIES = [
  "material",
  "flow",
  "pressure",
  "certification",
  "quantity",
  "lead_time",
  "other",
] as const;
export type CriteriaCategory = (typeof CRITERIA_CATEGORIES)[number];

/** AI-extracted, user-editable sourcing criteria for a request (E3). */
export const requestCriterion = pgTable(
  "request_criterion",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    category: text("category").$type<CriteriaCategory>().notNull().default("other"),
    label: text("label").notNull(),
    value: text("value").notNull(),
    unit: text("unit"),
    required: boolean("required").notNull().default(false),
    /** ai = extracted by the gateway · user = added/edited by the buyer */
    source: text("source").$type<"ai" | "user">().notNull().default("ai"),
    /** The value in English (2026-08-29). Company information is listed in
     *  English far more often than in French — Singapore's registry alone
     *  holds 613k English activity descriptions — so a French request must
     *  be able to reach it. Translating 1.4M store records is not an option;
     *  translating a handful of criteria per request is one cheap call.
     *  Null when the request is already English, or when translation failed
     *  (never fatal: matching falls back to the native value alone). */
    valueEn: text("value_en"),
    /** THE product row — the primary matching signal (owner 2026-08-29:
     *  "certification is just a supplementary criterion, product is the
     *  first"). Set by the structured form on the product criterion only.
     *  An explicit flag rather than a guess from the label (which is
     *  translated) or from position 0 (which is ordering, not meaning).
     *  When a request has one, the relevance gate requires IT to match —
     *  a supplier evidencing only a near-universal certification is not a
     *  match. Legacy free-text requests have none and fall back to
     *  "at least one criterion". */
    isPrimary: boolean("is_primary").notNull().default(false),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("request_criterion_request_idx").on(table.requestId)],
);

/** Translation memory (2026-08-29) — the cost optimisation that makes
 *  cross-language matching effectively free after the first time.
 *
 *  Industrial vocabulary repeats hard across requests ("acier inoxydable
 *  316L", "ISO 9001", "courroies transporteuses"), so the same handful of
 *  terms would otherwise be paid for again on every request. Keyed on the
 *  exact source text + target language; a hit costs one indexed lookup and
 *  no tokens at all.
 *
 *  Deliberately NOT scoped to a workspace: a translation of "joints toriques"
 *  is not anyone's private data, and sharing it is what makes the cache
 *  worth having. */
export const translationMemory = pgTable(
  "translation_memory",
  {
    id: text("id").primaryKey(),
    /** Lower-cased, trimmed source text — the cache key. */
    source: text("source").notNull(),
    sourceLang: text("source_lang").notNull(),
    targetLang: text("target_lang").notNull(),
    translated: text("translated").notNull(),
    /** How many requests this entry has saved a call on. */
    hits: integer("hits").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("translation_memory_uq").on(table.source, table.sourceLang, table.targetLang),
  ],
);

/** Per-request AI chat (E3). */
export const requestMessage = pgTable(
  "request_message",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    role: text("role").$type<"user" | "assistant">().notNull(),
    content: text("content").notNull(),
    /** What the assistant asked on this turn (V18). Null on a buyer's
     *  message, on a turn from the pre-V18 chat, and on a turn where the
     *  model could not be reached — which is how a turn that produced nothing
     *  is told apart from one that was paid for: only a non-null value counts
     *  against the request's allowance of clarifications. */
    questions: jsonb("questions").$type<string[]>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("request_message_request_idx").on(table.requestId)],
);

export const PROPOSAL_OPS = ["add", "update", "remove"] as const;
export type ProposalOp = (typeof PROPOSAL_OPS)[number];

/**
 * - `pending`   the buyer has not answered.
 * - `accepted`  applied to `request_criterion`, as a manual edit would be.
 * - `dismissed` the buyer said no.
 * - `stale`     accepted too late: the criterion it changes or removes is
 *               gone, or the criteria were frozen in between. Nothing applied.
 * - `superseded` a later turn proposed the same criterion with another value
 *               before the buyer answered this one ("8 weeks" → "10 weeks
 *               after all"). Settled by the system, never by a person.
 */
export const PROPOSAL_STATUSES = [
  "pending",
  "accepted",
  "dismissed",
  "stale",
  "superseded",
] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

/**
 * A change to the criteria that the assistant PROPOSED (Phase V · V18) and the
 * buyer has, or has not, accepted.
 *
 * The assistant never writes a criterion. The chat it replaces applied its
 * operations the moment the model returned them — so a row a supplier would
 * later quote against could come from a sentence nobody confirmed. Here the
 * model's output stops at this table, and only the buyer's click turns a row
 * of it into a `request_criterion`.
 *
 * The fields are the FULL criterion the proposal would leave behind (for a
 * removal: the row as it stood), computed when the proposal was made. So the
 * page shows exactly what an accept will write, and a transcript read a month
 * later still says what was proposed after the criterion itself has changed.
 */
export const criterionProposal = pgTable(
  "criterion_proposal",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    /** The assistant turn that made it. */
    messageId: text("message_id")
      .notNull()
      .references(() => requestMessage.id, { onDelete: "cascade" }),
    op: text("op").$type<ProposalOp>().notNull(),
    /** The criterion an update or a removal targets; null for an addition.
     *  Not a foreign key on purpose: the criterion can be deleted by hand
     *  while the proposal waits, and the proposal must survive to say so
     *  (`stale`) rather than vanish from the transcript. */
    criterionId: text("criterion_id"),
    category: text("category").$type<CriteriaCategory>().notNull().default("other"),
    label: text("label").notNull(),
    value: text("value").notNull(),
    unit: text("unit"),
    required: boolean("required").notNull().default(false),
    /** For an update: the value it replaces, as "value unit" — shown struck
     *  through next to the new one. Null otherwise. */
    previous: text("previous"),
    /** For an update that flips the obligation: what `required` was. Null
     *  when the flag does not change — which is most updates, and why the
     *  page can say "becomes mandatory" only for the ones that do. */
    previousRequired: boolean("previous_required"),
    status: text("status").$type<ProposalStatus>().notNull().default("pending"),
    position: integer("position").notNull().default(0),
    resolvedAt: timestamp("resolved_at"),
    /** Who answered — and their name as it was, which survives the account. */
    resolvedBy: text("resolved_by").references(() => user.id, { onDelete: "set null" }),
    resolvedByName: text("resolved_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("criterion_proposal_request_idx").on(table.requestId),
    index("criterion_proposal_message_idx").on(table.messageId),
  ],
);

/**
 * The cahier des charges, as a record (Phase V · V19).
 *
 * One row per VERSION of what a supplier is asked to quote against.
 * Immutable: nothing updates a row, a change to the request is a new version,
 * and version 1 stays readable after version 2 exists. That is what lets an
 * RFQ, an offer and a ranking each say which one they were made against
 * (`spec_version` on `rfq_round`, `quote`, `match`, `kpi_result`).
 *
 * `content` is `SpecContent` (src/lib/request-spec.ts): the structured
 * criteria AND the same thing rendered as text. Nothing in it names the buyer.
 */
export const requestSpec = pgTable(
  "request_spec",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    /** 1, 2, 3… per request. */
    version: integer("version").notNull(),
    content: jsonb("content").$type<SpecContent>().notNull(),
    /** `specFingerprint(content)` — what "the spec changed" means. A rebuild
     *  whose fingerprint equals the latest version's writes nothing. */
    fingerprint: text("fingerprint").notNull(),
    /** Whose change made this version; null = the system (the launch, or
     *  criteria read out of an attachment by the research stage). */
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("request_spec_request_version_uq").on(table.requestId, table.version)],
);

/**
 * KPIProfile v1 (Phase V · V19): one request's weights for both scorers.
 *
 * Versioned and immutable like the spec. `weights` is `KpiProfileWeights`
 * (src/lib/kpi-profile.ts). `source` says who set them: `default` = proposed
 * by the platform from the criteria, `buyer` = adjusted and validated by the
 * buyer (V20 — nothing writes it yet).
 */
export const kpiProfile = pgTable(
  "kpi_profile",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    weights: jsonb("weights").$type<KpiProfileWeights>().notNull(),
    source: text("source").$type<KpiProfileSource>().notNull().default("default"),
    /** `profileFingerprint(weights)`. */
    fingerprint: text("fingerprint").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("kpi_profile_request_version_uq").on(table.requestId, table.version)],
);

/** Pipeline/activity events — powers timelines and the activity feed (E3). */
export const requestEvent = pgTable(
  "request_event",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** e.g. status.received, status.analyzing, criteria.extracted, chat.refined */
    type: text("type").notNull(),
    message: text("message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("request_event_request_idx").on(table.requestId),
    index("request_event_org_idx").on(table.organizationId),
  ],
);

// ── Suppliers & matching (E4/E5 data layer, pulled forward) ─────────────────
// Suppliers are PLATFORM-GLOBAL by design (BACKLOG.md tenancy rule): the
// dataset is OSI's shared asset. Matches tie a supplier to one request.

export const SUPPLIER_PROVENANCES = ["imported", "ai_researched", "osi_verified"] as const;
export type SupplierProvenance = (typeof SUPPLIER_PROVENANCES)[number];

export const VERIFICATION_STATUSES = ["unverified", "pending", "verified", "rejected"] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const RISK_LEVELS = ["low", "medium", "high"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const supplier = pgTable(
  "supplier",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    /** brand descriptor shown under the name (e.g. "Solutions", "Pumps") */
    descriptor: text("descriptor"),
    countryCode: text("country_code").notNull(),
    website: text("website"),
    description: text("description"),
    /** English form, carried through from the record at promotion — see
     *  source_record.description_en. */
    descriptionEn: text("description_en"),
    provenance: text("provenance").$type<SupplierProvenance>().notNull().default("imported"),
    verificationStatus: text("verification_status")
      .$type<VerificationStatus>()
      .notNull()
      .default("unverified"),
    /** 0-100 — provenance + profile completeness (heuristic until E5 scoring) */
    confidenceScore: integer("confidence_score").notNull().default(50),
    riskLevel: text("risk_level").$type<RiskLevel>().notNull().default("medium"),
    /** Where this record came from — the source URL for `ai_researched` rows (E4). */
    sourceRef: text("source_ref"),
    /** The request whose research first surfaced this company (E4 provenance).
     *  `set null` on delete, never cascade: the supplier is a platform-global
     *  asset that outlives the request that happened to find it. */
    discoveredByRequestId: text("discovered_by_request_id").references(() => request.id, {
      onDelete: "set null",
    }),
    /** Entity resolution (E4): normalized `name|COUNTRY`. The unique index is
     *  what actually stops the research agent re-adding a company we already
     *  know — application-side checks race, this doesn't. */
    dedupKey: text("dedup_key"),
    /** Touched whenever any collection re-encounters this company (a dedup hit
     *  proves it still exists). Store-first coverage counts entries fresher
     *  than STORE_FRESH_DAYS; older ones still match but trigger a top-up. */
    lastResearchedAt: timestamp("last_researched_at"),
    /** Global ban — never matched, never shown, for anyone (fraud, sanctions).
     *  Sticky across re-collection: the dedup key lands new encounters on this
     *  row, so a banned supplier cannot be resurrected by a fresh crawl. */
    bannedAt: timestamp("banned_at"),
    bannedBy: text("banned_by").references(() => user.id, { onDelete: "set null" }),
    bannedReason: text("banned_reason"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("supplier_dedup_key_uq").on(table.dedupKey)],
);

/** Where a supplier contact came from. `research` = read off the supplier's
 *  own page by the research pass; `staff` = typed in by OSI. A third value,
 *  the supplier's own entry, arrives with the portal (V16) — it is not listed
 *  because nothing can write it yet. */
export const SUPPLIER_CONTACT_SOURCES = ["research", "staff"] as const;
export type SupplierContactSource = (typeof SUPPLIER_CONTACT_SOURCES)[number];

/** The language OSI writes to a contact in. English by default: it is the
 *  language the manufacturing web answers in, and a wrong guess in English is
 *  still read where one in French is not. */
export const CONTACT_LOCALES = ["en", "fr"] as const;
export type ContactLocale = (typeof CONTACT_LOCALES)[number];

/**
 * Which supplier(s) an EXTERNAL account answers for (Phase V · V03).
 *
 * The whole of a supplier account's authority: `requireSupplierSession`
 * returns the `supplier_id`s found here and nothing else, and every portal
 * query is filtered by them. A supplier account with no row here can read
 * nothing at all.
 *
 * A pair, not a column on `user`: two people at one supplier each have their
 * own account (the second contact redeeming their own invitation joins the
 * same supplier, V15), and one person may answer for two companies.
 *
 * `created_via` records what vouched for the link. Only `invitation` exists:
 * the person reached a link sent to that supplier's contact. There is no
 * unsolicited supplier signup, and nothing here may create one.
 */
export const supplierUser = pgTable(
  "supplier_user",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "cascade" }),
    createdVia: text("created_via").$type<"invitation">().notNull().default("invitation"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("supplier_user_pair_uq").on(table.userId, table.supplierId),
    index("supplier_user_supplier_idx").on(table.supplierId),
  ],
);

/**
 * A supplier's company details (2026-12-28) — the supplier's side of what
 * `organization_profile` is for a customer: who the company is in law, and
 * who signs for it. Owed by BOTH sides before a contract that binds them for
 * an order is signed, and never before (src/lib/company-details.ts).
 *
 * One row per supplier, not per dossier: given once, read on every contract.
 * Written by the supplier's own people in the portal, or by staff from the
 * supplier's paperwork when it has no account. Kept apart from `supplier`:
 * that row is OSI's directory entry, found by research; this one is what the
 * company declares about itself.
 */
export const supplierProfile = pgTable(
  "supplier_profile",
  {
    id: text("id").primaryKey(),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "cascade" }),
    legalName: text("legal_name"),
    website: text("website"),
    phone: text("phone"),
    addressLine: text("address_line"),
    city: text("city"),
    postalCode: text("postal_code"),
    countryCode: text("country_code"),
    registrationNumber: text("registration_number"),
    taxId: text("tax_id"),
    signatoryName: text("signatory_name"),
    signatoryTitle: text("signatory_title"),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("supplier_profile_supplier_uq").on(table.supplierId)],
);

/**
 * OSI's commission grid (2026-12-28): one row per bracket — from this
 * transaction amount up, this rate. Edited whole from /interne/parametres
 * (every save replaces the rows). EMPTY means the default, one bracket at
 * 3 % (`DEFAULT_GRID`, src/lib/commission.ts). How a bracket applies and on
 * which amount are two platform settings (`fee.method`, `fee.base`), not
 * columns here: they are switches, this is the table they switch over.
 */
export const commissionBracket = pgTable(
  "commission_bracket",
  {
    id: text("id").primaryKey(),
    /** Lower bound, inclusive, in cents — read in the dossier's own currency. */
    fromCents: bigint("from_cents", { mode: "number" }).notNull(),
    /** Basis points: 300 = 3 %. */
    rateBps: integer("rate_bps").notNull(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("commission_bracket_from_uq").on(table.fromCents)],
);

/** Invoice numbers: OSI-F-2026-0007 — platform-global and never reused, the
 *  same trick `contract_number_seq` uses. */
export const invoiceNumberSeq = pgSequence("invoice_number_seq", { startWith: "1" });

export const INVOICE_STATUSES = ["issued", "void"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

/**
 * OSI's invoice to its client for the commission on a dossier (2026-12-28).
 *
 * Everything it says is FROZEN in `snapshot` when it is issued — the parties'
 * details, the base, the brackets, the lines. The PDF is drawn from that and
 * nothing else: a setting or a profile changed afterwards does not rewrite an
 * invoice. A mistake is corrected by voiding it and issuing another, which
 * takes the next number; a number is never reused.
 *
 * `organization_id` and `deal_id` are `set null`: an invoice is a record of a
 * transaction and outlives the workspace and the dossier it was made for
 * (owner, 2026-12-28: traces of documents and transactions are kept even
 * when the workspace is deleted). The names it needs are in the snapshot.
 */
export const invoice = pgTable(
  "invoice",
  {
    id: text("id").primaryKey(),
    /** `OSI-F-2026-0007` — unique, never reused. */
    number: text("number").notNull(),
    dealId: text("deal_id").references(() => deal.id, { onDelete: "set null" }),
    organizationId: text("organization_id").references(() => organization.id, {
      onDelete: "set null",
    }),
    status: text("status").$type<InvoiceStatus>().notNull().default("issued"),
    currency: text("currency").notNull(),
    /** The commission, before taxes — the amount the invoice is for. */
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    snapshot: jsonb("snapshot").$type<InvoiceSnapshot>().notNull(),
    issuedAt: timestamp("issued_at").notNull().defaultNow(),
    issuedBy: text("issued_by").references(() => user.id, { onDelete: "set null" }),
    issuedByName: text("issued_by_name").notNull(),
    voidedAt: timestamp("voided_at"),
    voidedByName: text("voided_by_name"),
    voidReason: text("void_reason"),
  },
  (table) => [
    uniqueIndex("invoice_number_uq").on(table.number),
    index("invoice_deal_idx").on(table.dealId),
    index("invoice_org_idx").on(table.organizationId),
  ],
);

/**
 * A partner (Phase V · V21): a company that does for a dossier what neither
 * the buyer, the supplier nor OSI does — moves the goods, inspects them,
 * clears them, insures them, holds the money.
 *
 * `kind` is the slot it fills (`PartnerKind`, src/lib/partners.ts). `provider`
 * is HOW the platform talks to it — which adapter in
 * `src/server/partners/`. Today there is one, `manual`: a person does the
 * work and staff record it. Two partners of the same kind behind two
 * providers is the whole point of the seam; nothing but the adapter may know
 * which provider a partner uses.
 *
 * A record, not an account: a partner's people get accounts of their own
 * (`partner_user`, like `supplier_user`), and a partner nobody has an account
 * for is still a partner staff can open a case with.
 */
export const partner = pgTable(
  "partner",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    kind: text("kind").$type<PartnerKind>().notNull(),
    provider: text("provider").$type<PartnerProvider>().notNull().default("manual"),
    /** Inactive = kept for the cases it already has, offered for no new one. */
    active: boolean("active").notNull().default(true),
    contactName: text("contact_name"),
    contactEmail: text("contact_email"),
    contactPhone: text("contact_phone"),
    /** The language to write to them in. */
    locale: text("locale").$type<ContactLocale>().notNull().default("en"),
    notes: text("notes"),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("partner_kind_idx").on(table.kind)],
);

/**
 * Which partner(s) an EXTERNAL account answers for — `supplier_user`'s
 * counterpart (V03 announced it, V21 brings it with the partners themselves).
 * The whole of a partner account's authority: `requirePartnerSession` returns
 * these ids and nothing else.
 */
export const partnerUser = pgTable(
  "partner_user",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    partnerId: text("partner_id")
      .notNull()
      .references(() => partner.id, { onDelete: "cascade" }),
    createdVia: text("created_via").$type<"invitation">().notNull().default("invitation"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("partner_user_pair_uq").on(table.userId, table.partnerId),
    index("partner_user_partner_idx").on(table.partnerId),
  ],
);

/**
 * The link that opens the Partner Hub to someone at a partner (Phase V · V23).
 *
 * `rfq_invitation`'s counterpart, and a separate table because what vouches
 * is different: a supplier's link rides an RFQ email, one per request; a
 * partner's is sent by a staff member, on purpose, to a person they know —
 * a partner works on many dossiers and is invited once.
 *
 * Only the token's hash is kept. Non-null `registered_user_id` = used.
 */
export const partnerInvitation = pgTable(
  "partner_invitation",
  {
    id: text("id").primaryKey(),
    partnerId: text("partner_id")
      .notNull()
      .references(() => partner.id, { onDelete: "cascade" }),
    /** The address the link was sent to; the account gets exactly this one. */
    email: text("email").notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    openedAt: timestamp("opened_at"),
    registeredUserId: text("registered_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    registeredAt: timestamp("registered_at"),
    invitedBy: text("invited_by").references(() => user.id, { onDelete: "set null" }),
    invitedByName: text("invited_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("partner_invitation_token_uq").on(table.tokenHash),
    index("partner_invitation_partner_idx").on(table.partnerId),
  ],
);

/**
 * Who to write to at a supplier (Phase V · V02, 2026-11-14).
 *
 * Until this table a supplier had NO contact address anywhere in the schema —
 * name, country, website, scores, and nothing to send to. Every RFQ left from
 * a staff mailbox, to an address someone found by hand. Sending from the
 * platform (V06) reads the PRIMARY contact from here.
 *
 * A contact is a person, not a fact about the company, and it is treated that
 * way: it is deleted with the supplier (cascade), it is never shown to a
 * buyer — the supplier pool is platform-global and a buyer who could read it
 * would simply write to the supplier directly — and it comes from the
 * supplier's own published page, from staff, or (later) from the supplier.
 * Never from a paid enrichment provider: that is a standing constraint.
 *
 * Values and gates live in src/lib/supplier-contact.ts.
 */
export const supplierContact = pgTable(
  "supplier_contact",
  {
    id: text("id").primaryKey(),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "cascade" }),
    /** Trimmed and lower-cased before it is stored, so the unique index below
     *  means what it says. */
    email: text("email").notNull(),
    name: text("name"),
    role: text("role"),
    phone: text("phone"),
    /** The language OSI writes to this person in. */
    locale: text("locale").$type<ContactLocale>().notNull().default("en"),
    source: text("source").$type<SupplierContactSource>().notNull(),
    /** The one address an RFQ goes to. At most one per supplier (partial
     *  unique index), and exactly one whenever the supplier has any contact —
     *  src/server/supplier-contacts.ts keeps that true on add and on remove. */
    isPrimary: boolean("is_primary").notNull().default(false),
    /** Null for a research-sourced row — no person entered it. */
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("supplier_contact_supplier_idx").on(table.supplierId),
    uniqueIndex("supplier_contact_supplier_email_uq").on(table.supplierId, table.email),
    // Enforced by the database rather than by the server fn: two staff
    // members promoting two different contacts at once would both pass an
    // application-side check — the same reasoning as the accepted-quote index.
    uniqueIndex("supplier_contact_one_primary_uq")
      .on(table.supplierId)
      .where(sql`${table.isPrimary}`),
  ],
);

// ── Data sources (validated 2026-08-22) — the platform-curated catalogue ─────
// Each source is an independent pull-only connector (src/server/sources/);
// requests never specify a source — effective set = enabled ∩ workspace-activated.

export const DATA_SOURCE_TYPES = ["global_web", "country_registry", "import"] as const;
export type DataSourceType = (typeof DATA_SOURCE_TYPES)[number];

/** ADR-001 (2026-08-26) — the role axis, orthogonal to dynamic/static:
 *  - `discovery` finds candidates for matching; workspace-selectable in
 *    Préférences de sourcing (global_web; customs/marketplaces later).
 *  - `verification` backs the per-candidate checks (all registries): never
 *    fed into matching, never workspace-selectable — its store is a local
 *    verification lookup table, refreshed ~every 6 months. */
export const DATA_SOURCE_ROLES = ["discovery", "verification"] as const;
export type DataSourceRole = (typeof DATA_SOURCE_ROLES)[number];

export const dataSource = pgTable(
  "data_source",
  {
    id: text("id").primaryKey(),
    /** Stable identifier used by the connector registry (`global_web`, `registry-ca`…). */
    code: text("code").notNull(),
    name: text("name").notNull(),
    type: text("type").$type<DataSourceType>().notNull(),
    /** ADR-001: only `discovery` sources enter matching / workspace settings;
     *  `verification` sources back the E10 checks. */
    role: text("role").$type<DataSourceRole>().notNull().default("discovery"),
    /** Null = worldwide (global_web); set for national registries. */
    countryCode: text("country_code"),
    /** A disabled source is never consulted, for anyone. For a verification
     *  source this means "verification backend active", not buyer exposure. */
    enabled: boolean("enabled").notNull().default(false),
    config: jsonb("config").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("data_source_code_uq").on(table.code)],
);

/** A source's STORE (Phase D, decided 2026-08-24): what a source collects is
 *  kept here as raw records — CANDIDATES to become suppliers, not suppliers
 *  yet. `supplier_id` is set only at PROMOTION (the record ranked into a
 *  request's Top-N). Everything load-bearing (requests, matches, reports)
 *  references promoted suppliers, so a store can be wiped at any time
 *  without impacting the platform. Per-record ban ignores THIS source's data
 *  for the company while other sources can still surface it; sticky across
 *  re-collection (the upsert only touches active rows). */
export const sourceRecord = pgTable(
  "source_record",
  {
    id: text("id").primaryKey(),
    dataSourceId: text("data_source_id")
      .notNull()
      .references(() => dataSource.id, { onDelete: "cascade" }),
    /** Same normalized `name|COUNTRY` key as supplier.dedup_key — records of
     *  the same company across sources group on it, and promotion lands on
     *  the existing supplier row through the supplier unique index. */
    dedupKey: text("dedup_key").notNull(),
    /** Set at promotion; `set null` on supplier delete — the record then
     *  simply becomes a candidate again. */
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    descriptor: text("descriptor"),
    countryCode: text("country_code").notNull(),
    website: text("website"),
    description: text("description"),
    /** The same description in English (2026-08-29). Matching reads BOTH, so
     *  a French request matches the French text and an English one matches
     *  this — the pool serves either language instead of only the one that
     *  discovered the company. Null for connectors that cannot produce it. */
    descriptionEn: text("description_en"),
    /** 0-100, already clamped by the core (AI ceiling etc.). */
    confidenceScore: integer("confidence_score").notNull().default(50),
    /** Where this source saw the company (URL, registry entry…). */
    sourceUrl: text("source_url"),
    /**
     * A contact address the source stated for this company (V02) — for the web
     * research, one read off the supplier's own page and kept only when it is
     * on the supplier's own domain (`acceptResearchedEmail`). Travels with the
     * record and becomes a `supplier_contact` row at promotion, because a
     * supplier row does not exist until a record ranks Top-N.
     */
    contactEmail: text("contact_email"),
    /** The connector's raw payload, verbatim. */
    payload: jsonb("payload").$type<Record<string, unknown>>(),
    status: text("status").$type<"active" | "banned">().notNull().default("active"),
    firstSeenAt: timestamp("first_seen_at").notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
    bannedBy: text("banned_by").references(() => user.id, { onDelete: "set null" }),
    bannedReason: text("banned_reason"),
  },
  (table) => [
    uniqueIndex("source_record_source_key_uq").on(table.dataSourceId, table.dedupKey),
    index("source_record_source_idx").on(table.dataSourceId),
    index("source_record_supplier_idx").on(table.supplierId),
  ],
);

/** Audit of every collection — request-triggered fallback or admin
 *  "Mettre à jour". Absorbs the formerly planned `import_run`. */
export const sourceRun = pgTable(
  "source_run",
  {
    id: text("id").primaryKey(),
    dataSourceId: text("data_source_id")
      .notNull()
      .references(() => dataSource.id, { onDelete: "cascade" }),
    trigger: text("trigger").$type<"request" | "admin">().notNull(),
    requestId: text("request_id").references(() => request.id, { onDelete: "set null" }),
    triggeredBy: text("triggered_by").references(() => user.id, { onDelete: "set null" }),
    status: text("status").$type<"running" | "succeeded" | "failed">().notNull().default("running"),
    /** Optional admin-refresh scope (category, country). */
    scope: jsonb("scope").$type<Record<string, unknown>>(),
    candidatesFound: integer("candidates_found").notNull().default(0),
    suppliersAdded: integer("suppliers_added").notNull().default(0),
    membershipsUpserted: integer("memberships_upserted").notNull().default(0),
    error: text("error"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [index("source_run_source_idx").on(table.dataSourceId)],
);

// ── Verification battery (ADR-001 §4 = E10, built 2026-08-26) ────────────────
// Verification is EVIDENCE ACCUMULATION, not a status someone sets: each check
// writes one row here (what was checked, from which source, with what result,
// when), and the supplier's trust tier / verification_status is DERIVED from
// these rows by src/lib/verification.ts — never set by hand. One row per
// (supplier, check): a re-run refreshes it; recency lives in checked_at.

export const VERIFICATION_CHECKS = [
  /** Legal existence — lookup against the verification-role registry stores. */
  "existence",
  /** Website alive, MX present, domain age (RDAP). */
  "digital_identity",
  /** OFAC SDN screening (local list, refreshed ≤7d). A hit is a hard flag. */
  "sanctions",
  /** Customs/BoL export history — DORMANT: the owner's no-paid-data
   *  constraint (2026-08-26) closed every access route; revives only if a
   *  genuinely free licensed route ever appears. */
  "export_record",
  /** Cert registries (IAF CertSearch…) — later; claims stay unverified. */
  "certification",
  /** Staff review — the Tier 3 gate (Vérifié OSI). */
  "human_review",
] as const;
export type VerificationCheck = (typeof VERIFICATION_CHECKS)[number];

export type VerificationOutcome = "passed" | "failed" | "inconclusive";

export const supplierVerification = pgTable(
  "supplier_verification",
  {
    id: text("id").primaryKey(),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "cascade" }),
    check: text("check").$type<VerificationCheck>().notNull(),
    status: text("status").$type<VerificationOutcome>().notNull(),
    /** Which backend answered (e.g. `registry-qc`, `rdap`, `ofac_sdn`). */
    source: text("source"),
    sourceUrl: text("source_url"),
    /** Check-specific detail (snapshot date, domain age, matched entry…). */
    result: jsonb("result").$type<Record<string, unknown>>(),
    checkedAt: timestamp("checked_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("supplier_verification_uq").on(table.supplierId, table.check),
    index("supplier_verification_supplier_idx").on(table.supplierId),
  ],
);

/** Local sanctions list (OFAC SDN v1) — downloaded and screened offline;
 *  worker-research refreshes it when stale (≤7 days). */
export const sanctionEntry = pgTable(
  "sanction_entry",
  {
    id: text("id").primaryKey(),
    /** Which list ('ofac_sdn'; EU/UN lists join later). */
    list: text("list").notNull(),
    /** The list's own entry id (SDN ent_num). */
    uid: text("uid").notNull(),
    name: text("name").notNull(),
    /** supplier-key nameSlug of the name — the screening join column. */
    nameSlug: text("name_slug").notNull(),
    program: text("program"),
    entityType: text("entity_type"),
    importedAt: timestamp("imported_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("sanction_entry_uq").on(table.list, table.uid),
    index("sanction_entry_slug_idx").on(table.nameSlug),
  ],
);

// ── Audit log (owner request 2026-08-27) — who did what, per org, per user ──
// Lifecycle and admin actions only (requests have their own request_event
// trail). Actor and workspace are stored twice on purpose: the FK for
// filtering while the row's subject exists, the NAME SNAPSHOT so history
// survives account deletion and workspace destruction.

// ── Staff role permissions (owner request 2026-08-28) ───────────────────────
// What each STAFF role (manager | accountant) may do is a row, editable live
// from /interne/utilisateurs → Rôles & accès — the platform OWNER always has
// everything and is deliberately NOT in this table (a permission system that
// can lock out its own owner is a footgun). Keys are the PLATFORM_FEATURES
// plus fine-grained capabilities (sources.toggle, sources.wipe,
// logging.purge) — see src/lib/roles.ts. Role granting is owner-only forever
// and never appears here.

export const platformPermission = pgTable(
  "platform_permission",
  {
    /** Feature or capability key — see PERMISSION_KEYS in src/lib/roles.ts. */
    feature: text("feature").notNull(),
    role: text("role").notNull(),
    enabled: boolean("enabled").notNull().default(false),
    updatedBy: text("updated_by"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.feature, table.role] })],
);

/**
 * Staff roles the owner created (Phase R, 2026-08-29).
 *
 * `manager` and `accountant` are BUILT IN — they carry code defaults in
 * src/lib/roles.ts and are not rows here. This table holds the roles the owner
 * adds beyond them ("Ops", "Legal", "Finance junior"), which is why a row is
 * mostly a label: what the role may DO already lives in `platform_permission`,
 * keyed by the same TEXT role name, and `user.platform_role` is TEXT too.
 *
 * A new role starts with NOTHING granted — `defaultGrant` only ever matches a
 * built-in — so creating one is safe by construction and the owner switches on
 * exactly what it needs.
 *
 * The platform OWNER is deliberately absent here, as it is absent from
 * `platform_permission`: it always has everything, so the role system cannot
 * lock out its own editor. Granting stays owner-only forever.
 */
export const platformRoleTable = pgTable("platform_role", {
  /** Stable slug — persisted in `user.platform_role` and `platform_permission.role`.
   *  Never reuse one for a different role. */
  name: text("name").primaryKey(),
  label: text("label").notNull(),
  /** Tombstones: the role outlives the account that created it. */
  createdBy: text("created_by"),
  createdByName: text("created_by_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/**
 * Platform-wide settings (Phase V · V01, 2026-11-14) — ONE value per key,
 * applying to every client. No per-workspace and no per-category override
 * (owner, 2026-10-22): a switch nobody can special-case is a switch whose
 * behaviour can be stated in one sentence.
 *
 * Before this table nothing platform-wide could be configured: the only
 * config stores were `sourcing_rules` (per workspace) and `plan` (per plan),
 * and everything else was an env var that needed a deploy to change.
 *
 * A MISSING row means the default. The keys, their types, ranges and defaults
 * live in src/lib/platform-settings.ts — the registry is the schema for
 * `value`, which is why the column is jsonb and not one column per setting:
 * adding a knob is a registry entry, not a migration. A row whose value no
 * longer passes the registry reads as the default rather than as garbage.
 */
export const platformSetting = pgTable("platform_setting", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  /** Tombstone pair — "who set the fee to 0" must outlive the account. */
  updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
  updatedByName: text("updated_by_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ── legal documents (2026-12-28) ─────────────────────────────────────────

/**
 * A PUBLISHED version of a legal document — the client terms, the supplier
 * terms, the privacy policy, the cookie page, the legal notice.
 *
 * Staff write these from the dashboard (/interne/documents-legaux). A row is
 * never edited after it is written: a change is a new row with the next
 * number, so what a person accepted on a given day can always be shown again.
 * A document with no row has never been published: its page shows the
 * built-in provisional text (`src/lib/legal-content.ts`) and nobody is asked
 * to accept it.
 */
export const legalVersion = pgTable(
  "legal_version",
  {
    id: text("id").primaryKey(),
    /** A key of `LEGAL_DOCUMENTS` (src/lib/legal.ts). */
    documentKey: text("document_key").notNull(),
    /** 1, 2, 3… per document. */
    version: integer("version").notNull(),
    titleFr: text("title_fr").notNull(),
    titleEn: text("title_en").notNull(),
    bodyFr: text("body_fr").notNull(),
    bodyEn: text("body_en").notNull(),
    /**
     * The oldest version whose acceptance still counts. Equal to `version`
     * when staff ticked "ask users to accept again" (and always for the first
     * version); otherwise carried over from the previous row — a corrected
     * typo does not send every account back to the acceptance page.
     */
    acceptanceFloor: integer("acceptance_floor").notNull(),
    /** What changed, in staff's words — shown in the history. */
    note: text("note"),
    publishedAt: timestamp("published_at").notNull().defaultNow(),
    /** Tombstone pair — who published must outlive the account. */
    publishedById: text("published_by_id"),
    publishedByName: text("published_by_name"),
  },
  (table) => [
    uniqueIndex("legal_version_document_version_uq").on(table.documentKey, table.version),
  ],
);

/** The text being worked on, one per document — saved without publishing, so
 *  a long text can be written over several sittings and in two languages. */
export const legalDraft = pgTable("legal_draft", {
  documentKey: text("document_key").primaryKey(),
  titleFr: text("title_fr").notNull(),
  titleEn: text("title_en").notNull(),
  bodyFr: text("body_fr").notNull(),
  bodyEn: text("body_en").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  updatedById: text("updated_by_id"),
  updatedByName: text("updated_by_name"),
});

/**
 * Who accepted which document, in which version.
 *
 * One row per account, document and version: the proof that the text shown at
 * sign-up — or on the acceptance page, for an account that arrived another
 * way or when a version changed — was displayed and accepted.
 *
 * `user_id` CASCADES: the proof goes with the account. Whether an acceptance
 * must outlive a deleted account is a question for counsel, not settled here.
 */
export const legalAcceptance = pgTable(
  "legal_acceptance",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    documentKey: text("document_key").notNull(),
    /** The version that was displayed — a `legal_version.version`. */
    version: integer("version").notNull(),
    /** The language the document was displayed in. */
    locale: text("locale").notNull(),
    /** Where the act happened: a sign-up form, or the acceptance page. */
    source: text("source").$type<"signup" | "gate">().notNull(),
    /** The page reported that the text was scrolled to its end before the
     *  box could be ticked. Reported by the browser, so evidence of what the
     *  interface required, not proof of reading. */
    readToEnd: boolean("read_to_end").notNull().default(false),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    acceptedAt: timestamp("accepted_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("legal_acceptance_user_document_version_uq").on(
      table.userId,
      table.documentKey,
      table.version,
    ),
  ],
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    at: timestamp("at").notNull().defaultNow(),
    /** Deliberately NOT a foreign key (2026-08-27): the id must survive the
     *  account's deletion so history stays filterable per user forever —
     *  an FK's set-null erased exactly the trail the journal exists for. */
    actorId: text("actor_id"),
    /** Snapshot — null only for system-initiated rows. */
    actorName: text("actor_name"),
    /** Tombstone id, same rule as actor_id — survives workspace destruction. */
    organizationId: text("organization_id"),
    organizationName: text("organization_name"),
    /** Dot-namespaced: account.deleted, workspace.destroyed, plan.assigned,
     *  supplier.verified, source.toggled, member.removed… */
    action: text("action").notNull(),
    /** Human-readable subject (an email, a supplier name, a plan code…). */
    target: text("target"),
    detail: jsonb("detail").$type<Record<string, unknown>>(),
  },
  (table) => [
    index("audit_log_at_idx").on(table.at),
    index("audit_log_org_idx").on(table.organizationId, table.at),
    index("audit_log_actor_idx").on(table.actorId, table.at),
  ],
);

// ── Notifications (E9, 2026-08-23) — in-app inbox, one row per recipient ─────
// Same i18n pattern as request_event: `type` + `params` are rendered
// client-side with the user's language, so a notification created in FR reads
// in EN after a language switch. `link` is where clicking it navigates.

export const notification = pgTable(
  "notification",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Workspace context (null for account-level notices). */
    organizationId: text("organization_id").references(() => organization.id, {
      onDelete: "cascade",
    }),
    /** i18n key suffix — rendered as t(`notifications.${type}`, params). */
    type: text("type").notNull(),
    params: jsonb("params").$type<Record<string, string | number>>(),
    /** In-app destination when clicked (e.g. /demandes/3021). */
    link: text("link"),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("notification_user_idx").on(table.userId, table.readAt)],
);

/** Per-user notification preferences (E9/E11) — gate ONLY what goes through
 *  src/server/notify.ts; transactional auth mail is never silenceable. No
 *  row / missing type / missing flag = ON (src/lib/notification-types.ts). */
export const notificationPref = pgTable(
  "notification_pref",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** `{[type]: {inApp?, email?}}` — see NotificationPrefs. */
    prefs: jsonb("prefs").$type<Record<string, { inApp?: boolean; email?: boolean }>>().notNull(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("notification_pref_user_uq").on(table.userId)],
);

/**
 * Mail outbox (2026-10-11) — every email that could NOT be handed to the
 * provider, kept so it can be sent later instead of vanishing.
 *
 * Written the day SendGrid started refusing with "Maximum credits exceeded".
 * The adapter had always RETURNED its failures and four of its five callers
 * threw the result away, so a buyer's "your report is ready" mail — and, far
 * worse, password resets and signature invitations — disappeared with nothing
 * but a stdout line. The provider outage was not the bug; losing the mail was.
 *
 * Deliberately NOT a pg-boss queue. These rows outlive a provider outage that
 * can last days, a human has to look at them, and the natural question is
 * "what is waiting and why" — a table answers that and a job queue does not.
 * `status` is stored rather than derived (contrast the expiry rule) because
 * it is the outcome of an irreversible side effect: whether this message was
 * actually handed over is a fact about the past, not a view of the present.
 */
export const MAIL_OUTBOX_STATUSES = ["pending", "sent", "abandoned"] as const;
export type MailOutboxStatus = (typeof MAIL_OUTBOX_STATUSES)[number];

export const mailOutbox = pgTable(
  "mail_outbox",
  {
    id: text("id").primaryKey(),
    recipient: text("recipient").notNull(),
    subject: text("subject").notNull(),
    html: text("html").notNull(),
    body: text("body"),
    /** Where a reply should go, when it is not the sender (V06 — an RFQ is
     *  answered to a staff mailbox, and the sender is no-reply@). Stored so a
     *  RETRIED message keeps it: without this column the retry of an RFQ would
     *  silently invite the supplier to answer into a mailbox nobody reads. */
    replyTo: text("reply_to"),
    /** pending = retry it · sent = handed over · abandoned = never retry
     *  (a permanent refusal, or too many attempts). */
    status: text("status").$type<MailOutboxStatus>().notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    lastAttemptAt: timestamp("last_attempt_at"),
    sentAt: timestamp("sent_at"),
  },
  (table) => [index("mail_outbox_status_idx").on(table.status, table.createdAt)],
);

/** Organisation profile (owner, 2026-08-26) — the company's legal & tax
 *  identity, shown in Paramètres for non-individual workspaces: the
 *  workspace owner edits, other members read. Feeds invoicing/facilitation
 *  paperwork later; nothing here is matching data. */
export const organizationProfile = pgTable(
  "organization_profile",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Registered legal name when it differs from the display name. */
    legalName: text("legal_name"),
    website: text("website"),
    phone: text("phone"),
    addressLine: text("address_line"),
    city: text("city"),
    postalCode: text("postal_code"),
    countryCode: text("country_code"),
    /** Company/registry number (NEQ, corporation number, SIREN…). */
    registrationNumber: text("registration_number"),
    /** Tax identifier (TVA/TPS-TVQ/VAT number). */
    taxId: text("tax_id"),
    /** Who signs for the company, and in what capacity (2026-12-28) — owed
     *  with the rest before an order contract is signed
     *  (src/lib/company-details.ts). */
    signatoryName: text("signatory_name"),
    signatoryTitle: text("signatory_title"),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("organization_profile_org_uq").on(table.organizationId)],
);

/** Per-workspace sourcing preferences (validated 2026-08-22): activate sources
 *  once in Settings — requests never specify a source. No row = defaults
 *  (all enabled sources, global origin). */
export const sourcingRules = pgTable(
  "sourcing_rules",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Null = all platform-enabled sources (the default). */
    activatedSourceIds: jsonb("activated_source_ids").$type<string[]>(),
    countryMode: text("country_mode").$type<"global" | "list">().notNull().default("global"),
    /** Only read when countryMode = list. */
    countryCodes: jsonb("country_codes").$type<string[]>(),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("sourcing_rules_org_uq").on(table.organizationId)],
);

// ── Plans & subscriptions ────────────────────────────────────────────────────
// Limits live in rows, not in code or env: changing what the free tier gets is
// an UPDATE from the manager screen, not a deploy. The env values remain the
// fallback for a workspace with no subscription, so dev works with no rows.

export const MODEL_TIERS = ["cheap", "balanced", "best"] as const;
export type ModelTier = (typeof MODEL_TIERS)[number];

export const plan = pgTable(
  "plan",
  {
    id: text("id").primaryKey(),
    /** Stable identifier used in code (`free`, `plus`, `business`, `internal`). */
    code: text("code").notNull(),
    name: text("name").notNull(),
    /** Requests per rolling 24h. **0 means unlimited** — so the internal plan
     *  needs no special case, and an accidental 0 reads as "no cap" rather than
     *  silently locking every buyer out. */
    requestsPerDay: integer("requests_per_day").notNull().default(1),
    /** Lifetime request cap (B8, decided 2026-08-23): Free is a trial — after
     *  this many requests EVER, the only path is a paid plan. 0 = unlimited. */
    maxRequestsTotal: integer("max_requests_total").notNull().default(0),
    /** Seats: members a workspace on this plan may hold. Invitations are
     *  refused at the cap (that's what makes Free/Plus solo BY PLAN, not by
     *  missing UI). 0 = unlimited/custom. */
    maxMembers: integer("max_members").notNull().default(0),
    /** Who the daily/lifetime counters bind to: `user` (individual plans —
     *  limits follow the person) or `workspace` (organization plans — the
     *  team pools its allowance). */
    quotaScope: text("quota_scope").$type<"workspace" | "user">().notNull().default("workspace"),
    /** Which tab of the Abonnements screen this plan lives in, and which
     *  workspaces it may be assigned to. */
    audience: text("audience")
      .$type<"individual" | "organization" | "internal">()
      .notNull()
      .default("individual"),
    /** Overrides SUPPLIERS_RETURNED for workspaces on this plan. */
    suppliersReturned: integer("suppliers_returned").notNull().default(5),
    /** Overrides ANTHROPIC_MODEL for the supplier search and the
     *  clarification. Drives both quality and cost per request. Read by the
     *  pipeline since 2026-11-18 (`searchModelFor`) — stored but unused before. */
    modelTier: text("model_tier").$type<ModelTier>().notNull().default("cheap"),
    /**
     * May a workspace on this plan ask OSI to solicit quotes? (owner,
     * 2026-09-14: "to ask a quote, a buyer should have a paid subscription —
     * Pro for an individual account, Business or Enterprise for an
     * organisation; a free plan only allows requests". That "Pro" plan is
     * named Plus since 2026-12-07, migration 0068.)
     *
     * This is the answer to the ADR's open question 2 — the deal layer IS a
     * plan dimension. A plan row, like every other limit: the trial tiers
     * (`free`, `org_trial`) say false, the paid and internal tiers say true,
     * and the owner can move the line from Abonnements without a deploy.
     * Default false so a plan someone forgets to configure withholds the paid
     * feature rather than giving it away. Enforced in `requestQuotesFn`, the
     * only place a solicitation is created; the dossier and the Abonnement
     * panel explain the refusal and point at the plan change.
     */
    quotesEnabled: boolean("quotes_enabled").notNull().default(false),
    /** Display order on the manager screen. */
    position: integer("position").notNull().default(0),
    /** Who last changed the limits — the cheap stand-in for an audit log. */
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("plan_code_uq").on(table.code)],
);

export const SUBSCRIPTION_STATUSES = ["active", "past_due", "cancelled"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const subscription = pgTable(
  "subscription",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    planId: text("plan_id")
      .notNull()
      .references(() => plan.id, { onDelete: "restrict" }),
    status: text("status").$type<SubscriptionStatus>().notNull().default("active"),
    /** Null while billing does not exist — plans work before Stripe does. */
    currentPeriodEnd: timestamp("current_period_end"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  // One subscription per workspace: "which plan am I on" must have one answer.
  (table) => [uniqueIndex("subscription_org_uq").on(table.organizationId)],
);

// ── Research runs (E4) — one row per AI web-research pass over a request ─────

export const RESEARCH_RUN_STATUSES = ["running", "succeeded", "failed"] as const;
export type ResearchRunStatus = (typeof RESEARCH_RUN_STATUSES)[number];

export const researchRun = pgTable(
  "research_run",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    status: text("status").$type<ResearchRunStatus>().notNull().default("running"),
    /** Normalized digest of what was searched (category + criteria + country
     *  scope) — a matching fingerprint on a recent run is evidence the store is
     *  warm for this need, however it was worded. */
    fingerprint: text("fingerprint"),
    /** The search queries the agent actually ran — the audit trail for a result. */
    queries: jsonb("queries").$type<string[]>(),
    /** Companies the agent proposed, before dedup. */
    candidatesFound: integer("candidates_found").notNull().default(0),
    /** Companies that were genuinely new and got inserted. */
    suppliersAdded: integer("suppliers_added").notNull().default(0),
    error: text("error"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (table) => [index("research_run_request_idx").on(table.requestId)],
);

export const MATCH_STATUSES = ["candidate", "presented", "selected", "rejected"] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

/** Ranked supplier candidates for a request (the Top 5). */
export const match = pgTable(
  "match",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    supplierId: text("supplier_id")
      .notNull()
      .references(() => supplier.id, { onDelete: "cascade" }),
    rank: integer("rank").notNull(),
    compatibilityScore: integer("compatibility_score").notNull(),
    confidenceScore: integer("confidence_score").notNull(),
    riskLevel: text("risk_level").$type<RiskLevel>().notNull().default("medium"),
    status: text("status").$type<MatchStatus>().notNull().default("presented"),
    /** Per-criterion detail behind `compatibility_score` (E5) — which criteria
     *  matched, which could not be checked, and how the modifiers landed. The
     *  score is worthless to a buyer without the reason, and to us without an
     *  audit trail when someone asks why rank 1 is rank 1. */
    scoreBreakdown: jsonb("score_breakdown"),
    /** Which version of the specification (`request_spec`) this was made
     *  against (V19). Null on rows that predate specifications. */
    specVersion: integer("spec_version"),
    /** Which version of the KPI profile (`kpi_profile`) weighed it. */
    profileVersion: integer("profile_version"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("match_request_idx").on(table.requestId),
    uniqueIndex("match_request_supplier_uq").on(table.requestId, table.supplierId),
  ],
);

// ─────────────────────────────────────────────────────────────────────────────
// Phase P — the transaction spine (ADR-002, accepted 2026-08-29).
//
// The validated parcours: demande → Top-N → the BUYER picks who to solicit →
// OSI sends → soumissions come back → the buyer accepts ONE → that opens the
// `deal` (the "dossier de transaction") → contracts → signatures → commande.
//
// Two rules run through every table here:
//   1. EXTERNAL PARTIES ARE ROWS, NEVER USERS. A supplier, carrier, customs
//      broker or inspector has no account (owner, 2026-08-29). References to
//      them are nullable and always paired with a NAME SNAPSHOT, the same
//      tombstone pattern audit_log uses — the record must stay readable when
//      the referenced row is gone.
//   2. EVERY BUYER-FACING TABLE IS WORKSPACE-SCOPED and indexed on it.
//
// order_milestone, document, payment and message_thread deliberately do NOT
// exist yet: they land with their own phases (P7-P10), shaped by what those
// screens actually need rather than guessed five phases ahead.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Why a round closed.
 *
 * `target_reached` — enough offers came in (`target_offers`); nobody waited.
 * `deadline`       — `closes_at` passed.
 * `early`          — staff decided not to wait; `early_note` says why.
 * `withdrawn`      — the buyer cancelled the request while the round was
 *                    open. The only reason that does NOT lead to the pack
 *                    review: there is no request left to review offers for.
 */
export const ROUND_CLOSE_REASONS = ["target_reached", "deadline", "early", "withdrawn"] as const;
export type RoundCloseReason = (typeof ROUND_CLOSE_REASONS)[number];

/**
 * The NUMBER a supplier wears on a request, for its buyer (2026-12-28).
 *
 * A buyer reads « Fournisseur 2 » until the mandate is signed, and the number
 * must not move: the report, the pack, an email sent last week and the
 * mandate itself all say « Fournisseur 2 » and must mean the same company.
 * `match` cannot hold it (matching is delete-then-insert) and neither can
 * `quote` (a supplier is numbered before it is asked), so it has its own row,
 * written once by `aliasNumbers` (src/server/supplier-identity.ts) the first
 * time the pair is shown, and never updated.
 *
 * `supplier_id` is NOT a foreign key on purpose: a supplier merged or deleted
 * must not free its number for another company on the same request.
 */
export const requestSupplierAlias = pgTable(
  "request_supplier_alias",
  {
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    supplierId: text("supplier_id").notNull(),
    number: integer("number").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.requestId, table.supplierId] }),
    uniqueIndex("request_supplier_alias_number_uq").on(table.requestId, table.number),
  ],
);

/**
 * One round of solicitation for a request (Phase V · V06, 2026-11-14).
 *
 * A round is a BATCH and a CLOCK: the RFQs that left together, and the single
 * deadline they share (owner, 2026-11-14 — the window runs per round, not per
 * supplier). `closes_at` is stored, never recomputed from the setting: a
 * later change to the configured delay must not move a round already open,
 * which is also why `window_hours` and `target_offers` are SNAPSHOTS of the
 * settings as they stood when the round opened.
 *
 * A relaunch (V11) opens round 2, 3… with a clock of its own; offers held from
 * an earlier round stay on their quotes.
 *
 * HOW IT ENDED (V07). `closed_at` null = the round is open. Everything that
 * closes one goes through `closeRound` (src/server/rfq-window.ts), which
 * writes the closing columns in the one conditional update that decides who
 * closed it — so they are always set together, and never rewritten.
 */
export const rfqRound = pgTable(
  "rfq_round",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    /** 1 for the first batch; a relaunch increments it. */
    roundNo: integer("round_no").notNull(),
    /** The instant the batch left — the round's clock starts here. */
    openedAt: timestamp("opened_at").notNull().defaultNow(),
    closesAt: timestamp("closes_at").notNull(),
    windowHours: integer("window_hours").notNull(),
    targetOffers: integer("target_offers").notNull(),
    openedBy: text("opened_by").references(() => user.id, { onDelete: "set null" }),
    openedByName: text("opened_by_name"),
    /** Null while the round is open. */
    closedAt: timestamp("closed_at"),
    closeReason: text("close_reason").$type<RoundCloseReason>(),
    /** Who closed it — staff for `early`, the buyer who cancelled for
     *  `withdrawn`. Null with a non-null `closed_at` means THE SYSTEM did:
     *  the deadline sweep, or the offer that reached the target. */
    closedBy: text("closed_by").references(() => user.id, { onDelete: "set null" }),
    closedByName: text("closed_by_name"),
    /** Why staff stopped waiting. Required for `early`, null otherwise. */
    earlyNote: text("early_note"),
    /** The specification this round's RFQs carried (V19). One per round:
     *  every supplier in a round is asked the same thing. Null on rounds that
     *  predate specifications. */
    specVersion: integer("spec_version"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    // Also what settles two "send" clicks arriving together: both compute the
    // same round number, and the second insert is refused.
    uniqueIndex("rfq_round_request_no_uq").on(table.requestId, table.roundNo),
  ],
);

export const QUOTE_STATUSES = ["requested", "received", "declined", "accepted", "expired"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

/**
 * WHY a quote was declined — the distinction `status` alone destroys.
 *
 * `declined` used to carry three unrelated facts at once, and the third is the
 * majority by volume: the supplier refused, the supplier never answered, or
 * the BUYER picked someone else and the siblings were closed automatically.
 *
 * For the supplier graph (ADR Part I §6) those are opposites. "Lost to a
 * competitor" says nothing about a supplier — they may have answered fast with
 * a fine offer. "Never answered" is the strongest negative signal the platform
 * can own, and it cannot be scraped from anywhere. Folding them together
 * poisons the data the whole demand-pull strategy rests on, at the source.
 */
export const QUOTE_DECLINE_REASONS = [
  "supplier_declined",
  "no_response",
  "lost",
  /**
   * The round closed before this supplier's deadline did (V07): staff stopped
   * waiting, enough offers were already in, or the buyer withdrew. That is a
   * fact about OSI's side, NOT about the supplier — they may well have been
   * about to answer — so it must never be counted with `no_response`.
   */
  "closed_before_deadline",
  /**
   * The round closed and the RFQ had never reached this supplier (V07): a
   * refused address, a batch that died half way. Whatever closed the round,
   * deadline included — silence from someone who was not asked is not
   * silence. Also OSI's side, and the one a person should look at: it means
   * a confirmed shortlist entry was never actually solicited.
   */
  "not_reached",
] as const;
export type QuoteDeclineReason = (typeof QUOTE_DECLINE_REASONS)[number];

/**
 * Which route an ANSWER came by (Phase V · V08).
 *
 * `staff`  — the supplier answered by email and a staff member keyed it in.
 * `portal` — the supplier entered it themselves (slice 2; nothing writes it
 *            before the portal exists).
 *
 * The two are not equally first-hand, and a reader comparing offers is owed
 * the difference: a `staff` offer is OSI's transcription of an email, with
 * the answer time a person typed; a `portal` offer is the supplier's own
 * entry, stamped by the platform.
 */
export const QUOTE_CHANNELS = ["portal", "staff"] as const;
export type QuoteChannel = (typeof QUOTE_CHANNELS)[number];

/** A soumission: one supplier asked for one request. The buyer picks WHO is
 *  asked (owner 2026-08-29), staff send and record what comes back.
 *
 *  This table is also where the moat accumulates (ADR-001 S6): `requested_at`
 *  → `responded_at` is a real response time, and MOQ / lead time / price are
 *  exactly the facts that cannot be scraped off a website. */
export const quote = pgTable(
  "quote",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Null once a supplier row is deleted — `supplier_name` carries on. */
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    supplierName: text("supplier_name").notNull(),
    status: text("status").$type<QuoteStatus>().notNull().default("requested"),

    // ── what came back (all null until status = received) ────────────────
    /** Minor units (cents). Money is stored as an integer and a currency, and
     *  NEVER converted — a rate source does not exist (ADR-002). */
    amountCents: bigint("amount_cents", { mode: "number" }),
    currency: text("currency"),
    /** Free text on purpose: "5 000 unités", "12 palettes" — the buyer's own
     *  wording, not something to compute with. */
    quantity: text("quantity"),
    moq: text("moq"),
    leadTimeDays: integer("lead_time_days"),
    incoterm: text("incoterm"),
    paymentTerms: text("payment_terms"),
    validUntil: timestamp("valid_until"),
    notes: text("notes"),

    /** Set whenever `status` is `declined`; null otherwise. See
     *  QUOTE_DECLINE_REASONS for why the status alone is not enough. */
    declineReason: text("decline_reason").$type<QuoteDeclineReason>(),

    // ── trail ────────────────────────────────────────────────────────────
    /** When the BUYER asked OSI to solicit this supplier. */
    requestedAt: timestamp("requested_at").notNull().defaultNow(),
    requestedBy: text("requested_by").references(() => user.id, { onDelete: "set null" }),
    /**
     * When OSI actually sent the request to the supplier.
     *
     * Two ways it gets stamped, and they must not be confused:
     *  • REPORT flow — a human act, by email, outside the platform; staff
     *    press « Marquer comme envoyée » afterwards (`markQuoteSentFn`).
     *  • PACK flow — the platform sends the RFQ itself (`sendRfqBatch`, V06)
     *    and stamps this only once the message has been handed to the mail
     *    provider or safely queued. So on that flow a null here means exactly
     *    "this supplier has not been written to", and is something to act on.
     *
     * Without it the response time measured `requested_at → responded_at`,
     * which is OSI's own lag PLUS the supplier's. That is not what ADR Part I
     * §6 promises: supplier responsiveness is the unscrapable signal, and a
     * slow afternoon at OSI's end was being recorded as a slow supplier.
     * Null on rows created before 2026-09-12 and whenever the request has not
     * gone out — report-flow readers fall back to `requested_at` and say so.
     */
    sentAt: timestamp("sent_at"),
    /** The specification the RFQ carried when it left — and therefore the one
     *  the supplier's offer answers (V19). Stamped with `sent_at`. An offer
     *  answering version 1 ranked against version 2 is the error nobody
     *  notices; this column is what lets someone notice. */
    specVersion: integer("spec_version"),
    sentBy: text("sent_by").references(() => user.id, { onDelete: "set null" }),
    /** The round this solicitation belongs to (V06). Null on the report flow,
     *  and on a confirmed shortlist entry whose batch has not left yet — a
     *  quote outside a round has no clock (decision D9). */
    roundId: text("round_id").references(() => rfqRound.id, { onDelete: "set null" }),
    /**
     * When the supplier actually answered — the response-time signal.
     *
     * On the `staff` channel this is what the person keying the offer in
     * SAYS it was (V08), not the moment they typed it: an offer emailed on
     * Tuesday and entered on Thursday answered on Tuesday. Stamping the
     * typing time was the `sent_at` mistake from the other end — OSI's lag
     * recorded as the supplier's.
     */
    respondedAt: timestamp("responded_at"),
    /** The route the answer came by. Null until there IS an answer — a
     *  solicitation still waiting has no channel yet — and cleared when a
     *  supplier is asked again. */
    channel: text("channel").$type<QuoteChannel>(),
    /** The staff member who entered or last corrected the offer. Set = "this
     *  did not come from the supplier's own hands" — true of every `staff`
     *  offer, and of a `portal` offer staff later corrected. Not "staff keyed
     *  it because the supplier has no account": since the portal, staff entry
     *  is one of two routes, not the only one. */
    recordedBy: text("recorded_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("quote_request_idx").on(table.requestId),
    index("quote_org_idx").on(table.organizationId),
    index("quote_supplier_idx").on(table.supplierId),
    // One solicitation per supplier per request; re-asking updates the row.
    uniqueIndex("quote_request_supplier_uq").on(table.requestId, table.supplierId),
    // NO SPLITTING (owner 2026-08-29, "étape 09: pas de répartitions"): a
    // request results in AT MOST ONE accepted offer, and therefore one
    // dossier. Enforced as a partial unique index rather than a check in the
    // server fn, because two acceptances arriving together would both pass an
    // application-side check — the same reasoning as the supplier dedup key.
    // A buyer who genuinely wants two suppliers opens two requests.
    uniqueIndex("quote_one_accepted_per_request_uq")
      .on(table.requestId)
      .where(sql`${table.status} = 'accepted'`),
  ],
);

/** What made a KPI #2 run happen. Stored so that a reader of the history can
 *  tell a ranking that changed because an offer did from one a person asked
 *  for. */
export const KPI_RUN_TRIGGERS = [
  /** The round closed — the first ranking. */
  "round_closed",
  /** A late-keyed answer joined the round (V08). */
  "offer_added",
  /** Staff corrected an offer's figures. */
  "offer_corrected",
  /** An offer left the round — staff declined it during the review. */
  "offer_removed",
  /** A staff member asked for a recomputation (e.g. after a verification
   *  result landed). */
  "manual",
  /** A partner's figure was added, corrected or withdrawn on an offer of the
   *  round (V22). Since V24 those figures are inputs of the ranking: this
   *  writes a new run whenever the figure counts. */
  "enrichment_changed",
  /** A staff member stored or removed an exchange rate on the pack under
   *  review (V24): what can be converted, and so compared, changed. */
  "fx_rates_changed",
] as const;
export type KpiRunTrigger = (typeof KPI_RUN_TRIGGERS)[number];

/**
 * The link that turns an RFQ's reader into a supplier account (Phase V · V15).
 *
 * One row per RFQ email that carried a link: which quote it was about, which
 * contact it was sent to, and what became of it. The link is the vouching —
 * it was sent to an address OSI holds for that supplier, so whoever opens it
 * controls that mailbox — and it is what makes "no unsolicited supplier
 * signup" enforceable: an account can only come from a row here.
 *
 * The TOKEN IS NEVER STORED. `token_hash` is its SHA-256; a read of this
 * table, a backup or a log line gives nobody a working link.
 *
 * `opened_at` and `registered_user_id` are also the first two steps of the
 * response funnel (V17): invited → opened → registered.
 */
export const rfqInvitation = pgTable(
  "rfq_invitation",
  {
    id: text("id").primaryKey(),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    /** The contact the email went to. Set null if the contact is removed
     *  later: the invitation's history survives the address book. */
    contactId: text("contact_id").references(() => supplierContact.id, { onDelete: "set null" }),
    /** The address the link was sent to, as it was — the account it creates
     *  gets exactly this email, whatever the contact row says by then. */
    email: text("email").notNull(),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    /** First time the link was opened. */
    openedAt: timestamp("opened_at"),
    /** The account this invitation created or was attached to. Non-null =
     *  used: the link no longer registers anyone. */
    registeredUserId: text("registered_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    registeredAt: timestamp("registered_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("rfq_invitation_token_uq").on(table.tokenHash),
    index("rfq_invitation_quote_idx").on(table.quoteId),
  ],
);

/**
 * A case opened with a partner about ONE offer (Phase V · V22).
 *
 * Staff open it (decision D10): "ask our transport partner what it costs to
 * bring THIS supplier's goods here". What the partner answers is a
 * `partner_enrichment`. At most one live case per offer per partner kind —
 * two freight figures on one offer would leave the pack to choose between
 * them, and nothing has said how.
 *
 * - `open`       waiting on the partner
 * - `answered`   an enrichment is on record (a later one supersedes it)
 * - `cancelled`  staff withdrew it; its enrichments no longer count
 */
export const PARTNER_CASE_STATUSES = ["open", "answered", "cancelled"] as const;
export type PartnerCaseStatus = (typeof PARTNER_CASE_STATUSES)[number];

export const partnerCase = pgTable(
  "partner_case",
  {
    id: text("id").primaryKey(),
    partnerId: text("partner_id")
      .notNull()
      .references(() => partner.id, { onDelete: "restrict" }),
    /** The offer it is about. */
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    /** Denormalised from the quote: every list of cases is per request. */
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    /** The partner's kind when the case was opened — the slot being filled. */
    kind: text("kind").$type<PartnerKind>().notNull(),
    status: text("status").$type<PartnerCaseStatus>().notNull().default("open"),
    /** What staff ask the partner, in their own words. */
    brief: text("brief"),
    /** The provider's own id for the case, when it has one (`manual`: never). */
    externalRef: text("external_ref"),
    openedBy: text("opened_by").references(() => user.id, { onDelete: "set null" }),
    openedByName: text("opened_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("partner_case_quote_idx").on(table.quoteId),
    index("partner_case_partner_idx").on(table.partnerId),
    index("partner_case_request_idx").on(table.requestId),
  ],
);

/**
 * What a partner adds to an offer (V22): a cost only a partner knows —
 * freight, insurance, duties, an inspection.
 *
 * IMMUTABLE AND VERSIONED: a corrected figure is a new row with the next
 * `version`, and the latest version of a live case is the one that counts.
 * The earlier figure stays, because a pack may already have been sent with
 * it.
 *
 * It has ITS OWN currency and ITS OWN validity. A freight quote in USD on an
 * offer in EUR is not added to it (decision D7: no amount is ever converted
 * on a rate nobody stored), and a figure past its `valid_until` is shown as
 * expired, not used.
 */
export const partnerEnrichment = pgTable(
  "partner_enrichment",
  {
    id: text("id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => partnerCase.id, { onDelete: "cascade" }),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    /** Which line of the offer's cost it fills (`EnrichmentKind`). */
    kind: text("kind").$type<EnrichmentKind>().notNull(),
    amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
    currency: text("currency").notNull(),
    /**
     * How many of the SUPPLIER'S pricing units this figure covers (V24) —
     * "1 310 USD for 20 000 units". The supplier quotes a unit price and a
     * partner a figure for a shipment: without this number the two are not on
     * the same basis and cannot be added (owner, 2026-11-19). Null = not
     * said: the figure is shown, and added to nothing.
     */
    units: doublePrecision("units"),
    /** Whatever else the partner said — route, transit time, conditions. */
    details: jsonb("details").$type<{ note?: string }>(),
    validUntil: timestamp("valid_until"),
    /** `staff` = recorded by OSI on the partner's behalf; `portal` = entered
     *  by the partner in the Partner Hub (V23). */
    channel: text("channel").$type<QuoteChannel>().notNull().default("staff"),
    version: integer("version").notNull().default(1),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("partner_enrichment_quote_idx").on(table.quoteId),
    uniqueIndex("partner_enrichment_case_version_uq").on(table.caseId, table.version),
  ],
);

/**
 * KPI #2 results — the ranking of the OFFERS a round closed with (Phase V ·
 * V09). One row per offer per run.
 *
 * APPEND-ONLY. A recomputation writes a new run (`run_id`) and never touches
 * an earlier one, which is V6's "en conservant l'ancien ordre pour audit":
 * the question "what order were these offers in before the correction?" is
 * answered by rows, not by a log line. The CURRENT ranking of a round is its
 * most recent run.
 *
 * KPI #1 is NOT here. It scores a supplier against a request before anyone
 * is asked, so it has no offer to hang on; it lives where it always has, on
 * `match` (`compatibility_score`, `score_breakdown`). A `kpi` discriminator
 * column that only ever held 2 would have read as if it did.
 */
export const kpiResult = pgTable(
  "kpi_result",
  {
    id: text("id").primaryKey(),
    /** Groups the rows of one computation. */
    runId: text("run_id").notNull(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    roundId: text("round_id")
      .notNull()
      .references(() => rfqRound.id, { onDelete: "cascade" }),
    quoteId: text("quote_id")
      .notNull()
      .references(() => quote.id, { onDelete: "cascade" }),
    /** 1 = best. Total within a run — no two offers share a rank. */
    rank: integer("rank").notNull(),
    /** Hundredths of a point: 8725 = 87.25 out of 100. An integer for the
     *  same reason money is one. */
    score: integer("score").notNull(),
    /** `Kpi2Breakdown` (src/lib/kpi2.ts): per-factor state, points and
     *  weight, the notes, and the offer EXACTLY as it was scored. */
    breakdown: jsonb("breakdown").notNull(),
    /** Which rules produced this — `KPI2_VERSION`. */
    formulaVersion: text("formula_version").notNull(),
    /** sha-256 of everything the run depended on (`kpi2Fingerprint`). Same
     *  for every row of a run. A recomputation whose fingerprint equals the
     *  latest run's writes nothing: identical inputs are not a new result. */
    inputsHash: text("inputs_hash").notNull(),
    trigger: text("trigger").$type<KpiRunTrigger>().notNull(),
    /** The specification the ranked offers answered, and the KPI profile
     *  whose weights ranked them (V19). Same on every row of a run. Null on
     *  runs that predate both. */
    specVersion: integer("spec_version"),
    profileVersion: integer("profile_version"),
    /** Same instant on every row of a run. */
    computedAt: timestamp("computed_at").notNull(),
  },
  (table) => [
    uniqueIndex("kpi_result_run_quote_uq").on(table.runId, table.quoteId),
    index("kpi_result_round_idx").on(table.roundId, table.computedAt),
    index("kpi_result_request_idx").on(table.requestId),
  ],
);

export const PACK_STATUSES = [
  "pending",
  /** Sent to the buyer — frozen from that instant. */
  "released",
  /** Staff refused to send it; the request is `unfulfilled`. */
  "refused",
  /** The buyer cancelled the request while the pack was still pending.
   *  Not `refused`: nobody at OSI decided anything. */
  "withdrawn",
] as const;
export type PackStatus = (typeof PACK_STATUSES)[number];

/**
 * The Decision Pack — what a buyer is SHOWN (Phase V · V10).
 *
 * It has no content of its own: it points at offers (`quote`) and at the
 * ranking they were ordered by (`kpi_result`). What it adds is MEMORY — which
 * offers, in which order, built from which run — so that "what did the buyer
 * see when they chose?" is answered by rows that do not move, not by
 * re-reading tables that do.
 *
 * `pending` while staff review it: its items are rebuilt whenever the round's
 * offers or their ranking change (a late-keyed answer, a correction, a
 * decline). Releasing it (V11) is what freezes it; nothing rebuilds a pack
 * that is no longer pending.
 *
 * One pending pack per request at a time (`decision_pack_one_pending_uq`). A
 * request can collect several over its life — a released pack whose offer
 * expired sends it back to a new round, which builds a new one.
 *
 * RELEASE IS THE IRREVERSIBLE ACT (V11). `released_by` null on a released
 * pack means the SYSTEM released it (automatic mode, V14) and nothing else:
 * a staff member whose account was later deleted is told apart by
 * `released_by_name`, which is why the name is a snapshot and not a join.
 */
export const decisionPack = pgTable(
  "decision_pack",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** The round whose close last built it. */
    roundId: text("round_id")
      .notNull()
      .references(() => rfqRound.id, { onDelete: "cascade" }),
    status: text("status").$type<PackStatus>().notNull().default("pending"),
    /** `pack.release_mode` AS IT STOOD when the pack was created — a later
     *  change to the setting must not change how a pack already waiting is
     *  released. */
    releaseMode: text("release_mode").$type<ReleaseMode>().notNull(),
    /** The KPI #2 run (`kpi_result.run_id`) the items were built from. Null
     *  when the round holds no offer: the pack exists all the same, because
     *  a person still has to decide between relaunching and refusing. */
    kpiRunId: text("kpi_run_id"),
    /** When the items were last (re)built. */
    builtAt: timestamp("built_at").notNull().defaultNow(),
    // ── the desk (V11) ───────────────────────────────────────────────────
    /** Whose desk it is on. Null = nobody has taken it — shown as such. */
    assignedTo: text("assigned_to").references(() => user.id, { onDelete: "set null" }),
    assignedToName: text("assigned_to_name"),
    /**
     * The exchange rates this pack's landed costs were computed with (V24):
     * each one entered by a staff member, with its source and its date.
     * Money is never converted on a rate nobody stored (decision D7) — a
     * pair absent from here is simply not converted. Frozen with the pack
     * once it is released.
     */
    fxRates: jsonb("fx_rates").$type<FxRate[]>(),
    releasedAt: timestamp("released_at"),
    releasedBy: text("released_by").references(() => user.id, { onDelete: "set null" }),
    releasedByName: text("released_by_name"),
    /** Why it was refused — required, and what the buyer is told. */
    refusedReason: text("refused_reason"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("decision_pack_request_idx").on(table.requestId),
    index("decision_pack_org_idx").on(table.organizationId),
    // Also what settles two builds arriving together: the second insert is
    // refused and that caller rebuilds the pack the first one made.
    uniqueIndex("decision_pack_one_pending_uq")
      .on(table.requestId)
      .where(sql`${table.status} = 'pending'`),
  ],
);

/**
 * One offer in a pack.
 *
 * `rank_computed` is where KPI #2 put it; `rank_shown` is where the buyer
 * sees it. They are equal until a person corrects the order (V11) — and the
 * pair is the point: with only one, "would the automatic release have shown
 * the same thing?" cannot be asked. `rank_shown` NULL = a person took the
 * offer OUT of what the buyer is shown; the row stays, so the pack still
 * says what was computed and what was withheld.
 *
 * `offer` is a FROZEN COPY of the figures and of what was known about the
 * supplier when the item was built. The quote row can be corrected, expire
 * or lose its supplier afterwards; the pack must still read as it did.
 */
export const decisionPackItem = pgTable(
  "decision_pack_item",
  {
    id: text("id").primaryKey(),
    packId: text("pack_id")
      .notNull()
      .references(() => decisionPack.id, { onDelete: "cascade" }),
    /** Null once the quote row is gone — `offer` carries on. */
    quoteId: text("quote_id").references(() => quote.id, { onDelete: "set null" }),
    /** The ranking row this item was built from — the "why" of its rank. */
    kpiResultId: text("kpi_result_id").references(() => kpiResult.id, { onDelete: "set null" }),
    rankComputed: integer("rank_computed").notNull(),
    rankShown: integer("rank_shown"),
    offer: jsonb("offer").$type<PackOfferSnapshot>().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("decision_pack_item_pack_idx").on(table.packId),
    uniqueIndex("decision_pack_item_pack_quote_uq").on(table.packId, table.quoteId),
  ],
);

export const PACK_EVENT_ACTIONS = [
  /** Released as built. */
  "approved",
  /** Released after a person changed the order or took offers out. */
  "corrected",
  /** A new round was opened for more suppliers; the pack stays pending. */
  "relaunched",
  "refused",
  /** Taken, handed over or put back — `payload.to` is null when put back. */
  "assigned",
  /** Released as built by the SYSTEM, the moment its round closed (V14):
   *  the pack's stored mode was `automatic`. Never has an actor. */
  "auto_released",
  /** An `automatic` pack the system did NOT release — its round closed with
   *  no offer (`payload.reason`). Never has an actor. From this row on the
   *  pack is a person's: no later close releases it by itself. */
  "held",
  /** An exchange rate was stored on, or removed from, the pack (V24) —
   *  `payload.note` says which. The pack stays pending. */
  "rates_changed",
] as const;
export type PackEventAction = (typeof PACK_EVENT_ACTIONS)[number];

/**
 * What was DONE to a pack, by whom, and why (Phase V · V11).
 *
 * Permanent, beside the pack — NOT `audit_log`, which is purged at three
 * months. These rows are how "how often did review change the pack?" is
 * answered a year later (V14), and how a correction's reason is still
 * readable when someone asks why the buyer saw that order.
 *
 * `payload` holds what changed: the correction's note and moves, the
 * relaunch's suppliers and what each had been closed as, the refusal's
 * reason, the assignee.
 */
export const decisionPackEvent = pgTable(
  "decision_pack_event",
  {
    id: text("id").primaryKey(),
    packId: text("pack_id")
      .notNull()
      .references(() => decisionPack.id, { onDelete: "cascade" }),
    action: text("action").$type<PackEventAction>().notNull(),
    /** Null actor = the system (an automatic release, V14). */
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    actorName: text("actor_name"),
    payload: jsonb("payload"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("decision_pack_event_pack_idx").on(table.packId, table.createdAt)],
);

export const DEAL_STATUSES = [
  "open",
  "contracting",
  "in_production",
  "shipping",
  "delivered",
  /** The buyer has confirmed reception and rated the deal. Closing is a
   *  SEPARATE, staff act (owner 2026-08-29: "closed by staff, after buyer
   *  review with satisfaction") — so a dossier can never be closed over a
   *  buyer who has not spoken. */
  "reviewed",
  "closed",
  "cancelled",
] as const;
export type DealStatus = (typeof DEAL_STATUSES)[number];

/** The "dossier de transaction" — created automatically when the buyer
 *  accepts a quote (brief §4 steps 1-2). Everything downstream hangs here. */
export const deal = pgTable(
  "deal",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** The need it came from, and the offer that opened it. Both `set null`:
     *  a deal outlives the paperwork that produced it. */
    requestId: text("request_id").references(() => request.id, { onDelete: "set null" }),
    quoteId: text("quote_id").references(() => quote.id, { onDelete: "set null" }),
    /** The Decision Pack the buyer chose this offer FROM (Phase V · V13).
     *  Null on the report flow, where the buyer picks from their own quote
     *  list. With it, "what was the buyer looking at when they chose?" is one
     *  join: the pack's items are frozen copies, in the order shown. */
    decisionPackId: text("decision_pack_id").references(() => decisionPack.id, {
      onDelete: "set null",
    }),
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    supplierName: text("supplier_name").notNull(),
    title: text("title").notNull(),
    status: text("status").$type<DealStatus>().notNull().default("open"),
    amountCents: bigint("amount_cents", { mode: "number" }),
    currency: text("currency"),
    incoterm: text("incoterm"),
    openedAt: timestamp("opened_at").notNull().defaultNow(),
    /**
     * When the buyer's identity was DISCLOSED to the supplier (Phase V · V25,
     * decision D6). Before a dossier opens a supplier reads a specification
     * and never who is buying; disclosure happens when the deal opens, and it
     * is a step somebody's code takes on purpose (`discloseBuyer` in
     * src/server/dossier.ts) — never the side effect of a join. Null = the
     * supplier's page still says "OSI's client".
     */
    buyerDisclosedAt: timestamp("buyer_disclosed_at"),
    buyerDisclosedByName: text("buyer_disclosed_by_name"),
    /**
     * When the SUPPLIER's identity was revealed to the buyer (2026-12-28).
     *
     * Until then the buyer reads « Fournisseur 2 »: no name, no website, no
     * offer file. The reveal happens when the buyer's signature lands on the
     * OSI mandate of this dossier — `revealIdentities` in
     * src/server/supplier-identity.ts, called by the one function every
     * signing path goes through — and it discloses the buyer to the supplier
     * in the same step. Null = still hidden. Never reset: nobody un-learns a
     * name.
     */
    supplierRevealedAt: timestamp("supplier_revealed_at"),
    /**
     * How many units are ordered — a NUMBER, confirmed by staff (2026-12-28).
     *
     * The offer's quantity is a sentence ("5 000 unités") and its price a
     * unit price: until this column there was no transaction amount on the
     * platform at all. OSI's commission is calculated on unit price × this
     * (src/lib/commission.ts). Null = not confirmed, and no commission.
     */
    unitsOrdered: doublePrecision("units_ordered"),
    unitsConfirmedAt: timestamp("units_confirmed_at"),
    unitsConfirmedByName: text("units_confirmed_by_name"),

    // ── closure, in two hands (owner 2026-08-29) ─────────────────────────
    // The BUYER reviews — confirms reception and says how it went. Then
    // STAFF close. Two acts, two actors, recorded separately: a dossier
    // closed without a review would hide exactly the signal we want.
    /** 1-5. Also the honest supplier-performance input ADR-001 S6 asked for:
     *  it cannot be scraped, it can only be earned on a real deal. */
    satisfaction: integer("satisfaction"),
    reviewComment: text("review_comment"),
    reviewedAt: timestamp("reviewed_at"),
    reviewedBy: text("reviewed_by").references(() => user.id, { onDelete: "set null" }),
    reviewedByName: text("reviewed_by_name"),
    closedAt: timestamp("closed_at"),
    closedBy: text("closed_by").references(() => user.id, { onDelete: "set null" }),
    closedByName: text("closed_by_name"),

    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("deal_org_idx").on(table.organizationId),
    index("deal_request_idx").on(table.requestId),
  ],
);

/**
 * Who is ON a dossier (Phase V · V25) — one row per party.
 *
 * The Transaction Room shows each party its own slice, and a slice is defined
 * by this row: the documents shared with it, the threads it is in. `role` is
 * the contracts' vocabulary (`CONTRACT_PARTY_ROLES`) so a party to the
 * dossier and a party to one of its contracts are named alike.
 *
 * Exactly one of the three references says WHO: the buyer's workspace, a
 * supplier, a partner. OSI's row has none — OSI is the platform. All three
 * are SET NULL with a name snapshot beside them: a dossier stays readable
 * after a supplier record is merged away or a partner is removed.
 */
export const dealParty = pgTable(
  "deal_party",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    role: text("role").$type<ContractPartyRole>().notNull(),
    organizationId: text("organization_id").references(() => organization.id, {
      onDelete: "set null",
    }),
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    partnerId: text("partner_id").references(() => partner.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    addedBy: text("added_by").references(() => user.id, { onDelete: "set null" }),
    addedByName: text("added_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("deal_party_deal_idx").on(table.dealId),
    index("deal_party_supplier_idx").on(table.supplierId),
    index("deal_party_partner_idx").on(table.partnerId),
    // A partner is on a dossier once.
    uniqueIndex("deal_party_partner_uq")
      .on(table.dealId, table.partnerId)
      .where(sql`${table.partnerId} is not null`),
  ],
);

/**
 * What has happened on a dossier, and when it was meant to (Phase V · V27;
 * P7's table, with the supplier able to write it).
 *
 * One row per (dossier, kind). `kind` is the vocabulary in
 * src/lib/milestones.ts — production started, production finished, shipped,
 * delivered; later tasks add inspection, booking and customs.
 *
 * NO STATUS COLUMN, and NO "LATE" FLAG. A milestone is done when
 * `completed_at` is set, and late when its `planned_at` has passed without
 * it — both derived every time it is read (`milestoneState`). A stored
 * "late" would need something to set it at midnight, and would be wrong
 * every time that something did not run.
 *
 * `channel` says who typed the last update — the party itself in its portal,
 * or staff on its behalf (the same distinction as an offer's). `updated_by_role`
 * is the SIDE it is attributed to, which is what the buyer is shown.
 */
export const orderMilestone = pgTable(
  "order_milestone",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    kind: text("kind").$type<MilestoneKind>().notNull(),
    plannedAt: timestamp("planned_at"),
    completedAt: timestamp("completed_at"),
    note: text("note"),
    channel: text("channel").$type<QuoteChannel>().notNull().default("staff"),
    updatedBy: text("updated_by").references(() => user.id, { onDelete: "set null" }),
    updatedByName: text("updated_by_name"),
    updatedByRole: text("updated_by_role").$type<ContractPartyRole>().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("order_milestone_deal_kind_uq").on(table.dealId, table.kind)],
);

export const DEAL_ISSUE_KINDS = ["nonconformity", "damage", "shortfall", "delay", "other"] as const;
export type DealIssueKind = (typeof DEAL_ISSUE_KINDS)[number];

/**
 * - `open`      raised, nothing settled — a dossier cannot be closed over it
 * - `resolved`  settled, with what was done about it (`resolution`)
 * - `disputed`  the parties do not agree on it. On record, and no longer
 *               `open` — see below for what that means for closing
 */
export const DEAL_ISSUE_STATUSES = ["open", "resolved", "disputed"] as const;
export type DealIssueStatus = (typeof DEAL_ISSUE_STATUSES)[number];

/**
 * Something that is not as agreed on a dossier (Phase V · V28): goods that do
 * not conform, damage, a shortfall, a delay.
 *
 * Raised by whoever sees it — an inspector, the buyer at reception, staff —
 * and tracked to a resolution, which is staff's to record: OSI is the one
 * party that speaks to every side. `raised_by_role` is the SIDE that raised
 * it, kept as a snapshot beside the person's name.
 *
 * A dossier is not closed while an issue is `open` (V31 enforces it). A
 * `disputed` one does not block: it is a disagreement on record, and keeping
 * a dossier open forever is not how a disagreement is settled.
 */
export const dealIssue = pgTable(
  "deal_issue",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    kind: text("kind").$type<DealIssueKind>().notNull(),
    description: text("description").notNull(),
    status: text("status").$type<DealIssueStatus>().notNull().default("open"),
    raisedBy: text("raised_by").references(() => user.id, { onDelete: "set null" }),
    raisedByName: text("raised_by_name").notNull(),
    raisedByRole: text("raised_by_role").$type<ContractPartyRole>().notNull(),
    /** The party that raised it — null for OSI. Decides who else reads it. */
    raisedByPartyId: text("raised_by_party_id").references(() => dealParty.id, {
      onDelete: "set null",
    }),
    resolution: text("resolution"),
    resolvedBy: text("resolved_by").references(() => user.id, { onDelete: "set null" }),
    resolvedByName: text("resolved_by_name"),
    resolvedAt: timestamp("resolved_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("deal_issue_deal_idx").on(table.dealId)],
);

/**
 * What happened on a CLOSED dossier, as facts about its supplier (Phase V ·
 * V31) — the moat ADR-001 describes: things nobody can scrape, earned on a
 * real deal.
 *
 * ONE ROW PER CLOSED DEAL, APPEND-ONLY, FACTS ONLY. No score is stored: KPI
 * #1 derives its adjustment from these rows every time it ranks
 * (`performanceAdjustment`, src/lib/supplier-performance.ts), so the formula
 * can be re-weighted without rewriting history — a stored score could not.
 *
 * `supplier_id` is SET NULL with a name snapshot: the facts outlive a
 * supplier record merged away. Platform-wide, not per workspace: how a
 * supplier performed for one buyer informs the next buyer's search, which is
 * the point — and no row names the buyer.
 */
export const supplierPerformance = pgTable(
  "supplier_performance",
  {
    id: text("id").primaryKey(),
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    supplierName: text("supplier_name").notNull(),
    dealId: text("deal_id").references(() => deal.id, { onDelete: "set null" }),
    /** Hours from the RFQ being sent to the offer being answered. Null when
     *  either instant is unknown (an offer keyed in with no send date). */
    responseHours: integer("response_hours"),
    /** The supplier's OWN steps (production) that had a planned day and were
     *  done — and how many of those were done after it. */
    supplierStepsPlanned: integer("supplier_steps_planned").notNull().default(0),
    supplierStepsLate: integer("supplier_steps_late").notNull().default(0),
    /** The dossier's delivery against its planned day — a fact about the
     *  dossier, not attributed to the supplier (a carrier can be late too).
     *  Null when no delivery date was planned. */
    deliveredLate: boolean("delivered_late"),
    /** The buyer's 1–5 at reception. */
    satisfaction: integer("satisfaction"),
    issuesRaised: integer("issues_raised").notNull().default(0),
    issuesResolved: integer("issues_resolved").notNull().default(0),
    issuesDisputed: integer("issues_disputed").notNull().default(0),
    closedAt: timestamp("closed_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("supplier_performance_supplier_idx").on(table.supplierId),
    // A dossier is closed once and remembered once.
    uniqueIndex("supplier_performance_deal_uq").on(table.dealId),
  ],
);

/**
 * An exchange on a dossier (Phase V · V25; P10's thread).
 *
 * A thread STATES WHO IS IN IT: `parties` holds the `deal_party` ids that can
 * read and answer. OSI is in every thread and is not listed — nothing on a
 * dossier is said without OSI, which is what a facilitated marketplace means.
 * A thread between the buyer and OSI therefore lists the buyer alone, and the
 * supplier, who is not in the list, does not know it exists.
 */
export const messageThread = pgTable(
  "message_thread",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    parties: jsonb("parties").$type<string[]>().notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
  },
  (table) => [index("message_thread_deal_idx").on(table.dealId)],
);

export const message = pgTable(
  "message",
  {
    id: text("id").primaryKey(),
    threadId: text("thread_id")
      .notNull()
      .references(() => messageThread.id, { onDelete: "cascade" }),
    /** Tombstone + snapshots: the exchange outlives its authors' accounts. */
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    /** Which side spoke — the party's role on the dossier at that moment. */
    authorRole: text("author_role").$type<ContractPartyRole>().notNull(),
    /** The party that spoke. Null for OSI, which has no need of one — and
     *  after the party's row is gone, when the role snapshot carries on. */
    authorPartyId: text("author_party_id").references(() => dealParty.id, {
      onDelete: "set null",
    }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("message_by_thread_idx").on(table.threadId, table.createdAt)],
);

/** Timeline of a deal — the `request_event` pattern: type + JSON params
 *  rendered client-side, so history re-reads in the viewer's language. */
export const dealEvent = pgTable(
  "deal_event",
  {
    id: text("id").primaryKey(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    message: text("message"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("deal_event_deal_idx").on(table.dealId)],
);

/** v1 ships TWO types (owner 2026-08-29); the other five from the brief §5
 *  (transporteur, courtier, inspection, NDA, annexes) join later without
 *  touching callers — the mapping lives in src/lib/contract-types.ts. */
/** `party_contract` (2026-12-28) is the odd one: a contract a PARTY brings —
 *  the buyer's or the supplier's own document, uploaded as a file, never
 *  drafted by OSI from a template. See src/server/party-contracts.ts. */
export const CONTRACT_TYPES = ["mandate_osi_client", "purchase_order", "party_contract"] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

export const CONTRACT_STATUSES = [
  "draft",
  "sent",
  "partially_signed",
  "signed",
  "voided",
  "expired",
] as const;
export type ContractStatus = (typeof CONTRACT_STATUSES)[number];

/** Display numbers: OSI-2026-0042 (brief §3.2) — per-year sequential and
 *  platform-global, the same trick request_id_seq uses. */
export const contractNumberSeq = pgSequence("contract_number_seq", { startWith: "1" });

/** One clause of a drafted contract. */
export type ContractSection = { heading: string; body: string };

/** The contract's TEXT, rendered once at draft time from
 *  src/lib/contract-templates.ts and then frozen (P5).
 *
 *  Stored rather than derived — the one place in this codebase where that is
 *  right. Everything else derived-at-read-time is a fact about the present
 *  (a filter, a signature count); this is a record of what the parties were
 *  shown. Editing a template must never rewrite a contract already signed,
 *  so the version that produced the text travels with it. `locale` is the
 *  language the document IS, not the language the reader wants. */
export type ContractContent = {
  version: number;
  locale: "fr" | "en";
  title: string;
  sections: ContractSection[];
};

export const contract = pgTable(
  "contract",
  {
    id: text("id").primaryKey(),
    /** Human-facing number, e.g. OSI-2026-0042. */
    number: text("number").notNull(),
    dealId: text("deal_id")
      .notNull()
      .references(() => deal.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    type: text("type").$type<ContractType>().notNull(),
    title: text("title").notNull(),
    status: text("status").$type<ContractStatus>().notNull().default("draft"),
    amountCents: bigint("amount_cents", { mode: "number" }),
    currency: text("currency"),
    incoterm: text("incoterm"),
    paymentTerms: text("payment_terms"),
    /** The rendered document (P5) — frozen at draft time. Null on contracts
     *  drafted before P5; the fiche offers staff a re-draft while `draft`. */
    content: jsonb("content").$type<ContractContent>(),
    /** A party's own contract (2026-12-28): the document IS this file, as
     *  the party uploaded it — there is no rendered text. Null on every
     *  contract OSI drafts. */
    fileId: text("file_id").references(() => file.id, { onDelete: "set null" }),
    /** Which side brought the document. Null on every contract OSI drafts. */
    providedBy: text("provided_by").$type<"buyer" | "supplier">(),
    /** Échéance. "Expired" is derived at READ time from this, no cron — the
     *  same rule the Recommandé tier follows. */
    dueAt: timestamp("due_at"),
    sentAt: timestamp("sent_at"),
    signedAt: timestamp("signed_at"),
    voidedAt: timestamp("voided_at"),
    voidedReason: text("voided_reason"),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdByName: text("created_by_name"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("contract_number_uq").on(table.number),
    index("contract_deal_idx").on(table.dealId),
    index("contract_org_idx").on(table.organizationId),
  ],
);

export const CONTRACT_PARTY_ROLES = [
  "buyer",
  "osi",
  "supplier",
  "carrier",
  "customs_broker",
  "inspector",
  "other",
] as const;
export type ContractPartyRole = (typeof CONTRACT_PARTY_ROLES)[number];

/** How a signature was obtained. Decided by WHO the party is (owner
 *  2026-08-29): a party with an account signs in the platform, a party
 *  without one signs offline and staff upload the countersigned PDF. */
export const SIGNATURE_METHODS = ["in_platform", "manual_upload"] as const;
export type SignatureMethod = (typeof SIGNATURE_METHODS)[number];

export const SIGNATURE_STATUSES = ["pending", "signed", "declined"] as const;
export type SignatureStatus = (typeof SIGNATURE_STATUSES)[number];

/** A party to a contract — A ROW, NEVER A USER (the whole point of ADR-002
 *  decision 2). `user_id` is set only when the party happens to BE a platform
 *  user (the buyer, or OSI); for everyone else the name and email snapshots
 *  are the only identity, and that is enough to hold a signature against. */
export const contractParty = pgTable(
  "contract_party",
  {
    id: text("id").primaryKey(),
    contractId: text("contract_id")
      .notNull()
      .references(() => contract.id, { onDelete: "cascade" }),
    role: text("role").$type<ContractPartyRole>().notNull(),
    /** Set ONLY for parties that have an account — they sign in-platform. */
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    organizationId: text("organization_id").references(() => organization.id, {
      onDelete: "set null",
    }),
    supplierId: text("supplier_id").references(() => supplier.id, { onDelete: "set null" }),
    /** Snapshots — the durable identity. Never null. */
    name: text("name").notNull(),
    email: text("email"),
    /** A non-required party appears on the contract but does not block
     *  "signed" — that is what makes the 2/4 indicator meaningful. */
    required: boolean("required").notNull().default(true),

    signatureStatus: text("signature_status").$type<SignatureStatus>().notNull().default("pending"),
    method: text("method").$type<SignatureMethod>(),
    signedAt: timestamp("signed_at"),
    /** Who actually put their name to it, as stated at signing time. */
    signedByName: text("signed_by_name"),
    /** The countersigned PDF, for manual_upload parties. */
    signedFileId: text("signed_file_id").references(() => file.id, { onDelete: "set null" }),
    /** in_platform: ip + user agent. manual_upload: who recorded it, when. */
    evidence: jsonb("evidence").$type<Record<string, unknown>>(),
    remindedAt: timestamp("reminded_at"),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("contract_party_contract_idx").on(table.contractId)],
);

/** The contract's OWN trail — deliberately NOT audit_log, which the owner
 *  purges at 3 months (AUDIT_RETENTION_MONTHS). Signature evidence has to
 *  outlive that, so it lives here, beside the contract, permanently. Actor
 *  ids are TOMBSTONES (no FK) for the same reason audit_log dropped its. */
export const contractEvent = pgTable(
  "contract_event",
  {
    id: text("id").primaryKey(),
    contractId: text("contract_id")
      .notNull()
      .references(() => contract.id, { onDelete: "cascade" }),
    /** contract.created · .sent · .signed · .reminded · .voided … */
    type: text("type").notNull(),
    actorId: text("actor_id"),
    actorName: text("actor_name"),
    /** The party this event concerns, when it concerns one. */
    partyId: text("party_id"),
    partyName: text("party_name"),
    detail: jsonb("detail").$type<Record<string, unknown>>(),
    at: timestamp("at").notNull().defaultNow(),
  },
  (table) => [index("contract_event_contract_idx").on(table.contractId, table.at)],
);

/** Generic file store (E3) — workspace-scoped; bytes live behind src/server/storage.ts. */
/**
 * What a stored document IS (Phase P8, first slice 2026-09-12).
 *
 * ADR Part II §6 lists a fuller vocabulary — invoice, certificate, customs,
 * inspection, packing list, B/L, signed contract, annex. Those land with the
 * phases that PRODUCE them, following the rule the rest of this file follows:
 * a column nobody writes is worse than a missing one, because it reads as a
 * capability. `valid_until` on `quote` sat unwritten for two weeks and taught
 * that lesson.
 */
export const DOCUMENT_KINDS = [
  "offer",
  "other",
  "dossier",
  "proof",
  "inspection",
  // V29 — the paperwork the logistics partners produce.
  "packing_list",
  "bill_of_lading",
  "customs",
  "insurance",
] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

/**
 * A document hanging off the transaction spine — the typed row over `file`.
 *
 * `file` is bytes plus a workspace; this says what those bytes ARE and what
 * they belong to. Ownership follows the paperwork, not the uploader: staff
 * upload a supplier's quotation, and the row belongs to the BUYER's workspace
 * — it is their document, and scoping it to OSI's would hide it from the
 * tenant whose file it is (the same rule /api/contract-file already follows).
 */
export const document = pgTable(
  "document",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** The bytes. Cascade: a document row without its file is a dead link. */
    fileId: text("file_id")
      .notNull()
      .references(() => file.id, { onDelete: "cascade" }),
    kind: text("kind").$type<DocumentKind>().notNull().default("other"),
    /** What it hangs from. Both nullable — a document may arrive against a
     *  quote, against the request, or (later phases) against a deal. */
    quoteId: text("quote_id").references(() => quote.id, { onDelete: "set null" }),
    requestId: text("request_id").references(() => request.id, { onDelete: "set null" }),
    /** The dossier it belongs to (Phase V · V25). */
    dealId: text("deal_id").references(() => deal.id, { onDelete: "set null" }),
    /**
     * Who on the dossier may read it (V25): `deal_party` ids. Staff read
     * every document of a dossier; everyone else — the BUYER included, though
     * the file sits in their workspace — reads it only if their party is
     * listed. Null on a document that is not a dossier's.
     */
    sharedWith: jsonb("shared_with").$type<string[]>(),
    /**
     * Versions (V25). A new version is a NEW row pointing at the one it
     * replaces; nothing is overwritten and the earlier file stays readable.
     * `version` counts from 1 along that chain.
     */
    version: integer("version").notNull().default(1),
    supersedesId: text("supersedes_id"),
    /** A short name for what the document is — "Facture proforma". */
    label: text("label"),
    /** The milestone this document is PROOF of (V27) — a photo of the goods
     *  on the line, a production report. Shown under that milestone, not in
     *  the dossier's general list. */
    milestoneId: text("milestone_id").references(() => orderMilestone.id, {
      onDelete: "set null",
    }),
    /** Snapshot beside the reference, same tombstone rule as everywhere else:
     *  the list must stay readable after the uploader's account is gone. */
    uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
    uploadedByName: text("uploaded_by_name"),
    /**
     * When this document lost everything it hung from — retention starts here.
     *
     * The request and quote references are SET NULL, which is what lets a
     * document survive its source; the cost is that the row cannot say WHEN it
     * was orphaned, and a retention rule needs that date. The sweep stamps it
     * the first time it sees a document with both references gone, then purges
     * DOCUMENT_RETENTION_MONTHS later (36 months — owner, 2026-09-13).
     *
     * Null is the normal state: a document still attached to something.
     */
    orphanedAt: timestamp("orphaned_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("document_org_idx").on(table.organizationId),
    index("document_quote_idx").on(table.quoteId),
    index("document_deal_idx").on(table.dealId),
  ],
);

export const file = pgTable(
  "file",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    filename: text("filename").notNull(),
    mime: text("mime").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    /** Nullable since 2026-08-26 — same rule as request.created_by: the
     *  tenant's attachments survive the uploader's account deletion. */
    uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("file_org_idx").on(table.organizationId)],
);

export const requestAttachment = pgTable(
  "request_attachment",
  {
    id: text("id").primaryKey(),
    requestId: text("request_id")
      .notNull()
      .references(() => request.id, { onDelete: "cascade" }),
    fileId: text("file_id")
      .notNull()
      .references(() => file.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("request_attachment_request_idx").on(table.requestId)],
);

export const invitation = pgTable("invitation", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role"),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at").notNull(),
  inviterId: text("inviter_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
