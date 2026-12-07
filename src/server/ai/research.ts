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

/**
 * The platform's hard cap (`max_uses`) for a search the model runs from a
 * script — dynamic filtering, the default on `web_search_20260209`.
 *
 * Twice the budget on purpose, and never the budget itself. The model batches
 * its queries in ONE script, and the API documents what happens to a script
 * that asks for a search past the cap: "the code execution run ends with an
 * error". The whole script dies, and its output dies with it — including the
 * searches in it that had succeeded and been billed. With the cap sitting on
 * the budget (3), a first script of four queries lost all three good results;
 * every later attempt then hit `max_uses_exceeded`, and the model closed with
 * an apology that extraction rightly turned into zero suppliers. That is every
 * search on the `balanced` tier in prod from 2026-11-20 to 2026-12-07
 * (requests 3036-3040), each recorded as a successful run that found nobody.
 *
 * So the budget is stated to the model (SCRIPTED_BUDGET), and the cap is a
 * runaway guard above it: overshooting by a query or two costs a cent, not the
 * pass.
 */
const SCRIPTED_SEARCH_CAP = MAX_SEARCHES * 2;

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

/**
 * Appended to the system prompt when the search runs from scripts. The model
 * cannot see `max_uses`; without this it learns the limit by losing a script
 * to it (see SCRIPTED_SEARCH_CAP).
 */
const SCRIPTED_BUDGET = [
  "",
  `SEARCH BUDGET: ${MAX_SEARCHES} web searches for this whole task, counted across`,
  "everything you run — a search issued from inside a script counts like any other.",
  "The platform enforces a ceiling, and it is unforgiving in one specific way: a",
  "script that asks for a search past it is aborted and returns nothing, not even",
  "the results of the searches in that same script that had already succeeded. So",
  `choose your ${MAX_SEARCHES} queries before you run anything, and never put more`,
  "searches in a script than you have left. If a search is refused for the limit,",
  "no later one will work either, by any route: do not retry — write your report",
  "from the pages you have already read.",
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
  /** A script the model ran its searches from ended in an error, so whatever
   *  those searches returned never reached the model. */
  scriptDied: boolean;
};

/** How the model reaches the search tool. `scripted` is dynamic filtering: the
 *  model writes code that searches and filters before anything enters its
 *  context. `direct` is one tool call per search, results straight into
 *  context — dearer in input tokens, and with nothing that can die mid-way. */
type Calling = "scripted" | "direct";

/** Did a code-execution block report a script that exited in error? */
function isDeadScript(block: Anthropic.ContentBlock): boolean {
  if (block.type !== "code_execution_tool_result") return false;
  const result = block.content;
  return (
    (result.type === "code_execution_result" ||
      result.type === "encrypted_code_execution_result") &&
    result.return_code !== 0
  );
}

/** One search pass: the continuation loop over a single conversation. */
async function searchPass(ctx: ResearchContext, calling: Calling): Promise<SearchPass> {
  const client = getAnthropic();
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: brief(ctx) }];
  const model = searchModelFor(ctx.modelTier);
  // Only the dynamic-filtering tool can run from a script at all.
  const scripted = calling === "scripted" && model.searchTool === "web_search_20260209";

  // Written as branches rather than a computed `type` so each arm is a literal
  // the SDK's tool union can check — the registry picks which arm we take.
  const searchTool: Anthropic.ToolUnion =
    model.searchTool !== "web_search_20260209"
      ? { type: "web_search_20250305", name: "web_search", max_uses: MAX_SEARCHES }
      : scripted
        ? { type: "web_search_20260209", name: "web_search", max_uses: SCRIPTED_SEARCH_CAP }
        : {
            type: "web_search_20260209",
            name: "web_search",
            // Called directly, a search past the cap fails alone
            // (`max_uses_exceeded`) and the earlier results stay in context —
            // so here the cap can sit on the budget.
            allowed_callers: ["direct"],
            max_uses: MAX_SEARCHES,
          };

  const queries: string[] = [];
  let findings = "";
  let scriptDied = false;

  for (let attempt = 0; attempt <= MAX_CONTINUATIONS; attempt++) {
    // Retried per turn, not per pass: a blip on continuation 3 must not throw
    // away the searches already paid for on turns 1 and 2.
    const response = await withRetry("search", () =>
      client.messages.create({
        model: model.id,
        max_tokens: 8000,
        system: scripted ? RESEARCH_SYSTEM + SCRIPTED_BUDGET : RESEARCH_SYSTEM,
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
      if (isDeadScript(block)) scriptDied = true;
    }

    // This is platform hotspot #1 (README §4 Architecture) — log enough to tell a
    // rate limit from a truncation from a model that just went quiet, and
    // enough to see the bill move when someone switches tier.
    const cost = estimateCost(model, {
      input: response.usage.input_tokens,
      output: response.usage.output_tokens,
      searches: queries.length,
    });
    console.log(
      `research/search: model=${model.id} calling=${scripted ? "scripted" : "direct"} ` +
        `turn ${attempt + 1} stop=${response.stop_reason} ` +
        `blocks=[${response.content.map((b) => b.type).join(",")}] ` +
        `queries=${queries.length} findings=${findings.length}c ` +
        `scriptDied=${scriptDied} ` +
        `in=${response.usage.input_tokens}tok out=${response.usage.output_tokens}tok ` +
        `est=${cost === null ? "n/a" : `$${cost.toFixed(3)}`}`,
    );

    // Server-side tools run inside the response; only `pause_turn` needs us to
    // hand the turn back so the server can resume where it left off.
    if (response.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: response.content });
  }

  return { findings: findings.trim(), queries, scriptDied };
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
async function searchPhase(ctx: ResearchContext, calling: Calling): Promise<SearchPass> {
  for (let pass = 1; pass <= SEARCH_PASSES; pass++) {
    const result = await searchPass(ctx, calling);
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

/** Search, then extract. The findings are logged when they name nobody. */
async function searchAndExtract(
  ctx: ResearchContext,
  calling: Calling,
): Promise<{ candidates: SupplierCandidate[]; pass: SearchPass }> {
  const pass = await searchPhase(ctx, calling);
  if (!pass.findings) return { candidates: [], pass };

  const candidates = await extractPhase(pass.findings, ctx.locale);
  console.log(
    `research/extract: ${pass.findings.length}c of findings → ${candidates.length} candidates`,
  );
  if (candidates.length === 0) {
    console.warn(
      `research/extract: the findings named nobody — they read: ` +
        JSON.stringify(pass.findings.slice(0, FINDINGS_LOG_CHARS)),
    );
  }
  return { candidates, pass };
}

/**
 * Research suppliers for one request. Returns candidates as found — dedup,
 * scoring and persistence are the caller's job (src/server/research.ts), so
 * this module stays a pure gateway.
 *
 * A pass whose search script died and that names nobody is not an answer: the
 * model never saw what its searches returned (see SCRIPTED_SEARCH_CAP). It is
 * searched again with direct calls, where nothing can be lost that way. Only
 * that case — a pass that read its results and found nobody stands as the
 * honest "nobody", and a pass that lost a script but still named suppliers is
 * kept as it is.
 */
export async function researchSuppliers(ctx: ResearchContext): Promise<ResearchResult> {
  const first = await searchAndExtract(ctx, "scripted");
  if (first.candidates.length > 0 || !first.pass.scriptDied) {
    return { candidates: first.candidates, queries: first.pass.queries };
  }

  console.warn(
    "research/search: a search script died and the pass named nobody — " +
      "searching again with direct calls",
  );
  const second = await searchAndExtract(ctx, "direct");
  return {
    candidates: second.candidates,
    queries: [...first.pass.queries, ...second.pass.queries],
  };
}
