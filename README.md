# AI Cost & Prompt Ledger for Obsidian

Track LLM token usage, prompt-caching discounts, and monthly AI spend directly inside your Obsidian Markdown notes.

## Features

- **Inline `ai-cost` Code Block Renderer**: Renders live cost breakdown tables and prompt-caching savings inside any note.
- **Markdown Frontmatter & Vault Scanner**: Aggregates token logs from both `ai-cost` fenced blocks and YAML frontmatter across your entire vault.
- **Built-in Model Pricing & Caching Discounts**:
  - **OpenAI**: `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini`, `o1`, `o3-mini` (50%–75% cached input discount)
  - **Anthropic Claude**: `claude-3-7-sonnet`, `claude-3-5-sonnet`, `claude-3-5-haiku`, `claude-sonnet-4`, `claude-opus-4` (90% cache read discount + cache write rates)
  - **Google Gemini**: `gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-pro` (75% cached input discount)
  - **DeepSeek**: `deepseek-chat` (`deepseek-v3`), `deepseek-reasoner` (`deepseek-r1`) (cache hit pricing)
  - **Custom Rates**: Override per-1M token rates inline or in plugin settings.
- **Monthly Ledger Summary & CSV Export**: Generate `AI Cost Ledger Summary.md` with monthly spend and budget tracking, or export clean RFC-4180 CSV (`ai-cost-ledger-export.csv`).
- **Zero Runtime Dependencies**: Pure TypeScript compiled into a standalone `main.js` requiring only Obsidian.

## Usage

### 1. Fenced `ai-cost` Code Block (Key-Value)

````markdown
```ai-cost
model: claude-3-5-sonnet
input: 12000
cached: 48000
output: 2400
date: 2026-12-17
prompt: Refactor auth middleware
```
````

### 2. Multiple Runs or JSON / Shorthand

````markdown
```ai-cost
[
  { "model": "gpt-4o", "input": 10000, "cached": 20000, "output": 1500, "date": "2026-12-17" },
  { "model": "deepseek-chat", "input": 50000, "cached": 100000, "output": 4000, "date": "2026-12-17" }
]
```
````

Pipe shorthand (`model | input | cached | output | date | prompt`):

````markdown
```ai-cost
gemini-2.5-flash | 40000 | 120000 | 3500 | 2026-12-17 | Batch summarize research notes
```
````

### 3. YAML Frontmatter Logs

```yaml
---
ai_model: gpt-4o
ai_input_tokens: 15000
ai_cached_tokens: 30000
ai_output_tokens: 1800
ai_date: 2026-12-17
---
```

Or multiple entries under `ai_cost:`:

```yaml
---
ai_date: 2026-12-17
ai_cost:
  - model: claude-3-7-sonnet
    input: 8000
    cached: 32000
    output: 1200
  - model: deepseek-reasoner
    input: 20000
    cached: 0
    output: 4000
---
```

## Commands

- **AI Cost: Summarize Vault / Current Note Spend** — Scans the vault, generates `AI Cost Ledger Summary.md`, opens it, and displays current note + vault totals.
- **AI Cost: Summarize Current Note Spend** — Shows run count, total cost, and cache savings for the active note.
- **AI Cost: Export CSV** — Writes `ai-cost-ledger-export.csv` in your vault root.

## Pro Sync & Prompt Cost Templates

Looking for automated OpenAI / Anthropic / Gemini / DeepSeek API invoice sync scripts, Dataview cost dashboards, and team budget templates? Visit [DevIntel Store](https://payhip.com/DevIntelStore).

## Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the [GitHub Release](https://github.com/alexgootvn4-0605/obsidian-ai-cost-prompt-ledger/releases/latest).
2. Copy them into `<Vault>/.obsidian/plugins/ai-cost-prompt-ledger/`.
3. Reload Obsidian and enable **AI Cost & Prompt Ledger** in **Settings → Community plugins**.

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## License

MIT
