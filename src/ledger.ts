export const PAYHIP_STORE_URL = "https://payhip.com/DevIntelStore";

export type ProviderId = "openai" | "anthropic" | "google" | "deepseek" | "custom";

export interface ModelPricing {
  provider: ProviderId;
  inputPer1M: number;
  cachedInputPer1M: number;
  cacheWritePer1M?: number;
  outputPer1M: number;
}

export interface RawCostEntry {
  model: string;
  inputTokens: number;
  cachedTokens?: number;
  cacheWriteTokens?: number;
  outputTokens: number;
  date?: string;
  prompt?: string;
  project?: string;
  source?: string;
  customPricing?: Partial<ModelPricing>;
}

export interface CostEntry {
  model: string;
  resolvedModel: string;
  provider: ProviderId;
  pricingMatched: boolean;
  inputTokens: number;
  cachedTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
  inputCostUsd: number;
  cachedCostUsd: number;
  cacheWriteCostUsd: number;
  outputCostUsd: number;
  totalCostUsd: number;
  cacheSavingsUsd: number;
  date: string;
  month: string;
  prompt: string;
  project: string;
  source: string;
}

export interface MonthlyBucket {
  month: string;
  totalCostUsd: number;
  cacheSavingsUsd: number;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  entryCount: number;
}

export interface ModelBucket {
  model: string;
  provider: ProviderId;
  totalCostUsd: number;
  cacheSavingsUsd: number;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  entryCount: number;
}

export interface LedgerSummary {
  entries: CostEntry[];
  byMonth: MonthlyBucket[];
  byModel: ModelBucket[];
  totals: {
    totalCostUsd: number;
    cacheSavingsUsd: number;
    inputCostUsd: number;
    cachedCostUsd: number;
    cacheWriteCostUsd: number;
    outputCostUsd: number;
    inputTokens: number;
    cachedTokens: number;
    cacheWriteTokens: number;
    outputTokens: number;
    entryCount: number;
  };
}

export interface ParseResult {
  entries: CostEntry[];
  warnings: string[];
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  // OpenAI
  "gpt-4o": {
    provider: "openai",
    inputPer1M: 2.5,
    cachedInputPer1M: 1.25,
    outputPer1M: 10.0
  },
  "gpt-4o-mini": {
    provider: "openai",
    inputPer1M: 0.15,
    cachedInputPer1M: 0.075,
    outputPer1M: 0.6
  },
  "gpt-4.1": {
    provider: "openai",
    inputPer1M: 2.0,
    cachedInputPer1M: 0.5,
    outputPer1M: 8.0
  },
  "gpt-4.1-mini": {
    provider: "openai",
    inputPer1M: 0.4,
    cachedInputPer1M: 0.1,
    outputPer1M: 1.6
  },
  "o1": {
    provider: "openai",
    inputPer1M: 15.0,
    cachedInputPer1M: 7.5,
    outputPer1M: 60.0
  },
  "o3-mini": {
    provider: "openai",
    inputPer1M: 1.1,
    cachedInputPer1M: 0.55,
    outputPer1M: 4.4
  },

  // Anthropic Claude
  "claude-3-7-sonnet": {
    provider: "anthropic",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    cacheWritePer1M: 3.75,
    outputPer1M: 15.0
  },
  "claude-3-5-sonnet": {
    provider: "anthropic",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    cacheWritePer1M: 3.75,
    outputPer1M: 15.0
  },
  "claude-3-5-haiku": {
    provider: "anthropic",
    inputPer1M: 0.8,
    cachedInputPer1M: 0.08,
    cacheWritePer1M: 1.0,
    outputPer1M: 4.0
  },
  "claude-sonnet-4": {
    provider: "anthropic",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    cacheWritePer1M: 3.75,
    outputPer1M: 15.0
  },
  "claude-opus-4": {
    provider: "anthropic",
    inputPer1M: 15.0,
    cachedInputPer1M: 1.5,
    cacheWritePer1M: 18.75,
    outputPer1M: 75.0
  },

  // Google Gemini
  "gemini-2.5-pro": {
    provider: "google",
    inputPer1M: 1.25,
    cachedInputPer1M: 0.3125,
    outputPer1M: 10.0
  },
  "gemini-2.5-flash": {
    provider: "google",
    inputPer1M: 0.15,
    cachedInputPer1M: 0.0375,
    outputPer1M: 0.6
  },
  "gemini-2.0-flash": {
    provider: "google",
    inputPer1M: 0.1,
    cachedInputPer1M: 0.025,
    outputPer1M: 0.4
  },
  "gemini-1.5-pro": {
    provider: "google",
    inputPer1M: 1.25,
    cachedInputPer1M: 0.3125,
    outputPer1M: 5.0
  },

  // DeepSeek
  "deepseek-chat": {
    provider: "deepseek",
    inputPer1M: 0.27,
    cachedInputPer1M: 0.07,
    outputPer1M: 1.1
  },
  "deepseek-reasoner": {
    provider: "deepseek",
    inputPer1M: 0.55,
    cachedInputPer1M: 0.14,
    outputPer1M: 2.19
  }
};

const MODEL_ALIASES: Record<string, string> = {
  "claude-3.5-sonnet": "claude-3-5-sonnet",
  "claude-3.7-sonnet": "claude-3-7-sonnet",
  "claude-3.5-haiku": "claude-3-5-haiku",
  "claude-4-sonnet": "claude-sonnet-4",
  "claude-4-opus": "claude-opus-4",
  "deepseek-v3": "deepseek-chat",
  "deepseek-r1": "deepseek-reasoner",
  "gemini-2-5-pro": "gemini-2.5-pro",
  "gemini-2-5-flash": "gemini-2.5-flash",
  "gemini-2-0-flash": "gemini-2.0-flash",
  "gemini-1-5-pro": "gemini-1.5-pro"
};

export function normalizeModelName(rawModel: string): string {
  const cleaned = rawModel
    .trim()
    .toLowerCase()
    .replace(/^(openai|anthropic|google|deepseek)\//, "")
    .replace(/:\d+$/, "");

  if (MODEL_ALIASES[cleaned]) {
    return MODEL_ALIASES[cleaned];
  }

  for (const [alias, target] of Object.entries(MODEL_ALIASES)) {
    if (cleaned.startsWith(alias)) {
      return target;
    }
  }

  return cleaned;
}

export function resolveModelPricing(
  rawModel: string,
  customPricingMap?: Record<string, ModelPricing>,
  inlineOverride?: Partial<ModelPricing>
): { resolvedModel: string; pricing: ModelPricing; matched: boolean } {
  const normalized = normalizeModelName(rawModel);

  let base: ModelPricing | undefined;
  let resolvedModel = normalized;
  let matched = false;

  if (customPricingMap && customPricingMap[normalized]) {
    base = customPricingMap[normalized];
    matched = true;
  } else if (MODEL_PRICING[normalized]) {
    base = MODEL_PRICING[normalized];
    matched = true;
  } else {
    const keys = Object.keys(MODEL_PRICING).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      if (normalized.startsWith(key)) {
        base = MODEL_PRICING[key];
        resolvedModel = key;
        matched = true;
        break;
      }
    }
  }

  if (!base) {
    base = {
      provider: "custom",
      inputPer1M: 0,
      cachedInputPer1M: 0,
      outputPer1M: 0
    };
  }

  const merged: ModelPricing = {
    provider: inlineOverride?.provider ?? base.provider,
    inputPer1M: inlineOverride?.inputPer1M ?? base.inputPer1M,
    cachedInputPer1M: inlineOverride?.cachedInputPer1M ?? base.cachedInputPer1M,
    cacheWritePer1M: inlineOverride?.cacheWritePer1M ?? base.cacheWritePer1M,
    outputPer1M: inlineOverride?.outputPer1M ?? base.outputPer1M
  };

  if (
    inlineOverride &&
    (inlineOverride.inputPer1M !== undefined || inlineOverride.outputPer1M !== undefined)
  ) {
    matched = true;
  }

  return { resolvedModel, pricing: merged, matched };
}

export function roundUsd(value: number, decimals = 6): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatUsd(value: number, decimals = 4): string {
  return `$${value.toFixed(decimals)}`;
}

export function normalizeDate(rawDate?: string, fallbackDate?: string): string {
  const candidate = (rawDate ?? "").trim();
  const isoMatch = candidate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const monthMatch = candidate.match(/^(\d{4})-(\d{1,2})$/);
  if (monthMatch) {
    const [, y, m] = monthMatch;
    return `${y}-${m.padStart(2, "0")}-01`;
  }
  if (fallbackDate && /^\d{4}-\d{2}-\d{2}$/.test(fallbackDate)) {
    return fallbackDate;
  }
  return new Date().toISOString().slice(0, 10);
}

export function calculateEntryCost(
  raw: RawCostEntry,
  customPricingMap?: Record<string, ModelPricing>,
  fallbackDate?: string
): CostEntry {
  const inputTokens = Math.max(0, Math.floor(raw.inputTokens || 0));
  const cachedTokens = Math.max(0, Math.floor(raw.cachedTokens || 0));
  const cacheWriteTokens = Math.max(0, Math.floor(raw.cacheWriteTokens || 0));
  const outputTokens = Math.max(0, Math.floor(raw.outputTokens || 0));

  const { resolvedModel, pricing, matched } = resolveModelPricing(
    raw.model,
    customPricingMap,
    raw.customPricing
  );

  const inputCostUsd = roundUsd((inputTokens / 1_000_000) * pricing.inputPer1M);
  const cachedCostUsd = roundUsd((cachedTokens / 1_000_000) * pricing.cachedInputPer1M);
  const cacheWriteRate = pricing.cacheWritePer1M ?? pricing.inputPer1M;
  const cacheWriteCostUsd = roundUsd((cacheWriteTokens / 1_000_000) * cacheWriteRate);
  const outputCostUsd = roundUsd((outputTokens / 1_000_000) * pricing.outputPer1M);
  const totalCostUsd = roundUsd(inputCostUsd + cachedCostUsd + cacheWriteCostUsd + outputCostUsd);

  const uncachedEquivalent = (cachedTokens / 1_000_000) * pricing.inputPer1M;
  const cacheSavingsUsd = roundUsd(Math.max(0, uncachedEquivalent - cachedCostUsd));

  const date = normalizeDate(raw.date, fallbackDate);
  const month = date.slice(0, 7);

  return {
    model: raw.model.trim(),
    resolvedModel,
    provider: pricing.provider,
    pricingMatched: matched,
    inputTokens,
    cachedTokens,
    cacheWriteTokens,
    outputTokens,
    inputCostUsd,
    cachedCostUsd,
    cacheWriteCostUsd,
    outputCostUsd,
    totalCostUsd,
    cacheSavingsUsd,
    date,
    month,
    prompt: (raw.prompt ?? "").trim(),
    project: (raw.project ?? "").trim(),
    source: (raw.source ?? "").trim()
  };
}

function parseTokenCount(val: unknown): number {
  if (typeof val === "number") {
    return Number.isFinite(val) ? val : 0;
  }
  if (typeof val === "string") {
    const cleaned = val.replace(/[_,$\s]/g, "");
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
}

function parseOptionalRate(val: unknown): number | undefined {
  if (val === undefined || val === null || val === "") {
    return undefined;
  }
  const num = Number(String(val).replace(/[$,_\s]/g, ""));
  return Number.isFinite(num) ? num : undefined;
}

function mapObjectToRawEntry(
  obj: Record<string, unknown>,
  source: string
): RawCostEntry | null {
  const modelVal = obj.model ?? obj.ai_model ?? obj.llm;
  if (typeof modelVal !== "string" || !modelVal.trim()) {
    return null;
  }

  const inputTokens = parseTokenCount(
    obj.input ?? obj.input_tokens ?? obj.inputTokens ?? obj.prompt_tokens ?? obj.ai_input_tokens ?? 0
  );
  const cachedTokens = parseTokenCount(
    obj.cached ??
      obj.cached_tokens ??
      obj.cachedTokens ??
      obj.cache_read ??
      obj.cache_read_tokens ??
      obj.ai_cached_tokens ??
      0
  );
  const cacheWriteTokens = parseTokenCount(
    obj.cache_write ?? obj.cache_write_tokens ?? obj.cacheWriteTokens ?? 0
  );
  const outputTokens = parseTokenCount(
    obj.output ??
      obj.output_tokens ??
      obj.outputTokens ??
      obj.completion_tokens ??
      obj.ai_output_tokens ??
      0
  );

  const dateVal = obj.date ?? obj.ai_date ?? obj.timestamp;
  const promptVal = obj.prompt ?? obj.ai_prompt ?? obj.label ?? obj.note ?? obj.task;
  const projectVal = obj.project ?? obj.ai_project ?? obj.tag;

  const inputRate = parseOptionalRate(obj.input_rate ?? obj.inputPer1M);
  const cachedRate = parseOptionalRate(obj.cached_rate ?? obj.cachedInputPer1M);
  const outputRate = parseOptionalRate(obj.output_rate ?? obj.outputPer1M);

  const customPricing =
    inputRate !== undefined || cachedRate !== undefined || outputRate !== undefined
      ? {
          inputPer1M: inputRate,
          cachedInputPer1M: cachedRate,
          outputPer1M: outputRate
        }
      : undefined;

  return {
    model: modelVal,
    inputTokens,
    cachedTokens,
    cacheWriteTokens,
    outputTokens,
    date: typeof dateVal === "string" ? dateVal : undefined,
    prompt: typeof promptVal === "string" ? promptVal : undefined,
    project: typeof projectVal === "string" ? projectVal : undefined,
    source,
    customPricing
  };
}

function unquoteYamlValue(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export function parseAiCostBlock(
  blockContent: string,
  source = "codeblock",
  fallbackDate?: string,
  customPricingMap?: Record<string, ModelPricing>
): ParseResult {
  const trimmed = blockContent.trim();
  const entries: CostEntry[] = [];
  const warnings: string[] = [];

  if (!trimmed) {
    return { entries, warnings };
  }

  // 1. JSON array or object support
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      const items: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item === "object") {
          const raw = mapObjectToRawEntry(item as Record<string, unknown>, source);
          if (raw) {
            const computed = calculateEntryCost(raw, customPricingMap, fallbackDate);
            if (!computed.pricingMatched) {
              warnings.push(`Unknown pricing for model "${computed.model}"`);
            }
            entries.push(computed);
          }
        }
      }
      return { entries, warnings };
    } catch {
      warnings.push(`Invalid JSON in ai-cost block (${source})`);
      return { entries, warnings };
    }
  }

  // 2. Key-value blocks separated by "---" or repeated "model:" or pipe rows
  const segments = trimmed.split(/^\s*---\s*$/m);
  for (const segment of segments) {
    const lines = segment
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith("#"));

    if (lines.length === 0) continue;

    // Check if pipe-delimited shorthand lines: model | input | cached | output | date | prompt
    const hasKeyColon = lines.some((l) => /^[a-zA-Z0-9_-]+\s*:/.test(l));
    if (!hasKeyColon) {
      for (const line of lines) {
        if (line.includes("|")) {
          const parts = line.split("|").map((p) => p.trim());
          if (parts.length >= 4 && parts[0]) {
            const raw: RawCostEntry = {
              model: parts[0],
              inputTokens: parseTokenCount(parts[1]),
              cachedTokens: parseTokenCount(parts[2]),
              outputTokens: parseTokenCount(parts[3]),
              date: parts[4] || undefined,
              prompt: parts[5] || undefined,
              source
            };
            const computed = calculateEntryCost(raw, customPricingMap, fallbackDate);
            if (!computed.pricingMatched) {
              warnings.push(`Unknown pricing for model "${computed.model}"`);
            }
            entries.push(computed);
          } else {
            warnings.push(`Malformed shorthand row: "${line}"`);
          }
        }
      }
      continue;
    }

    // Parse one or more key-value records (split when "model:" repeats)
    let current: Record<string, string> = {};
    const flushCurrent = () => {
      if (Object.keys(current).length === 0) return;
      const raw = mapObjectToRawEntry(current, source);
      if (raw) {
        const computed = calculateEntryCost(raw, customPricingMap, fallbackDate);
        if (!computed.pricingMatched) {
          warnings.push(`Unknown pricing for model "${computed.model}"`);
        }
        entries.push(computed);
      } else {
        warnings.push(`Missing "model" key in ai-cost block (${source})`);
      }
      current = {};
    };

    for (const line of lines) {
      const normalizedLine = line.startsWith("- ") ? line.slice(2).trim() : line;
      const colonIdx = normalizedLine.indexOf(":");
      if (colonIdx === -1) continue;
      const key = normalizedLine.slice(0, colonIdx).trim().toLowerCase();
      const val = unquoteYamlValue(normalizedLine.slice(colonIdx + 1));

      if (key === "model" && current.model !== undefined) {
        flushCurrent();
      }
      current[key] = val;
    }
    flushCurrent();
  }

  return { entries, warnings };
}

function extractFrontmatter(markdown: string): { frontmatter: string | null; body: string } {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return { frontmatter: null, body: markdown };
  }
  return {
    frontmatter: match[1],
    body: markdown.slice(match[0].length)
  };
}

function parseFrontmatterLedger(
  frontmatter: string,
  source: string,
  fallbackDate?: string,
  customPricingMap?: Record<string, ModelPricing>
): ParseResult {
  const entries: CostEntry[] = [];
  const warnings: string[] = [];

  const lines = frontmatter.split(/\r?\n/);
  const flatProps: Record<string, string> = {};
  const listItems: Record<string, string>[] = [];

  let inAiCostSection = false;
  let currentItem: Record<string, string> | null = null;

  for (const rawLine of lines) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;

    const indent = rawLine.length - rawLine.trimStart().length;
    const trimmed = rawLine.trim();

    if (indent === 0) {
      if (currentItem) {
        listItems.push(currentItem);
        currentItem = null;
      }
      inAiCostSection = false;

      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) continue;
      const key = trimmed.slice(0, colonIdx).trim().toLowerCase();
      const val = unquoteYamlValue(trimmed.slice(colonIdx + 1));

      if ((key === "ai_cost" || key === "ai_cost_entries") && val === "") {
        inAiCostSection = true;
      } else {
        flatProps[key] = val;
      }
      continue;
    }

    if (inAiCostSection) {
      if (trimmed.startsWith("- ")) {
        if (currentItem) {
          listItems.push(currentItem);
        }
        currentItem = {};
        const afterDash = trimmed.slice(2).trim();
        const colonIdx = afterDash.indexOf(":");
        if (colonIdx !== -1) {
          const k = afterDash.slice(0, colonIdx).trim().toLowerCase();
          const v = unquoteYamlValue(afterDash.slice(colonIdx + 1));
          currentItem[k] = v;
        }
      } else {
        if (!currentItem) {
          currentItem = {};
        }
        const colonIdx = trimmed.indexOf(":");
        if (colonIdx !== -1) {
          const k = trimmed.slice(0, colonIdx).trim().toLowerCase();
          const v = unquoteYamlValue(trimmed.slice(colonIdx + 1));
          currentItem[k] = v;
        }
      }
    }
  }

  if (currentItem) {
    listItems.push(currentItem);
  }

  const noteDate = flatProps.ai_date ?? flatProps.date ?? fallbackDate;

  for (const item of listItems) {
    const raw = mapObjectToRawEntry(item, `${source}#frontmatter`);
    if (raw) {
      const computed = calculateEntryCost(raw, customPricingMap, noteDate);
      if (!computed.pricingMatched) {
        warnings.push(`Unknown pricing for model "${computed.model}"`);
      }
      entries.push(computed);
    }
  }

  // Flat frontmatter single entry (only if ai_model or explicit token fields exist)
  const hasTokenField =
    flatProps.ai_input_tokens !== undefined ||
    flatProps.input_tokens !== undefined ||
    flatProps.ai_output_tokens !== undefined ||
    flatProps.output_tokens !== undefined ||
    flatProps.input !== undefined ||
    flatProps.output !== undefined;

  if ((flatProps.ai_model || flatProps.model) && hasTokenField) {
    const raw = mapObjectToRawEntry(flatProps, `${source}#frontmatter`);
    if (raw) {
      const computed = calculateEntryCost(raw, customPricingMap, noteDate);
      if (!computed.pricingMatched) {
        warnings.push(`Unknown pricing for model "${computed.model}"`);
      }
      entries.push(computed);
    }
  }

  return { entries, warnings };
}

export function parseMarkdownNote(
  markdown: string,
  sourcePath = "note.md",
  fallbackDate?: string,
  customPricingMap?: Record<string, ModelPricing>
): ParseResult {
  const entries: CostEntry[] = [];
  const warnings: string[] = [];

  const { frontmatter, body } = extractFrontmatter(markdown);
  let effectiveDate = fallbackDate;

  if (frontmatter) {
    const fmDateMatch = frontmatter.match(/^(?:ai_date|date)\s*:\s*["']?(\d{4}-\d{1,2}-\d{1,2})["']?/m);
    if (fmDateMatch) {
      effectiveDate = normalizeDate(fmDateMatch[1], fallbackDate);
    }
    const fmResult = parseFrontmatterLedger(frontmatter, sourcePath, effectiveDate, customPricingMap);
    entries.push(...fmResult.entries);
    warnings.push(...fmResult.warnings);
  }

  const fenceRegex = /(?:^|\r?\n)(```|~~~)ai-cost[ \t]*\r?\n([\s\S]*?)\r?\n\1(?=[ \t]*(?:\r?\n|$))/g;
  let match: RegExpExecArray | null;
  let blockIndex = 0;

  while ((match = fenceRegex.exec(body)) !== null) {
    blockIndex += 1;
    const blockBody = match[2];
    const blockResult = parseAiCostBlock(
      blockBody,
      `${sourcePath}#block-${blockIndex}`,
      effectiveDate,
      customPricingMap
    );
    entries.push(...blockResult.entries);
    warnings.push(...blockResult.warnings);
  }

  return { entries, warnings };
}

export function aggregateLedger(entries: CostEntry[]): LedgerSummary {
  const monthMap = new Map<string, MonthlyBucket>();
  const modelMap = new Map<string, ModelBucket>();

  let totalCostUsd = 0;
  let cacheSavingsUsd = 0;
  let inputCostUsd = 0;
  let cachedCostUsd = 0;
  let cacheWriteCostUsd = 0;
  let outputCostUsd = 0;
  let inputTokens = 0;
  let cachedTokens = 0;
  let cacheWriteTokens = 0;
  let outputTokens = 0;

  for (const entry of entries) {
    totalCostUsd += entry.totalCostUsd;
    cacheSavingsUsd += entry.cacheSavingsUsd;
    inputCostUsd += entry.inputCostUsd;
    cachedCostUsd += entry.cachedCostUsd;
    cacheWriteCostUsd += entry.cacheWriteCostUsd;
    outputCostUsd += entry.outputCostUsd;
    inputTokens += entry.inputTokens;
    cachedTokens += entry.cachedTokens;
    cacheWriteTokens += entry.cacheWriteTokens;
    outputTokens += entry.outputTokens;

    const existingMonth = monthMap.get(entry.month);
    if (existingMonth) {
      existingMonth.totalCostUsd = roundUsd(existingMonth.totalCostUsd + entry.totalCostUsd);
      existingMonth.cacheSavingsUsd = roundUsd(existingMonth.cacheSavingsUsd + entry.cacheSavingsUsd);
      existingMonth.inputTokens += entry.inputTokens;
      existingMonth.cachedTokens += entry.cachedTokens;
      existingMonth.outputTokens += entry.outputTokens;
      existingMonth.entryCount += 1;
    } else {
      monthMap.set(entry.month, {
        month: entry.month,
        totalCostUsd: entry.totalCostUsd,
        cacheSavingsUsd: entry.cacheSavingsUsd,
        inputTokens: entry.inputTokens,
        cachedTokens: entry.cachedTokens,
        outputTokens: entry.outputTokens,
        entryCount: 1
      });
    }

    const modelKey = entry.resolvedModel || entry.model;
    const existingModel = modelMap.get(modelKey);
    if (existingModel) {
      existingModel.totalCostUsd = roundUsd(existingModel.totalCostUsd + entry.totalCostUsd);
      existingModel.cacheSavingsUsd = roundUsd(existingModel.cacheSavingsUsd + entry.cacheSavingsUsd);
      existingModel.inputTokens += entry.inputTokens;
      existingModel.cachedTokens += entry.cachedTokens;
      existingModel.outputTokens += entry.outputTokens;
      existingModel.entryCount += 1;
    } else {
      modelMap.set(modelKey, {
        model: modelKey,
        provider: entry.provider,
        totalCostUsd: entry.totalCostUsd,
        cacheSavingsUsd: entry.cacheSavingsUsd,
        inputTokens: entry.inputTokens,
        cachedTokens: entry.cachedTokens,
        outputTokens: entry.outputTokens,
        entryCount: 1
      });
    }
  }

  const sortedEntries = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const byMonth = Array.from(monthMap.values()).sort((a, b) => b.month.localeCompare(a.month));
  const byModel = Array.from(modelMap.values()).sort((a, b) => b.totalCostUsd - a.totalCostUsd);

  return {
    entries: sortedEntries,
    byMonth,
    byModel,
    totals: {
      totalCostUsd: roundUsd(totalCostUsd),
      cacheSavingsUsd: roundUsd(cacheSavingsUsd),
      inputCostUsd: roundUsd(inputCostUsd),
      cachedCostUsd: roundUsd(cachedCostUsd),
      cacheWriteCostUsd: roundUsd(cacheWriteCostUsd),
      outputCostUsd: roundUsd(outputCostUsd),
      inputTokens,
      cachedTokens,
      cacheWriteTokens,
      outputTokens,
      entryCount: entries.length
    }
  };
}

export function renderMarkdownSummary(
  summary: LedgerSummary,
  options?: { title?: string; generatedAt?: string; monthlyBudgetUsd?: number }
): string {
  const title = options?.title ?? "AI Cost & Prompt Ledger Summary";
  const generatedAt = options?.generatedAt ?? new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push(`# ${title}`);
  lines.push("");
  lines.push(`> [!info] Generated ${generatedAt} — ${summary.totals.entryCount} logged runs`);
  lines.push(`> **Total Spend:** ${formatUsd(summary.totals.totalCostUsd)} | **Prompt Cache Savings:** ${formatUsd(summary.totals.cacheSavingsUsd)}`);

  if (options?.monthlyBudgetUsd && options.monthlyBudgetUsd > 0 && summary.byMonth.length > 0) {
    const latest = summary.byMonth[0];
    const pct = Math.round((latest.totalCostUsd / options.monthlyBudgetUsd) * 100);
    lines.push(
      `> **Latest Month (${latest.month}):** ${formatUsd(latest.totalCostUsd)} / ${formatUsd(options.monthlyBudgetUsd, 2)} (${pct}% of budget)`
    );
  }

  lines.push("");
  lines.push("## Monthly Totals");
  lines.push("");
  if (summary.byMonth.length === 0) {
    lines.push("_No AI cost entries found._");
  } else {
    lines.push("| Month | Runs | Input Tokens | Cached Tokens | Output Tokens | Cache Saved | Total Spend |");
    lines.push("| --- | ---: | ---: | ---: | ---: | ---: | ---: |");
    for (const m of summary.byMonth) {
      lines.push(
        `| ${m.month} | ${m.entryCount} | ${m.inputTokens.toLocaleString("en-US")} | ${m.cachedTokens.toLocaleString("en-US")} | ${m.outputTokens.toLocaleString("en-US")} | ${formatUsd(m.cacheSavingsUsd)} | ${formatUsd(m.totalCostUsd)} |`
      );
    }
  }

  lines.push("");
  lines.push("## Spend by Model");
  lines.push("");
  if (summary.byModel.length === 0) {
    lines.push("_No model entries logged yet._");
  } else {
    lines.push("| Model | Provider | Runs | Input + Cached | Output | Cache Saved | Spend |");
    lines.push("| --- | --- | ---: | ---: | ---: | ---: | ---: |");
    for (const m of summary.byModel) {
      const totalIn = m.inputTokens + m.cachedTokens;
      lines.push(
        `| \`${m.model}\` | ${m.provider} | ${m.entryCount} | ${totalIn.toLocaleString("en-US")} | ${m.outputTokens.toLocaleString("en-US")} | ${formatUsd(m.cacheSavingsUsd)} | ${formatUsd(m.totalCostUsd)} |`
      );
    }
  }

  lines.push("");
  lines.push("## Pro Sync & Prompt Cost Templates");
  lines.push("");
  lines.push(
    `Need automated API invoice sync, Dataview dashboards, and team budget templates? Visit [DevIntel Store](${PAYHIP_STORE_URL}).`
  );
  lines.push("");

  return lines.join("\n");
}

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLedgerCsv(entries: CostEntry[]): string {
  const headers = [
    "date",
    "month",
    "source",
    "model",
    "resolved_model",
    "provider",
    "input_tokens",
    "cached_tokens",
    "cache_write_tokens",
    "output_tokens",
    "input_cost_usd",
    "cached_cost_usd",
    "cache_write_cost_usd",
    "output_cost_usd",
    "total_cost_usd",
    "cache_savings_usd",
    "project",
    "prompt"
  ];

  const rows = [headers.join(",")];
  for (const e of entries) {
    rows.push(
      [
        e.date,
        e.month,
        e.source,
        e.model,
        e.resolvedModel,
        e.provider,
        e.inputTokens,
        e.cachedTokens,
        e.cacheWriteTokens,
        e.outputTokens,
        e.inputCostUsd.toFixed(6),
        e.cachedCostUsd.toFixed(6),
        e.cacheWriteCostUsd.toFixed(6),
        e.outputCostUsd.toFixed(6),
        e.totalCostUsd.toFixed(6),
        e.cacheSavingsUsd.toFixed(6),
        e.project,
        e.prompt
      ]
        .map(escapeCsvField)
        .join(",")
    );
  }
  return rows.join("\n") + "\n";
}
