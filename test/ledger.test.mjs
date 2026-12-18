import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import Module, { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { transformSync } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadLedgerModule() {
  const tsSource = fs.readFileSync(path.join(rootDir, "src", "ledger.ts"), "utf8");
  const transformed = transformSync(tsSource, {
    loader: "ts",
    format: "cjs",
    target: "es2020"
  });
  const mod = { exports: {} };
  const fn = new Function("exports", "require", "module", transformed.code);
  fn(mod.exports, createRequire(import.meta.url), mod);
  return mod.exports;
}

const ledger = loadLedgerModule();

test("calculates GPT-4o cost and prompt-caching discount accurately", () => {
  // gpt-4o: input $2.50/1M, cached $1.25/1M, output $10.00/1M
  const entry = ledger.calculateEntryCost({
    model: "gpt-4o",
    inputTokens: 1_000_000,
    cachedTokens: 1_000_000,
    outputTokens: 500_000,
    date: "2026-12-17",
    prompt: "Architecture review"
  });

  assert.equal(entry.provider, "openai");
  assert.equal(entry.pricingMatched, true);
  assert.equal(entry.inputCostUsd, 2.5);
  assert.equal(entry.cachedCostUsd, 1.25);
  assert.equal(entry.outputCostUsd, 5.0);
  assert.equal(entry.totalCostUsd, 8.75);
  assert.equal(entry.cacheSavingsUsd, 1.25);
  assert.equal(entry.month, "2026-12");
});

test("calculates Claude 3.7 Sonnet with cache read & cache write pricing", () => {
  // claude-3-7-sonnet: input $3.00/1M, cached $0.30/1M, cacheWrite $3.75/1M, output $15.00/1M
  const entry = ledger.calculateEntryCost({
    model: "anthropic/claude-3-7-sonnet-20250219",
    inputTokens: 100_000,
    cachedTokens: 1_000_000,
    cacheWriteTokens: 200_000,
    outputTokens: 100_000,
    date: "2026-12-01"
  });

  assert.equal(entry.resolvedModel, "claude-3-7-sonnet");
  assert.equal(entry.provider, "anthropic");
  assert.equal(entry.inputCostUsd, 0.3);
  assert.equal(entry.cachedCostUsd, 0.3);
  assert.equal(entry.cacheWriteCostUsd, 0.75);
  assert.equal(entry.outputCostUsd, 1.5);
  assert.equal(entry.totalCostUsd, 2.85);
  assert.equal(entry.cacheSavingsUsd, 2.7);
});

test("calculates Gemini 2.5 Pro and DeepSeek V3/R1 aliases accurately", () => {
  const gemini = ledger.calculateEntryCost({
    model: "gemini-2.5-pro",
    inputTokens: 400_000,
    cachedTokens: 800_000,
    outputTokens: 100_000,
    date: "2026-11-20"
  });
  // 0.4 * 1.25 = 0.50; 0.8 * 0.3125 = 0.25; 0.1 * 10 = 1.00 => 1.75; savings: 0.8 * 1.25 - 0.25 = 0.75
  assert.equal(gemini.provider, "google");
  assert.equal(gemini.totalCostUsd, 1.75);
  assert.equal(gemini.cacheSavingsUsd, 0.75);

  const deepseek = ledger.calculateEntryCost({
    model: "deepseek-v3",
    inputTokens: 1_000_000,
    cachedTokens: 1_000_000,
    outputTokens: 1_000_000,
    date: "2026-12-10"
  });
  // deepseek-chat: 0.27 + 0.07 + 1.10 = 1.44; savings = 0.20
  assert.equal(deepseek.resolvedModel, "deepseek-chat");
  assert.equal(deepseek.provider, "deepseek");
  assert.equal(deepseek.totalCostUsd, 1.44);
  assert.equal(deepseek.cacheSavingsUsd, 0.2);
});

test("parses ai-cost blocks in key-value, multi-entry, JSON, and pipe formats", () => {
  const kvBlock = `
model: gpt-4o-mini
input: 200,000
cached: 100,000
output: 50,000
date: 2026-12-15
prompt: Daily triage
---
model: deepseek-reasoner
input_tokens: 100_000
cached_tokens: 50_000
output_tokens: 20_000
date: 2026-12-16
`;
  const kvRes = ledger.parseAiCostBlock(kvBlock, "notes/triage.md");
  assert.equal(kvRes.warnings.length, 0);
  assert.equal(kvRes.entries.length, 2);
  assert.equal(kvRes.entries[0].prompt, "Daily triage");
  assert.equal(kvRes.entries[1].resolvedModel, "deepseek-reasoner");

  const jsonBlock = JSON.stringify([
    { model: "gemini-2.5-flash", input: 500000, cached: 500000, output: 100000, date: "2026-12-17" }
  ]);
  const jsonRes = ledger.parseAiCostBlock(jsonBlock, "notes/json.md");
  assert.equal(jsonRes.entries.length, 1);
  assert.equal(jsonRes.entries[0].provider, "google");

  const pipeBlock = "claude-3-5-haiku | 250000 | 100000 | 25000 | 2026-12-17 | Quick lint";
  const pipeRes = ledger.parseAiCostBlock(pipeBlock, "notes/pipe.md");
  assert.equal(pipeRes.entries.length, 1);
  assert.equal(pipeRes.entries[0].prompt, "Quick lint");
});

test("parses Markdown note frontmatter and embedded ai-cost blocks", () => {
  const md = `---
title: Sprint Planning
ai_date: 2026-11-28
ai_cost:
  - model: gpt-4o
    input: 10000
    cached: 20000
    output: 2000
    prompt: Roadmap draft
  - model: claude-3-5-sonnet
    input: 5000
    cached: 15000
    output: 1000
---

# Session Notes

\`\`\`ai-cost
model: gemini-2.0-flash
input: 100000
cached: 0
output: 10000
\`\`\`
`;
  const parsed = ledger.parseMarkdownNote(md, "Projects/Sprint.md");
  assert.equal(parsed.warnings.length, 0);
  assert.equal(parsed.entries.length, 3);
  assert.equal(parsed.entries[0].month, "2026-11");
  assert.equal(parsed.entries[2].date, "2026-11-28");
  assert.equal(parsed.entries[2].source, "Projects/Sprint.md#block-1");
});

test("aggregates monthly totals, renders Markdown summary with CTA, and exports valid CSV", () => {
  const entries = [
    ledger.calculateEntryCost({
      model: "gpt-4o",
      inputTokens: 100_000,
      cachedTokens: 200_000,
      outputTokens: 20_000,
      date: "2026-12-17",
      prompt: 'Summarize "Q4, Ops"',
      source: "Ops.md"
    }),
    ledger.calculateEntryCost({
      model: "claude-3-5-sonnet",
      inputTokens: 50_000,
      cachedTokens: 100_000,
      outputTokens: 10_000,
      date: "2026-11-05",
      prompt: "Code audit",
      source: "Audit.md"
    })
  ];

  const summary = ledger.aggregateLedger(entries);
  assert.equal(summary.byMonth.length, 2);
  assert.equal(summary.byMonth[0].month, "2026-12");
  assert.equal(summary.byMonth[1].month, "2026-11");
  assert.equal(summary.totals.entryCount, 2);

  const md = ledger.renderMarkdownSummary(summary, {
    generatedAt: "2026-12-17",
    monthlyBudgetUsd: 10
  });
  assert.match(md, /## Monthly Totals/);
  assert.match(md, /2026-12/);
  assert.match(md, /https:\/\/payhip\.com\/DevIntelStore/);

  const csv = ledger.exportLedgerCsv(summary.entries);
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[1], /"Summarize ""Q4, Ops"""/);
});

test("built main.js has zero runtime npm dependencies and loads cleanly with obsidian mock", async () => {
  const mainJsPath = path.join(rootDir, "main.js");
  assert.equal(fs.existsSync(mainJsPath), true, "main.js must exist");

  const code = fs.readFileSync(mainJsPath, "utf8");
  const requireMatches = [...code.matchAll(/\brequire\((["'])([^"']+)\1\)/g)].map((m) => m[2]);
  const externalDeps = [...new Set(requireMatches)];
  assert.deepEqual(externalDeps, ["obsidian"]);

  // Verify manifest.json and versions.json match Obsidian plugin spec
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, "manifest.json"), "utf8"));
  assert.equal(manifest.id, "ai-cost-prompt-ledger");
  assert.equal(manifest.version, "1.0.2");
  assert.equal(manifest.minAppVersion, "1.4.0");
  assert.equal(manifest.isDesktopOnly, false);

  const versions = JSON.parse(fs.readFileSync(path.join(rootDir, "versions.json"), "utf8"));
  assert.equal(versions[manifest.version], manifest.minAppVersion);

  // Load main.js in an isolated sandbox mocking only 'obsidian'
  const registeredBlocks = [];
  const registeredCommands = [];
  const registeredTabs = [];

  const mockObsidian = {
    Plugin: class {
      constructor(app, manifestArg) {
        this.app = app;
        this.manifest = manifestArg;
      }
      registerMarkdownCodeBlockProcessor(lang, handler) {
        registeredBlocks.push({ lang, handler });
      }
      addCommand(cmd) {
        registeredCommands.push(cmd);
      }
      addSettingTab(tab) {
        registeredTabs.push(tab);
      }
      async loadData() {
        return {};
      }
      async saveData() {}
    },
    PluginSettingTab: class {},
    Setting: class {},
    Notice: class {},
    MarkdownView: class {},
    TFile: class {}
  };

  const pluginModule = { exports: {} };
  const sandboxRequire = (id) => {
    if (id === "obsidian") return mockObsidian;
    throw new Error(`Unexpected runtime require("${id}")`);
  };

  vm.runInNewContext(code, {
    module: pluginModule,
    exports: pluginModule.exports,
    require: sandboxRequire,
    console,
    process,
    Buffer,
    setTimeout,
    clearTimeout
  });

  const PluginClass = pluginModule.exports.default ?? pluginModule.exports;
  const instance = new PluginClass({ vault: { getMarkdownFiles: () => [] }, workspace: {} }, manifest);
  await instance.onload();

  assert.equal(registeredBlocks.length, 1);
  assert.equal(registeredBlocks[0].lang, "ai-cost");
  assert.ok(registeredCommands.some((c) => c.name === "AI Cost: Summarize Vault / Current Note Spend"));
  assert.ok(registeredCommands.some((c) => c.name === "AI Cost: Export CSV"));
  assert.equal(registeredTabs.length, 1);
});
