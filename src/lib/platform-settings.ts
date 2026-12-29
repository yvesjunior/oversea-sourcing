// Platform settings — the REGISTRY (Phase V · V01, 2026-11-14).
//
// Pure and client-safe: no server imports. The impure side (reading and
// writing the `platform_setting` table) lives in src/server/platform-settings.ts.
//
// One value per key, for every client — the owner asked for the Decision
// Pack's release mode to be a setting in OSI's own Paramètres, "unique,
// applicable à toutes" (2026-10-22). This file is what makes a setting real:
// its type, its range, its default. A key that is not here cannot be stored,
// and a stored value that no longer fits reads as the default.

import { z } from "zod";
import { FEE_BASES, FEE_METHODS, type FeeBase, type FeeMethod } from "@/lib/commission";

/** How a Decision Pack reaches the buyer. `manual` = staff validate and send
 *  (the default, owner 2026-10-22); `automatic` = the pack leaves when its
 *  round closes, without a person (V14) — built, selectable, and left off:
 *  the evidence for switching it is the review report on /interne/packs. */
export const RELEASE_MODES = ["manual", "automatic"] as const;
export type ReleaseMode = (typeof RELEASE_MODES)[number];

/** A plain on/off setting. */
export const SWITCH_VALUES = ["off", "on"] as const;
export type SwitchValue = (typeof SWITCH_VALUES)[number];

/** The value type of every setting. Adding a key starts here. */
export type PlatformSettingValues = {
  "flow.spec_validation": SwitchValue;
  "flow.pack_enabled": SwitchValue;
  "rfq.reply_to": string;
  "rfq.window_hours": number;
  "rfq.target_offers": number;
  "pack.release_mode": ReleaseMode;
  "contracts.supplier_signature": SwitchValue;
  "fee.method": FeeMethod;
  "fee.base": FeeBase;
};
export type SettingKey = keyof PlatformSettingValues;

type IntegerDefinition = {
  kind: "integer";
  min: number;
  max: number;
  default: number;
  unit: "hours" | "offers";
};
type ChoiceDefinition<T extends string> = {
  kind: "choice";
  options: readonly T[];
  default: T;
  /** Options that exist in the type but that nothing implements yet. They are
   *  shown greyed and REFUSED by the server: a mode that can be selected
   *  before the code honours it would switch itself on the day its reader
   *  ships, with nobody having decided to. */
  unavailable: readonly T[];
};
/** A single email address, or "" for "not set yet". */
type EmailDefinition = { kind: "email"; default: "" };
type Common = {
  group: SettingGroup;
  /**
   * True while NOTHING in the product reads this setting.
   *
   * The house rule for the schema is that a column nobody writes is worse
   * than a missing one, because it reads as a capability. A setting nobody
   * reads is the same trap with a form on top: the owner changes a number,
   * nothing happens, and the page lied. So the page says it plainly, and the
   * task that makes a key real flips this to false in the same commit.
   */
  inert: boolean;
};
// `[V] extends [number]`, not `V extends number`: a bare conditional
// distributes over a union, which would turn a choice between two modes into
// "a choice of one mode, or a choice of the other".
// `string extends V` picks out a free-text value (any string) from a choice
// (a union of literals), which is also a string but not the other way round.
export type SettingDefinition<V> = Common &
  ([V] extends [number]
    ? IntegerDefinition
    : string extends V
      ? EmailDefinition
      : ChoiceDefinition<V & string>);

export const SETTING_GROUPS = ["request", "rfq", "pack", "contracts", "fee"] as const;
export type SettingGroup = (typeof SETTING_GROUPS)[number];

export const PLATFORM_SETTINGS: {
  [K in SettingKey]: SettingDefinition<PlatformSettingValues[K]>;
} = {
  /**
   * Whether a buyer must VALIDATE the specification before anything is
   * searched (Phase V · V20).
   *
   * `on` → a new request waits in `spec_review`: the buyer reads the cahier
   * des charges, is told what is missing, corrects, and approves — only then
   * does the search start. `off` → the search starts the moment the form is
   * submitted, as it did before V20.
   *
   * ON BY DEFAULT (owner, 2026-11-18): unlike the pack flow, deploying this
   * changes what every buyer does on their next request. The switch is the
   * way back, not the way in. Read when a request leaves the form; a request
   * already waiting for validation keeps waiting if the switch goes off, and
   * is launched by its buyer's validation as usual.
   */
  "flow.spec_validation": {
    kind: "choice",
    group: "request",
    options: SWITCH_VALUES,
    default: "on",
    unavailable: [],
    inert: false,
  },
  /**
   * Whether requests take the PACK flow at all (Phase V · V05).
   *
   * `on` → a request whose workspace plan includes quotes forks to
   * `shortlisted` when the search finishes, instead of ending at the Top-N
   * report. `off` → every request ends at the report, as it always has.
   *
   * `on` was UNAVAILABLE while slice 1 was being built (V05–V13): a request
   * reaching `shortlisted` had no way forward, so switching this on would
   * have stranded every paying customer's request there. The slice is
   * complete with V14 and the option is selectable — by the owner, on the
   * settings page. The DEFAULT is still `off`: shipping the code switches
   * nothing on. A request already on the pack flow stays on it if the switch
   * goes back to `off` (its flow is derived from its own history).
   */
  "flow.pack_enabled": {
    kind: "choice",
    group: "pack",
    options: SWITCH_VALUES,
    default: "off",
    unavailable: [],
    inert: false,
  },
  /**
   * Where a supplier's reply to an RFQ goes (V06).
   *
   * The platform sends from no-reply@, so without this an RFQ would invite
   * its reader to answer into a mailbox nobody opens — and the supplier who
   * did answer would be recorded as never having responded. That is why it
   * has NO default and why the batch refuses to leave while it is empty: a
   * guessed address here is worse than a refusal.
   */
  "rfq.reply_to": { kind: "email", group: "rfq", default: "", inert: false },
  /** How long suppliers have to answer, counted from the batch leaving
   *  (README §2c). Snapshotted onto the round when it opens (`sendRfqBatch`),
   *  so changing it never moves a round already open. */
  "rfq.window_hours": {
    kind: "integer",
    group: "rfq",
    min: 1,
    max: 720,
    default: 72,
    unit: "hours",
    inert: false,
  },
  /**
   * How many OFFERS close a window early.
   *
   * NOT `plan.suppliers_returned` and not the `SUPPLIERS_RETURNED` env var:
   * those say how many suppliers the search ranks. All three default to 5,
   * which is exactly why they will be confused. Snapshotted onto the round
   * when it opens (V06) and acted on by `closeRound` (V07): the count is the
   * ROUND's snapshot, so changing this never closes a round already open.
   */
  "rfq.target_offers": {
    kind: "integer",
    group: "rfq",
    min: 1,
    max: 20,
    default: 5,
    unit: "offers",
    inert: false,
  },
  /** Read when a pack is CREATED (V10) and stored on it, so a later change
   *  never alters how a pack already waiting is released. `automatic` is
   *  honoured by `releaseAutomatically` (V14) and so is selectable; it was
   *  refused on write until then. */
  "pack.release_mode": {
    kind: "choice",
    group: "pack",
    options: RELEASE_MODES,
    default: "manual",
    unavailable: [],
    inert: false,
  },
  /**
   * Whether a supplier WITH AN ACCOUNT may sign a contract in the portal
   * (Phase V · V26).
   *
   * `off` — the default, and what every contract did before V26: a
   * supplier's signature is recorded by staff from a countersigned PDF.
   * `on` — a supplier's person signs their own line in the portal, as the
   * buyer and OSI do; staff can STILL record a countersigned PDF for a
   * supplier who has no account or prefers paper. Both ways stay.
   *
   * Off by default on purpose: whether a signature given in the platform by
   * an EXTERNAL party is sufficient evidence is a legal question, to be put
   * to counsel with the money circuit. Shipping the code switches nothing on.
   */
  "contracts.supplier_signature": {
    kind: "choice",
    group: "contracts",
    options: SWITCH_VALUES,
    default: "off",
    unavailable: [],
    inert: false,
  },
  /**
   * HOW a commission bracket applies (owner, 2026-12-28: management has not
   * decided, so it is a switch). `whole` — the rate of the bracket the amount
   * falls in applies to all of it. `progressive` — each slice of the amount
   * is charged at its own bracket's rate. With one bracket the two are the
   * same number.
   *
   * The brackets themselves are not a setting: they are a table
   * (`commission_bracket`), edited on the same page. The single rate that
   * stood here (`fee.rate_bps`, 3 %, read by nothing) became its first row.
   *
   * Read when a dossier's statement is shown and when its invoice is issued;
   * an invoice FREEZES what it was issued with (src/server/commission.ts).
   */
  "fee.method": {
    kind: "choice",
    group: "fee",
    options: FEE_METHODS,
    default: "whole",
    unavailable: [],
    inert: false,
  },
  /**
   * ON WHICH AMOUNT the commission is calculated (owner, 2026-12-28: "will
   * be define… switching in parameter"). `goods` — the supplier's unit price
   * × the units ordered. `landed` — the landed unit cost (the price plus the
   * partners' figures brought to one unit, as the Decision Pack froze them)
   * × the units ordered; a dossier with no partner figure falls back to the
   * goods, and its statement says so.
   */
  "fee.base": {
    kind: "choice",
    group: "fee",
    options: FEE_BASES,
    default: "goods",
    unavailable: [],
    inert: false,
  },
};

export const SETTING_KEYS = Object.keys(PLATFORM_SETTINGS) as SettingKey[];

export function isSettingKey(key: string): key is SettingKey {
  return Object.prototype.hasOwnProperty.call(PLATFORM_SETTINGS, key);
}

/** Is this option one that nothing implements yet? Compared as plain strings:
 *  with more than one choice setting, the definitions form a union whose
 *  option types have nothing in common. */
export function isUnavailableOption(
  definition: { unavailable: readonly string[] },
  option: string,
): boolean {
  return definition.unavailable.includes(option);
}

function selectableOptions(definition: {
  options: readonly string[];
  unavailable: readonly string[];
}): string[] {
  return definition.options.filter((option) => !isUnavailableOption(definition, option));
}

/** "" (not set) or one plausible address. Trimmed and lower-cased on write. */
const emailValue = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));

/** The zod schema a value must pass to be STORED. Unavailable options fail. */
function writeSchema(key: SettingKey): z.ZodType {
  const definition = PLATFORM_SETTINGS[key];
  if (definition.kind === "integer") {
    return z.number().int().min(definition.min).max(definition.max);
  }
  if (definition.kind === "email") return emailValue;
  const allowed = selectableOptions(definition);
  return z.string().refine((value) => allowed.includes(value));
}

/** The schema a STORED value must pass to be read back. Wider than
 *  `writeSchema` on purpose: an option that was available when it was stored
 *  must not silently turn into the default if it is later withdrawn — that
 *  is a decision, and it belongs to whoever withdraws the option. */
function readSchema(key: SettingKey): z.ZodType {
  const definition = PLATFORM_SETTINGS[key];
  if (definition.kind === "integer") {
    return z.number().int().min(definition.min).max(definition.max);
  }
  if (definition.kind === "email") return emailValue;
  return z.string().refine((value) => (definition.options as readonly string[]).includes(value));
}

export type ParsedSetting<K extends SettingKey> =
  { ok: true; value: PlatformSettingValues[K] } | { ok: false };

/** Validate a value someone wants to STORE under `key`. */
export function parseSettingValue<K extends SettingKey>(key: K, raw: unknown): ParsedSetting<K> {
  const parsed = writeSchema(key).safeParse(raw);
  return parsed.success
    ? { ok: true, value: parsed.data as PlatformSettingValues[K] }
    : { ok: false };
}

export function defaultSetting<K extends SettingKey>(key: K): PlatformSettingValues[K] {
  return PLATFORM_SETTINGS[key].default as PlatformSettingValues[K];
}

/** What a reader gets: the stored value when it still fits the registry, the
 *  default when there is no row or the row no longer makes sense. */
export function resolveSetting<K extends SettingKey>(
  key: K,
  stored: unknown,
): PlatformSettingValues[K] {
  if (stored === undefined || stored === null) return defaultSetting(key);
  const parsed = readSchema(key).safeParse(stored);
  return parsed.success ? (parsed.data as PlatformSettingValues[K]) : defaultSetting(key);
}
