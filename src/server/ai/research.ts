// Supplier research agent (E4) — "Recherche mondiale", literally.
//
// This module is the ONLY place in the codebase that performs a web search
// (README §4 Architecture the AI gateway owns every Claude call; principle 4: every
// provider sits behind a thin adapter). Search runs server-side inside the
// Claude API via the `web_search` tool, so there is no second vendor and no
// second key — swapping in Tavily/Brave later means rewriting `searchPhase`
// and nothing else.
//
// Two phases on purpose (README §4 Architecture "model tiering — cheap model for
// extraction, strong model for research"):
//   A. the strong model searches and reads, producing prose findings
//   B. a cheap model turns those findings into rows
// Splitting them also sidesteps the API's structured-output/citations
// conflict: web-search answers carry citations, which `output_config.format`
// rejects.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { ModelTier } from "@/database/schema";
import { EXTRACTION_MODEL, getAnthropic, RESEARCH_MODEL } from "./client";
import { estimateCost, RESEARCH_MODELS, type ModelSpec } from "./models";
import { RESEARCH_CANDIDATE_CAP, RESEARCH_SEARCHES } from "@/server/sourcing-config";

/** Both derived from SUPPLIERS_RETURNED — see src/server/sourcing-config.ts. */
const MAX_SEARCHES = RESEARCH_SEARCHES;
const MAX_CANDIDATES = RESEARCH_CANDIDATE_CAP;

/** `pause_turn` continuations before we take what we have (runaway guard). */
const MAX_CONTINUATIONS = 4;

/** Whole search passes to sample before giving up — the first go plus one
 *  fresh retry. See NoSearchesError for what it is guarding against. */
const SEARCH_PASSES = 2;

/** Extra attempts after a transient failure. The SDK already retries twice at
 *  the HTTP layer; this covers blips that outlast that, which we saw drop a
 *  whole research pass. Bounded on purpose — a genuinely down API should fail
 *  fast and let the pipeline rank the existing pool, not stall every request. */
const RETRY_ATTEMPTS = 2;
const RETRY_BASE_MS = 1500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Transient = worth another go: dropped connections, timeouts, rate limits,
 *  and 5xx. A 400 or a 401 is our bug or our config, and retrying just burns
 *  time to reach the same answer. */
function isTransient(error: unknown): boolean {
  if (error instanceof Anthropic.APIConnectionError) return true;
  if (error instanceof Anthropic.APIError) {
    return error.status === 429 || (typeof error.status === "number" && error.status >= 500);
  }
  return false;
}

async function withRetry<T>(label: string, run: () => Promise<T>): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt <= RETRY_ATTEMPTS; attempt++) {
    try {
      return await run();
    } catch (error) {
      last = error;
      if (!isTransient(error) || attempt === RETRY_ATTEMPTS) break;
      const delay = RETRY_BASE_MS * 2 ** attempt;
      console.warn(
        `research/${label}: transient failure (${error instanceof Error ? error.message : String(error)}) ` +
          `— retry ${attempt + 1}/${RETRY_ATTEMPTS} in ${delay}ms`,
      );
      await wait(delay);
    }
  }
  throw last;
}

/**
 * The model answered without ever calling `web_search`: HTTP 200, one text
 * block, zero `server_tool_use`. Prod request 3018 (2026-08-30) died this way
 * — 1095 characters of prose from the model's own memory, `queries: []`, and
 * extraction correctly refusing to invent rows from evidence-free text. It
 * reproduced 0 times in 8 on the identical brief, so it is a sampling event,
 * not a property of the brief: one fresh pass is nearly always enough.
 *
 * Deliberately NOT folded into withRetry's `isTransient`: that answers "should
 * we call the API again after a failure", and this call did not fail. It
 * succeeded at producing nothing, which is a different thing and needs its own
 * name — a caller that swallowed it as "no suppliers exist" would be lying.
 */
export class NoSearchesError extends Error {
  constructor(passes: number) {
    super(`the model issued no web_search call in ${passes} pass(es)`);
    this.name = "NoSearchesError";
  }
}

/**
 * The pass was cut off at `max_tokens` and what it had written names nobody.
 * Same family as NoSearchesError: the call succeeded at producing nothing, and
 * "nobody" would be a lie — the model had searched and never got to say what
 * it found. Seen on prod 2026-12-07 (stop=max_tokens, findings=0c, three
 * billed searches). Thrown rather than resampled: unlike a silent pass, this
 * one paid for its searches, and a second pass is the buyer's or staff's call
 * (a failed run offers "Relancer la recherche").
 */
export class IncompleteSearchError extends Error {
  constructor() {
    super("the search was cut off at max_tokens before it reported any supplier");
    this.name = "IncompleteSearchError";
  }
}

const CandidateSchema = z.object({
  name: z.string(),
  /** Short brand descriptor shown under the name ("Pumps", "Valves"). */
  descriptor: z.string().nullable(),
  /** ISO 3166-1 alpha-2, uppercase. */
  countryCode: z.string(),
  website: z.string().nullable(),
  /** One sentence on what they manufacture, in the buyer's language. */
  description: z.string().nullable(),
  /** The SAME sentence in English. Stored beside the native one so the pool
   *  stays matchable from either language: a French request matches the
   *  French text, an English one matches this. Without it the store answers
   *  only the language that first discovered the supplier, and store-first —
   *  the whole point of the pool — stops working across languages. */
  descriptionEn: z.string().nullable(),
  /** Page the agent actually read this from — provenance for the buyer. */
  sourceUrl: z.string().nullable(),
  /**
   * A sales or general contact address, ONLY when a page the agent read
   * states one (Phase V · V02). Null is the normal answer.
   *
   * Not trusted as it arrives: src/server/research.ts keeps it only when it
   * sits on the domain of `website` (`acceptResearchedEmail`), because a
   * guessed address looks exactly like "sales@" plus the company's name.
   */
  contactEmail: z.string().nullable(),
  /** 0-100, how well the evidence supports this being a real, fitting supplier. */
  confidence: z.number(),
});

const CandidatesSchema = z.object({
  suppliers: z.array(CandidateSchema).max(MAX_CANDIDATES),
});

export type SupplierCandidate = z.infer<typeof CandidateSchema>;

export type ResearchContext = {
  title: string;
  descriptionRaw: string;
  locale: string;
  criteria: Array<{ category: string; label: string; value: string; unit: string | null }>;
  /** Text pulled out of the buyer's attachments (spec sheets, drawings). */
  attachmentText?: string;
  /** Workspace sourcing preference — restrict the search to these countries
   *  (ISO 3166-1 alpha-2). Undefined/null = worldwide, today's behavior. */
  countryCodes?: string[] | null;
  /** The workspace plan's tier (`plan.model_tier`). Null/absent = no plan
   *  applies, and the search runs on the platform's model. */
  modelTier?: ModelTier | null;
};

/**
 * Which model searches for this request.
 *
 * The plan decides (fixed 2026-11-18). `plan.model_tier` has been stored,
 * editable on /interne/plans and priced there per tier since the plans were
 * built — and until this function nothing read it: every search ran on
 * `ANTHROPIC_MODEL`, whatever the workspace's plan said. A plan set to `best`
 * was searched on the cheap model, and a plan set to `cheap` to save money
 * saved nothing.
 *
 * `ANTHROPIC_MODEL` remains what it was always described as: the fallback
 * when no plan applies.
 */
export function searchModelFor(tier: ModelTier | null | undefined): ModelSpec {
  return tier ? RESEARCH_MODELS[tier] : RESEARCH_MODEL;
}

export type ResearchResult = {
  candidates: SupplierCandidate[];
  /** Queries the agent ran — persisted on research_run for the audit trail. */
  queries: string[];
};

function brief(ctx: ResearchContext): string {
  const criteria = ctx.criteria
    .map((c) => `- ${c.label}: ${c.value}${c.unit ? ` ${c.unit}` : ""}`)
    .join("\n");
  const lines = [
    `Sourcing need: ${ctx.title}`,
    "",
    "Buyer's own words:",
    ctx.descriptionRaw,
    "",
    criteria ? `Structured criteria:\n${criteria}` : "No structured criteria were extracted.",
  ];
  if (ctx.attachmentText?.trim()) {
    lines.push(
      "",
      "From the documents the buyer attached (these are the authoritative",
      "specifications — prefer them over the free-text description where they",
      "disagree):",
      ctx.attachmentText.trim(),
    );
  }
  if (ctx.countryCodes && ctx.countryCodes.length > 0) {
    lines.push(
      "",
      `HARD CONSTRAINT — the buyer only accepts suppliers based in: ${ctx.countryCodes.join(", ")}.`,
      "Do not propose companies from any other country.",
    );
  }
  return lines.join("\n");
}

const RESEARCH_SYSTEM = [
  "You are OSI's supplier research analyst. OSI is a facilitated marketplace for",
  "industrial sourcing: buyers describe a need, you find real manufacturers who",
  "can meet it anywhere in the world.",
  "",
  "Search the web for companies that actually manufacture or supply what the buyer",
  "describes. Prefer manufacturers over distributors and marketplaces. Look beyond",
  "the buyer's own region — global coverage is the product.",
  "",
  "SEARCH IN ENGLISH FIRST. The buyer may write in French; the manufacturing web",
  "does not. Translate their need into the English trade terms the industry",
  'actually uses ("courroies transporteuses" → "conveyor belts") and spend your',
  "first and most searches there — that is where the global supplier base is.",
  "Search the buyer's own language afterwards, and only when a local supplier base",
  "genuinely matters for this need. Searching their language first buys a fraction",
  "of the coverage for the same budget.",
  "",
  "For every company you propose, report: the legal or trading name, the country",
  "(ISO 3166-1 alpha-2), the website, one sentence on what they make that fits this",
  "need, and the page you read it from.",
  "",
  "If a page you read states a sales or general contact email address for the",
  "company, report it as well. Do not spend a search looking for one, and never",
  "guess or construct an address — leave it out when no page states it.",
  "",
  "Rules:",
  "- Only report companies you actually found on a page you read. Never invent a",
  "  company, a website, or a certification.",
  "- Say so explicitly when the evidence is thin, rather than padding the list.",
  `- Stop at ${MAX_CANDIDATES} companies.`,
  "- Skip directories, aggregators, and marketplace listings themselves — they are",
  "  a route to suppliers, not suppliers.",
].join("\n");

const EXTRACTION_SYSTEM = [
  "Convert the research findings below into structured supplier records.",
  "Copy only what the findings state — never infer a country, a website, or a",
  "specialism that is not written there. Drop any company whose country you",
  "cannot determine. countryCode must be ISO 3166-1 alpha-2, uppercase.",
  "Give BOTH descriptions: `description` in the buyer's language and",
  "`descriptionEn` saying the same thing in English. They must carry the same",
  "facts — the English one is what lets a later buyer in another language find",
  "this supplier in our own pool instead of paying for a fresh search.",
  "contactEmail: copy an email address only when the findings state one for",
  "that company, character for character. Otherwise null — never build one from",
  "the company's name or its website.",
  "confidence reflects how well the findings evidence that company: 80+ when a",
  "manufacturer page states the capability, 50-70 when it is implied, below 50",
  "when it is a guess.",
].join("\n");

type SearchPass = {
  findings: string;
  queries: string[];
  /** The model was cut off at `max_tokens` — the findings may stop mid-list,
   *  or never have started. */
  truncated: boolean;
};

/** Room for the report. A pass writes 3-5k tokens of findings and thinks on
 *  top of that; at 8000 a `balanced` pass was cut off before its first line. */
const SEARCH_MAX_TOKENS = 16000;

/** One search pass: the continuation loop over a single conversation. */
async function searchPass(ctx: ResearchContext): Promise<SearchPass> {
  const client = getAnthropic();
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: brief(ctx) }];
  const model = searchModelFor(ctx.modelTier);

  // Written as a branch rather than a computed `type` so each arm is a literal
  // the SDK's tool union can check — the registry picks which arm we take.
  const searchTool: Anthropic.ToolUnion =
    model.searchTool === "web_search_20260209"
      ? {
          type: "web_search_20260209",
          name: "web_search",
          // DIRECT CALLS ONLY — do not remove without reading this.
          //
          // By default this tool version is not called once per query: the
          // model writes a script that runs the searches and filters the
          // pages (dynamic filtering). And the API documents what `max_uses`
          // does to such a script: "If Claude calls web search from code
          // execution more times than allowed, the code execution run ends
          // with an error." The script dies with everything it had fetched —
          // including the searches in it that had succeeded and been billed.
          //
          // That is every search on the `balanced` tier in prod from
          // 2026-11-20 to 2026-12-07 (requests 3036-3040): a first script of
          // four queries against a cap of three, three good results lost,
          // every later attempt refused, an apology for findings, and a run
          // recorded as successful with nobody found.
          //
          // Called directly, a search past the cap fails alone
          // (`max_uses_exceeded`) and the earlier results stay in context.
          // Measured the same day on the same brief, it is also cheaper and
          // faster than the scripts (see RESEARCH_MODELS' notes), which
          // re-read the context at every step.
          allowed_callers: ["direct"],
          max_uses: MAX_SEARCHES,
        }
      : { type: "web_search_20250305", name: "web_search", max_uses: MAX_SEARCHES };

  const queries: string[] = [];
  let findings = "";
  let truncated = false;

  for (let attempt = 0; attempt <= MAX_CONTINUATIONS; attempt++) {
    // Retried per turn, not per pass: a blip on continuation 3 must not throw
    // away the searches already paid for on turns 1 and 2.
    const response = await withRetry("search", () =>
      client.messages.create({
        model: model.id,
        max_tokens: SEARCH_MAX_TOKENS,
        system: RESEARCH_SYSTEM,
        tools: [searchTool],
        messages,
      }),
    );

    for (const block of response.content) {
      if (block.type === "text") findings += block.text;
      // Record what was actually searched — `server_tool_use` carries the query.
      if (block.type === "server_tool_use" && block.name === "web_search") {
        const query = (block.input as { query?: string } | null)?.query;
        if (query) queries.push(query);
      }
    }
    truncated = response.stop_reason === "max_tokens";

    // This is platform hotspot #1 (README §4 Architecture) — log enough to tell a
    // rate limit from a truncation from a model that just went quiet, and
    // enough to see the bill move when someone switches tier.
    const cost = estimateCost(model, {
      input: response.usage.input_tokens,
      output: response.usage.output_tokens,
      searches: queries.length,
    });
    console.log(
      `research/search: model=${model.id} turn ${attempt + 1} ` +
        `stop=${response.stop_reason} ` +
        `blocks=[${response.content.map((b) => b.type).join(",")}] ` +
        `queries=${queries.length} findings=${findings.length}c ` +
        `in=${response.usage.input_tokens}tok out=${response.usage.output_tokens}tok ` +
        `est=${cost === null ? "n/a" : `$${cost.toFixed(3)}`}`,
    );

    // Server-side tools run inside the response; only `pause_turn` needs us to
    // hand the turn back so the server can resume where it left off.
    if (response.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: response.content });
  }

  return { findings: findings.trim(), queries, truncated };
}

/**
 * Phase A — the strong model searches and reads. Returns prose + the queries run.
 *
 * A pass that issued no search is discarded and resampled rather than
 * returned: its prose comes from the model's memory, not from the web, and
 * feeding it to extraction produces either nothing (the country/website rules
 * drop every row) or — worse, if those rules ever loosen — invented suppliers.
 * Cheap to retry: a silent pass buys no searches, so it costs tokens only.
 *
 * The retry resamples the SAME brief with the SAME prompt on purpose. The
 * failure is variance, and nudging the model ("you MUST search") would ship a
 * prompt variant that cannot be tested against the failure it claims to fix.
 */
async function searchPhase(ctx: ResearchContext): Promise<SearchPass> {
  for (let pass = 1; pass <= SEARCH_PASSES; pass++) {
    const result = await searchPass(ctx);
    if (result.queries.length > 0) return result;
    console.warn(
      `research/search: pass ${pass}/${SEARCH_PASSES} issued no search at all ` +
        `(${result.findings.length}c of unsourced prose, discarded) — ` +
        (pass < SEARCH_PASSES ? "resampling" : "giving up"),
    );
  }
  throw new NoSearchesError(SEARCH_PASSES);
}

/** Phase B — the cheap model turns prose into rows. */
async function extractPhase(findings: string, locale: string): Promise<SupplierCandidate[]> {
  const client = getAnthropic();
  // Worth retrying hardest: the searches are already paid for, so losing this
  // step to a blip throws away the whole pass for the price of one cheap call.
  const response = await withRetry("extract", () =>
    client.messages.parse({
      model: EXTRACTION_MODEL,
      max_tokens: 4000,
      system: `${EXTRACTION_SYSTEM}\nThe buyer's language is ${locale === "en" ? "English" : "French"} — write \`description\` in it. \`descriptionEn\` is always English (for an English buyer the two are simply the same sentence).`,
      output_config: { format: zodOutputFormat(CandidatesSchema) },
      messages: [{ role: "user", content: findings }],
    }),
  );
  return response.parsed_output?.suppliers ?? [];
}

/** How much of the findings to print when they yield nobody. The findings are
 *  stored nowhere, so this is the only record of what the model said — and for
 *  seventeen days "715c of findings → 0 candidates" was all we had to go on. */
const FINDINGS_LOG_CHARS = 1500;

/**
 * Research suppliers for one request. Returns candidates as found — dedup,
 * scoring and persistence are the caller's job (src/server/research.ts), so
 * this module stays a pure gateway.
 *
 * Returns an empty list only when the model searched, finished its report and
 * named nobody. A pass cut off before it named anyone throws instead.
 */
export async function researchSuppliers(ctx: ResearchContext): Promise<ResearchResult> {
  const { findings, queries, truncated } = await searchPhase(ctx);

  let candidates: SupplierCandidate[] = [];
  if (findings) {
    candidates = await extractPhase(findings, ctx.locale);
    console.log(
      `research/extract: ${findings.length}c of findings → ${candidates.length} candidates`,
    );
    if (candidates.length === 0) {
      console.warn(
        "research/extract: the findings named nobody — they read: " +
          JSON.stringify(findings.slice(0, FINDINGS_LOG_CHARS)),
      );
    }
  }

  if (candidates.length === 0 && truncated) throw new IncompleteSearchError();
  return { candidates, queries };
}
