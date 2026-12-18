import {
  App,
  MarkdownPostProcessorContext,
  MarkdownView,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  TFile
} from "obsidian";
import {
  aggregateLedger,
  CostEntry,
  exportLedgerCsv,
  formatUsd,
  ModelPricing,
  parseAiCostBlock,
  parseMarkdownNote,
  PAYHIP_STORE_URL,
  renderMarkdownSummary
} from "./ledger";

export interface AICostSettings {
  summaryNotePath: string;
  csvExportPath: string;
  monthlyBudgetUsd: number;
  showProCtaInBlocks: boolean;
  customPricingJson: string;
}

export const DEFAULT_SETTINGS: AICostSettings = {
  summaryNotePath: "AI Cost Ledger Summary.md",
  csvExportPath: "ai-cost-ledger-export.csv",
  monthlyBudgetUsd: 50,
  showProCtaInBlocks: true,
  customPricingJson: "{}"
};

export default class AICostPromptLedgerPlugin extends Plugin {
  settings: AICostSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.registerMarkdownCodeBlockProcessor(
      "ai-cost",
      (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
        this.renderAiCostBlock(source, el, ctx);
      }
    );

    this.addCommand({
      id: "summarize-vault-and-note",
      name: "AI Cost: Summarize Vault / Current Note Spend",
      callback: async () => {
        await this.summarizeVaultAndCurrentNote();
      }
    });

    this.addCommand({
      id: "summarize-current-note",
      name: "AI Cost: Summarize Current Note Spend",
      checkCallback: (checking: boolean) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view || !view.file) return false;
        if (!checking) {
          void this.summarizeSingleNote(view.file);
        }
        return true;
      }
    });

    this.addCommand({
      id: "export-csv",
      name: "AI Cost: Export CSV",
      callback: async () => {
        await this.exportVaultCsv();
      }
    });

    this.addSettingTab(new AICostSettingTab(this.app, this));
  }

  private getCustomPricingMap(): Record<string, ModelPricing> | undefined {
    try {
      const parsed: unknown = JSON.parse(this.settings.customPricingJson || "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, ModelPricing>;
      }
    } catch {
      // Ignore malformed custom JSON and fall back to built-in pricing table.
    }
    return undefined;
  }

  private renderAiCostBlock(
    source: string,
    el: HTMLElement,
    ctx: MarkdownPostProcessorContext
  ): void {
    const customPricing = this.getCustomPricingMap();
    const { entries, warnings } = parseAiCostBlock(
      source,
      ctx.sourcePath || "note",
      undefined,
      customPricing
    );

    const card = el.createDiv({ cls: "ai-cost-card" });
    const summary = aggregateLedger(entries);

    const header = card.createDiv({ cls: "ai-cost-header" });
    header.createSpan({
      cls: "ai-cost-title",
      text: `AI Cost Ledger (${summary.totals.entryCount} ${
        summary.totals.entryCount === 1 ? "run" : "runs"
      })`
    });

    const badges = header.createDiv();
    badges.createSpan({
      cls: "ai-cost-total-badge",
      text: formatUsd(summary.totals.totalCostUsd)
    });
    if (summary.totals.cacheSavingsUsd > 0) {
      badges.createSpan({
        cls: "ai-cost-savings-badge",
        text: `saved ${formatUsd(summary.totals.cacheSavingsUsd)}`
      });
    }

    if (entries.length === 0) {
      card.createDiv({
        cls: "ai-cost-error",
        text: "No valid ai-cost entries detected. Expected model + input/cached/output tokens."
      });
    } else {
      const table = card.createEl("table", { cls: "ai-cost-table" });
      const thead = table.createEl("thead");
      const headRow = thead.createEl("tr");
      for (const label of ["Model", "Input", "Cached", "Output", "Saved", "Cost"]) {
        const th = headRow.createEl("th", { text: label });
        if (label !== "Model") th.addClass("ai-cost-num");
      }

      const tbody = table.createEl("tbody");
      for (const entry of entries) {
        const row = tbody.createEl("tr");
        row.createEl("td", {
          text: entry.prompt ? `${entry.model} (${entry.prompt})` : entry.model
        });
        row.createEl("td", {
          cls: "ai-cost-num",
          text: entry.inputTokens.toLocaleString("en-US")
        });
        row.createEl("td", {
          cls: "ai-cost-num",
          text: entry.cachedTokens.toLocaleString("en-US")
        });
        row.createEl("td", {
          cls: "ai-cost-num",
          text: entry.outputTokens.toLocaleString("en-US")
        });
        row.createEl("td", {
          cls: "ai-cost-num",
          text: formatUsd(entry.cacheSavingsUsd)
        });
        row.createEl("td", {
          cls: "ai-cost-num",
          text: formatUsd(entry.totalCostUsd)
        });
      }
    }

    for (const warning of warnings) {
      card.createDiv({ cls: "ai-cost-error", text: warning });
    }

    const footer = card.createDiv({ cls: "ai-cost-footer" });
    footer.createSpan({
      text: `Tokens: ${(
        summary.totals.inputTokens +
        summary.totals.cachedTokens +
        summary.totals.outputTokens
      ).toLocaleString("en-US")}`
    });

    if (this.settings.showProCtaInBlocks) {
      const link = footer.createEl("a", {
        cls: "ai-cost-cta",
        text: "Pro Sync & Templates →",
        href: PAYHIP_STORE_URL
      });
      link.setAttr("target", "_blank");
      link.setAttr("rel", "noopener noreferrer");
    }
  }

  private async collectVaultEntries(): Promise<{ entries: CostEntry[]; scannedFiles: number }> {
    const files = this.app.vault.getMarkdownFiles();
    const customPricing = this.getCustomPricingMap();
    const allEntries: CostEntry[] = [];

    for (const file of files) {
      if (file.path === this.settings.summaryNotePath) continue;
      const content = await this.app.vault.cachedRead(file);
      if (!content.includes("ai-cost") && !content.includes("ai_model") && !content.includes("model:")) {
        continue;
      }
      const fallbackDate = new Date(file.stat.mtime).toISOString().slice(0, 10);
      const parsed = parseMarkdownNote(content, file.path, fallbackDate, customPricing);
      allEntries.push(...parsed.entries);
    }

    return { entries: allEntries, scannedFiles: files.length };
  }

  private async summarizeSingleNote(file: TFile): Promise<void> {
    const content = await this.app.vault.cachedRead(file);
    const customPricing = this.getCustomPricingMap();
    const fallbackDate = new Date(file.stat.mtime).toISOString().slice(0, 10);
    const { entries } = parseMarkdownNote(content, file.path, fallbackDate, customPricing);
    const summary = aggregateLedger(entries);

    new Notice(
      `${file.basename}: ${summary.totals.entryCount} runs | Spend ${formatUsd(
        summary.totals.totalCostUsd
      )} | Cache saved ${formatUsd(summary.totals.cacheSavingsUsd)}`,
      6000
    );
  }

  private async summarizeVaultAndCurrentNote(): Promise<void> {
    const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
    const customPricing = this.getCustomPricingMap();

    let noteStatus = "";
    if (activeView?.file) {
      const noteContent = await this.app.vault.cachedRead(activeView.file);
      const fallbackDate = new Date(activeView.file.stat.mtime).toISOString().slice(0, 10);
      const noteParsed = parseMarkdownNote(
        noteContent,
        activeView.file.path,
        fallbackDate,
        customPricing
      );
      const noteSummary = aggregateLedger(noteParsed.entries);
      noteStatus = `Current note (${activeView.file.basename}): ${formatUsd(
        noteSummary.totals.totalCostUsd
      )}. `;
    }

    const { entries, scannedFiles } = await this.collectVaultEntries();
    const vaultSummary = aggregateLedger(entries);
    const markdown = renderMarkdownSummary(vaultSummary, {
      monthlyBudgetUsd: this.settings.monthlyBudgetUsd
    });

    const targetPath = this.settings.summaryNotePath.trim() || DEFAULT_SETTINGS.summaryNotePath;
    const existing = this.app.vault.getAbstractFileByPath(targetPath);
    let summaryFile: TFile;

    if (existing instanceof TFile) {
      await this.app.vault.modify(existing, markdown);
      summaryFile = existing;
    } else {
      summaryFile = await this.app.vault.create(targetPath, markdown);
    }

    await this.app.workspace.getLeaf(false).openFile(summaryFile);

    new Notice(
      `${noteStatus}Vault (${scannedFiles} notes): ${vaultSummary.totals.entryCount} runs, ${formatUsd(
        vaultSummary.totals.totalCostUsd
      )} total, ${formatUsd(vaultSummary.totals.cacheSavingsUsd)} saved.`,
      7000
    );
  }

  private async exportVaultCsv(): Promise<void> {
    const { entries } = await this.collectVaultEntries();
    const summary = aggregateLedger(entries);
    const csv = exportLedgerCsv(summary.entries);

    const csvPath = this.settings.csvExportPath.trim() || DEFAULT_SETTINGS.csvExportPath;
    const existing = this.app.vault.getAbstractFileByPath(csvPath);
    if (existing instanceof TFile) {
      await this.app.vault.modify(existing, csv);
    } else {
      await this.app.vault.create(csvPath, csv);
    }

    new Notice(
      `Exported ${summary.entries.length} AI cost entries (${formatUsd(
        summary.totals.totalCostUsd
      )}) to ${csvPath}`,
      6000
    );
  }

  async loadSettings(): Promise<void> {
    const rawData = (await this.loadData()) as Partial<AICostSettings> | null;
    this.settings = Object.assign({}, DEFAULT_SETTINGS, rawData ?? {});
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}

class AICostSettingTab extends PluginSettingTab {
  plugin: AICostPromptLedgerPlugin;

  constructor(app: App, plugin: AICostPromptLedgerPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl).setName("AI Cost & Prompt Ledger Settings").setHeading();

    new Setting(containerEl)
      .setName("Vault summary note path")
      .setDesc("Markdown file created or updated when summarizing vault AI spend.")
      .addText((text) =>
        text
          .setPlaceholder("AI Cost Ledger Summary.md")
          .setValue(this.plugin.settings.summaryNotePath)
          .onChange(async (value) => {
            this.plugin.settings.summaryNotePath = value.trim() || DEFAULT_SETTINGS.summaryNotePath;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("CSV export path")
      .setDesc("Vault-relative path for exported CSV reports.")
      .addText((text) =>
        text
          .setPlaceholder("ai-cost-ledger-export.csv")
          .setValue(this.plugin.settings.csvExportPath)
          .onChange(async (value) => {
            this.plugin.settings.csvExportPath = value.trim() || DEFAULT_SETTINGS.csvExportPath;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Monthly budget (USD)")
      .setDesc("Target monthly AI spend used for budget percentage in summary reports.")
      .addText((text) =>
        text
          .setPlaceholder("50")
          .setValue(String(this.plugin.settings.monthlyBudgetUsd))
          .onChange(async (value) => {
            const parsed = Number(value);
            if (Number.isFinite(parsed) && parsed >= 0) {
              this.plugin.settings.monthlyBudgetUsd = parsed;
              await this.plugin.saveSettings();
            }
          })
      );

    new Setting(containerEl)
      .setName("Show Pro Sync & Templates link in code blocks")
      .setDesc("Display a subtle link to DevIntel Pro Sync & Prompt Cost Templates inside rendered cards.")
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.showProCtaInBlocks).onChange(async (value) => {
          this.plugin.settings.showProCtaInBlocks = value;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName("Custom model pricing JSON")
      .setDesc('Optional JSON map of model names to { "provider", "inputPer1M", "cachedInputPer1M", "outputPer1M" }.')
      .addTextArea((text) =>
        text
          .setPlaceholder('{"my-model":{"provider":"custom","inputPer1M":1,"cachedInputPer1M":0.2,"outputPer1M":3}}')
          .setValue(this.plugin.settings.customPricingJson)
          .onChange(async (value) => {
            this.plugin.settings.customPricingJson = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl).setName("Pro Sync & Prompt Cost Templates").setHeading();
    const proDesc = containerEl.createEl("p");
    proDesc.appendText(
      "Unlock automated API invoice sync scripts, Dataview cost dashboards, and team budget templates at "
    );
    const link = proDesc.createEl("a", {
      text: PAYHIP_STORE_URL,
      href: PAYHIP_STORE_URL
    });
    link.setAttr("target", "_blank");
    link.setAttr("rel", "noopener noreferrer");
  }
}
