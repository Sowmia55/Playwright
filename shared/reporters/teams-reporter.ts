/* eslint-disable no-console -- reporter diagnostics */
import * as fs from "fs";
import * as path from "path";
import { PlaywrightResults, PlaywrightResultsSummary, PlaywrightTestResult } from "./models";
import { fetchAiAdaptiveCardSection } from "./teams-ai-section";
import { sendTeamsNotificationFromReporter } from "./teams-bot";

interface AdaptiveCard {
  type: string;
  attachments: {
    contentType: string;
    content: Record<string, unknown>;
  }[];
}

type SpecEntry = { module: string; spec: string; passed: number; failed: number; skipped: number };
type RegistrationUtilEntry = { ssnValue: string; ssoId: string; email: string };
type CardBlock = Record<string, unknown>;
type EvincedSeverityCounts = { critical: number; serious: number; moderate: number; minor: number; total: number };
type EvincedSpecSeverity = { module: string; spec: string } & EvincedSeverityCounts;

const MAX_FAILED_ROWS = 10;
const REGISTRATION_ROWS_PER_TABLE = 20;

function columnBlock(text: string, color?: string): CardBlock {
  return {
    type: "Column",
    width: "stretch",
    items: [{ type: "TextBlock", text, size: "medium", ...(color ? { color } : {}) }],
  };
}

function buildSpecMap(testResults: PlaywrightTestResult[]): Record<string, SpecEntry> {
  const specMap: Record<string, SpecEntry> = {};
  for (const r of testResults) {
    if (!specMap[r.file]) {
      const parts = r.file.split("/");
      const module = parts.length > 2 ? parts[parts.length - 2] : parts[0];
      specMap[r.file] = { module, spec: parts[parts.length - 1], passed: 0, failed: 0, skipped: 0 };
    }
    if (r.status === "passed") specMap[r.file].passed++;
    else if (r.status === "failed") specMap[r.file].failed++;
    else if (r.status === "skipped") specMap[r.file].skipped++;
  }
  return specMap;
}

function buildSummaryColumnSet(summary: PlaywrightResultsSummary, successRate: number): CardBlock {
  return {
    type: "ColumnSet",
    spacing: "medium",
    columns: [
      columnBlock(`**${summary.total}** Tests`),
      columnBlock(`🟩 **${summary.passed}** Passed`, "good"),
      columnBlock(`🟥 **${summary.failed}** Failed`, summary.failed > 0 ? "attention" : "default"),
      columnBlock(`⏭️ **${summary.skipped}** Skipped`, summary.skipped > 0 ? "warning" : "default"),
      columnBlock(`**${successRate}%** Success`),
    ],
  };
}

function buildTableHeaderRow(): CardBlock {
  const cell = (text: string): CardBlock => ({
    type: "TableCell",
    items: [{ type: "TextBlock", text, weight: "bolder" }],
  });
  return {
    type: "TableRow",
    style: "accent",
    cells: [cell("Module"), cell("Spec"), cell("Tests"), cell("Pass"), cell("Fail"), cell("Skip")],
  };
}

function buildTableDataRow(data: SpecEntry): CardBlock {
  const total = data.passed + data.failed + data.skipped;
  const statCell = (text: string, color: string): CardBlock => ({
    type: "TableCell",
    items: [{ type: "TextBlock", text, color }],
  });
  return {
    type: "TableRow",
    cells: [
      { type: "TableCell", items: [{ type: "TextBlock", text: data.module, wrap: true }] },
      { type: "TableCell", items: [{ type: "TextBlock", text: data.spec, wrap: true }] },
      { type: "TableCell", items: [{ type: "TextBlock", text: total.toString() }] },
      statCell(data.passed.toString(), data.passed > 0 ? "good" : "default"),
      statCell(data.failed.toString(), "attention"),
      statCell(data.skipped.toString(), data.skipped > 0 ? "warning" : "default"),
    ],
  };
}

function buildFailedSpecsTable(entries: SpecEntry[]): CardBlock {
  return {
    type: "Table",
    columns: [{ width: 2 }, { width: 3 }, { width: "55px" }, { width: "50px" }, { width: "50px" }, { width: "50px" }],
    rows: [buildTableHeaderRow(), ...entries.map(buildTableDataRow)],
  };
}

function getRegistrationCsvInputCount(rawCsv: string): number {
  const normalized = rawCsv
    .replace(/%0A/gi, "\n")
    .replace(/%0D/gi, "\n")
    .replace(/\\n/g, "\n");
  const rows = normalized
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter((row) => row.length > 0);

  // First row is the CSV header when input is valid.
  return rows.length > 1 ? rows.length - 1 : 0;
}

function buildRegistrationTableHeaderRow(): CardBlock {
  const cell = (text: string): CardBlock => ({
    type: "TableCell",
    items: [{ type: "TextBlock", text, weight: "bolder" }],
  });

  return {
    type: "TableRow",
    style: "accent",
    cells: [cell("SSN"), cell("SSO ID"), cell("Email")],
  };
}

function buildRegistrationTableDataRow(entry: RegistrationUtilEntry): CardBlock {
  return {
    type: "TableRow",
    cells: [
      { type: "TableCell", items: [{ type: "TextBlock", text: entry.ssnValue, wrap: true }] },
      { type: "TableCell", items: [{ type: "TextBlock", text: entry.ssoId, wrap: true }] },
      { type: "TableCell", items: [{ type: "TextBlock", text: entry.email, wrap: true }] },
    ],
  };
}

function buildRegistrationTable(entries: RegistrationUtilEntry[]): CardBlock {
  return {
    type: "Table",
    columns: [{ width: 2 }, { width: 2 }, { width: 3 }],
    rows: [buildRegistrationTableHeaderRow(), ...entries.map(buildRegistrationTableDataRow)],
  };
}

function chunkRegistrationRows(entries: RegistrationUtilEntry[], chunkSize: number): RegistrationUtilEntry[][] {
  const chunks: RegistrationUtilEntry[][] = [];
  for (let idx = 0; idx < entries.length; idx += chunkSize) {
    chunks.push(entries.slice(idx, idx + chunkSize));
  }
  return chunks;
}

function appendRegistrationUtilSection(
  body: CardBlock[],
  registrationRows: RegistrationUtilEntry[],
  summary?: PlaywrightResultsSummary,
) {
  const manualCsv = process.env.IAM_REGISTRATION_UTIL_CSV;
  if (!manualCsv && registrationRows.length === 0) return;

  body.push({ type: "TextBlock", text: "Registration Util Metadata", weight: "bolder", spacing: "medium" });

  if (manualCsv) {
    const inputCount = getRegistrationCsvInputCount(manualCsv);
    body.push({
      type: "TextBlock",
      text: `IAM_REGISTRATION_UTIL_CSV is set${inputCount > 0 ? ` (${inputCount} input row(s))` : ""}.`,
      wrap: true,
      spacing: "small",
      isSubtle: true,
    });
  }

  if (registrationRows.length === 0) {
    const skippedOnlyRun = summary && summary.total > 0 && summary.skipped === summary.total;
    body.push({
      type: "TextBlock",
      text: skippedOnlyRun
        ? "No registration entries were captured because all registration util tests were skipped."
        : "No registration entries were captured from test output.",
      wrap: true,
      color: "warning",
      spacing: "small",
      isSubtle: true,
    });
    return;
  }

  body.push({
    type: "TextBlock",
    text: `${registrationRows.length} registration entr${registrationRows.length === 1 ? "y" : "ies"} captured.`,
    wrap: true,
    spacing: "small",
    isSubtle: true,
  });

  const registrationChunks = chunkRegistrationRows(registrationRows, REGISTRATION_ROWS_PER_TABLE);
  registrationChunks.forEach((chunk, idx) => {
    if (registrationChunks.length > 1) {
      body.push({
        type: "TextBlock",
        text: `Batch ${idx + 1}/${registrationChunks.length}`,
        wrap: true,
        spacing: "small",
        isSubtle: true,
      });
    }
    body.push(buildRegistrationTable(chunk));
  });
}

async function appendFailedSection(body: CardBlock[], failedEntries: SpecEntry[], aiAnalysisFilePath?: string) {
  body.push({ type: "TextBlock", text: "Failed Specs", weight: "bolder", spacing: "medium" });

  const isTruncated = failedEntries.length > MAX_FAILED_ROWS;
  const displayed = isTruncated ? failedEntries.slice(0, MAX_FAILED_ROWS) : failedEntries;

  body.push(buildFailedSpecsTable(displayed));

  if (isTruncated) {
    body.push({
      type: "TextBlock",
      text: ` ⚠️ ${failedEntries.length} specs are failing - only the first ${MAX_FAILED_ROWS} are shown above.`,
      wrap: true,
      color: "warning",
      spacing: "small",
      isSubtle: true,
    });
  }

  if (process.env.ENABLE_AI_ANALYSIS === "true" && aiAnalysisFilePath) {
    console.log(`Fetching AI analysis from QE AI API for: ${aiAnalysisFilePath}`);
    const aiSections = await fetchAiAdaptiveCardSection(aiAnalysisFilePath);
    if (aiSections) {
      body.push(...aiSections);
      console.log("AI analysis section added to Teams card");
    }
  }
}

function buildEnvColumnSet(environment?: string): CardBlock | null {
  const columns: CardBlock[] = [];

  if (environment) {
    columns.push(
      { type: "Column", width: "auto", items: [{ type: "TextBlock", text: "**Environment:**", weight: "bolder" }] },
      { type: "Column", width: "stretch", items: [{ type: "TextBlock", text: environment }] },
    );
  }

  const ciSource = process.env.CI_PIPELINE_SOURCE || process.env.CI_JOB_NAME
    || process.env.GITHUB_EVENT_NAME || process.env.GITHUB_WORKFLOW;
  if (ciSource) {
    columns.push(
      { type: "Column", width: "auto", items: [{ type: "TextBlock", text: "**CI Source:**", weight: "bolder" }] },
      { type: "Column", width: "stretch", items: [{ type: "TextBlock", text: ciSource }] },
    );
  }

  const manualCsv = process.env.IAM_REGISTRATION_UTIL_CSV;
  if (manualCsv) {
    const inputCount = getRegistrationCsvInputCount(manualCsv);
    columns.push(
      { type: "Column", width: "auto", items: [{ type: "TextBlock", text: "**IAM CSV:**", weight: "bolder" }] },
      { type: "Column", width: "stretch", items: [{ type: "TextBlock", text: inputCount > 0 ? `${inputCount} row(s)` : "none" }] },
    );
  }

  return columns.length > 0 ? { type: "ColumnSet", spacing: "medium", columns } : null;
}

// -----------------------------------------------------------------------------
// Evinced Accessibility Severity Report
// -----------------------------------------------------------------------------

function readEvincedSeverityData(): EvincedSpecSeverity[] | null {
  if (process.env.EV_SWITCH_ON !== "true") return null;

  const reportPath = path.join(process.cwd(), "playwright-report", "aggregatedReport.json");
  if (!fs.existsSync(reportPath)) return null;

  try {
    const raw = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
    const issues: { severity?: { name?: string }; customLabel?: [string, string][] }[] =
      Array.isArray(raw) ? raw : (raw.issues || raw.failedValidations || []);

    if (issues.length === 0) return null;

    const specMap = new Map<string, EvincedSeverityCounts>();
    for (const issue of issues) {
      let module = "unknown";
      if (issue.customLabel) {
        for (const [key, value] of issue.customLabel) {
          if (key === "module") { module = value; break; }
        }
      }

      if (!specMap.has(module)) {
        specMap.set(module, { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0 });
      }
      const counts = specMap.get(module)!;
      const severity = (issue.severity?.name || "minor").toLowerCase();
      if (severity === "critical") counts.critical++;
      else if (severity === "serious") counts.serious++;
      else if (severity === "moderate") counts.moderate++;
      else counts.minor++;
      counts.total++;
    }

    return Array.from(specMap.entries())
      .map(([key, counts]) => ({ module: "accessibility", spec: key, ...counts }))
      .sort((a, b) => b.total - a.total);
  } catch (err) {
    console.error("Failed to parse Evinced JSON report for severity data:", err);
    return null;
  }
}

function buildSeveritySummaryColumnSet(data: EvincedSpecSeverity[]): CardBlock {
  const totals = data.reduce(
    (acc, d) => ({
      critical: acc.critical + d.critical,
      serious: acc.serious + d.serious,
      moderate: acc.moderate + d.moderate,
      minor: acc.minor + d.minor,
      total: acc.total + d.total,
    }),
    { critical: 0, serious: 0, moderate: 0, minor: 0, total: 0 },
  );

  return {
    type: "ColumnSet",
    spacing: "medium",
    columns: [
      columnBlock(`**${totals.total}** Issues`),
      columnBlock(`🔴 **${totals.critical}** Critical`, totals.critical > 0 ? "attention" : "default"),
      columnBlock(`🟠 **${totals.serious}** Serious`, totals.serious > 0 ? "warning" : "default"),
      columnBlock(`🟡 **${totals.moderate}** Moderate`),
      columnBlock(`🔵 **${totals.minor}** Minor`),
    ],
  };
}

function buildSeverityTableHeaderRow(): CardBlock {
  const cell = (text: string): CardBlock => ({
    type: "TableCell",
    items: [{ type: "TextBlock", text, weight: "bolder" }],
  });

  return {
    type: "TableRow",
    style: "accent",
    cells: [cell("Module"), cell("Critical"), cell("Serious"), cell("Moderate"), cell("Minor"), cell("Total")],
  };
}

function buildSeverityTableDataRow(data: EvincedSpecSeverity): CardBlock {
  const statCell = (text: string, color: string): CardBlock => ({
    type: "TableCell",
    items: [{ type: "TextBlock", text, color }],
  });
  return {
    type: "TableRow",
    cells: [
      { type: "TableCell", items: [{ type: "TextBlock", text: data.spec, wrap: true }] },
      statCell(data.critical.toString(), data.critical > 0 ? "attention" : "default"),
      statCell(data.serious.toString(), data.serious > 0 ? "warning" : "default"),
      statCell(data.moderate.toString(), "default"),
      statCell(data.minor.toString(), "default"),
      statCell(data.total.toString(), "default"),
    ],
  };
}

function buildSeverityTable(entries: EvincedSpecSeverity[]): CardBlock {
  return {
    type: "Table",
    columns: [{ width: 4 }, { width: "60px" }, { width: "60px" }, { width: "65px" }, { width: "50px" }, { width: "50px" }],
    rows: [buildSeverityTableHeaderRow(), ...entries.map(buildSeverityTableDataRow)],
  };
}

function appendAccessibilitySeveritySection(body: CardBlock[]): void {
  if (process.env.EV_SWITCH_ON !== "true") return;

  const severityData = readEvincedSeverityData();
  if (!severityData || severityData.length === 0) {
    body.push({ type: "TextBlock", text: "✅ No accessibility issues found", weight: "bolder", color: "good",
      spacing: "medium" });
    return;
  }

  body.push({ type: "TextBlock", text: "Accessibility Issues by Severity", weight: "bolder", spacing: "medium" });
  body.push(buildSeveritySummaryColumnSet(severityData));

  const displayed = severityData.length > MAX_FAILED_ROWS ? severityData.slice(0, MAX_FAILED_ROWS) : severityData;
  body.push(buildSeverityTable(displayed));

  if (severityData.length > MAX_FAILED_ROWS) {
    body.push({
      type: "TextBlock",
      text: `⚠️ ${severityData.length} specs with issues - showing first ${MAX_FAILED_ROWS}.`,
      wrap: true,
      color: "warning",
      spacing: "small",
      isSubtle: true,
    });
  }
}

function buildCardActions(baseUrl?: string): CardBlock[] {
  const actions: CardBlock[] = [];
  if (baseUrl) {
    actions.push({ type: "Action.OpenUrl", title: "View Application", url: baseUrl });
  }
  const pipelineUrl = process.env.CI_PIPELINE_URL
    ?? (process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : undefined);
  if (pipelineUrl) {
    actions.push({ type: "Action.OpenUrl", title: "View CI Pipeline", url: pipelineUrl });
  }
  const s3Prefix = process.env.S3_REPORT_PREFIX;
  const s3BaseUrl = process.env.S3_REPORT_BASE_URL;
  if (s3Prefix && s3BaseUrl) {
    const reportUrl = `${s3BaseUrl}/${s3Prefix}/playwright-report/index.html`;
    actions.push({ type: "Action.OpenUrl", title: "View Report", url: reportUrl });
  }
  return actions;
}

export async function generateTeamsAdaptiveCard({
  results,
  title,
  environment,
  baseUrl,
  aiAnalysisFilePath,
  registrationUtilRows = [],
}: {
  results: PlaywrightResults;
  title: string;
  environment?: string;
  baseUrl?: string;
  aiAnalysisFilePath?: string;
  registrationUtilRows?: RegistrationUtilEntry[];
}): Promise<AdaptiveCard> {
  const { summary } = results;
  const successRate = summary.total > 0 ? Math.round((summary.passed / summary.total) * 100) : 0;
  const specMap = buildSpecMap(results.results);
  const failedEntries = Object.values(specMap).filter((d) => d.failed > 0);

  const body: CardBlock[] = [];
  body.push({ type: "TextBlock", text: title, size: "large", weight: "bolder" });

  if (process.env.EV_SWITCH_ON !== "true") {
    body.push(buildSummaryColumnSet(summary, successRate));
  }

  if (failedEntries.length === 0 && process.env.EV_SWITCH_ON !== "true") {
    body.push({ type: "TextBlock", text: "🎉 All tests passed!", weight: "bolder", color: "good", spacing: "medium" });
  } else if (process.env.EV_SWITCH_ON !== "true") {
    await appendFailedSection(body, failedEntries, aiAnalysisFilePath);
  }

  appendAccessibilitySeveritySection(body);

  if (process.env.EV_SWITCH_ON === "true" && failedEntries.length > 0) {
    body.push({
      type: "TextBlock",
      text: ` ⚠️ ${failedEntries.length} test(s) failed due to script/environment issues - accessibility scan may be incomplete.`,
      wrap: true,
      color: "warning",
      spacing: "medium",
      isSubtle: true,
    });
  }

  const envBlock = buildEnvColumnSet(environment);
  if (envBlock) body.push(envBlock);
  appendRegistrationUtilSection(body, registrationUtilRows, summary);

  const actions = buildCardActions(baseUrl);

  if (process.env.EV_SWITCH_ON === "true") {
    actions.push({
      type: "Action.OpenUrl",
      title: "View Evinced Platform",
      url: "https://platform.evinced.com/web-sdk",
    });
  }

  return {
    type: "message",
    attachments: [
      {
        contentType: "application/vnd.microsoft.card.adaptive",
        content: {
          $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
          type: "AdaptiveCard",
          version: "1.4",
          msteams: { width: "Full" },
          body,
          ...(actions.length > 0 && { actions }),
        },
      },
    ],
  };
}

function resolveTeamsChannelId(): string | undefined {
  if (process.env.TEST_ENV === "demo") {
    return process.env.SALESDEMO_TEAMS_CHANNEL_ID || process.env.TEAMS_CHANNEL_ID;
  }
  return process.env.TEAMS_CHANNEL_ID;
}

export async function sendTeamsNotification(card: AdaptiveCard) {
  const rawTeamsChannelId = resolveTeamsChannelId();
  await sendTeamsNotificationFromReporter(card, rawTeamsChannelId);
}
