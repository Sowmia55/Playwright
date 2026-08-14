/* eslint-disable no-console -- reporter diagnostics */
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  TestError,
  TestStep,
} from "@playwright/test/reporter";
import dayjs, { type Dayjs } from "dayjs";
import * as fs from "fs";
import * as path from "path";
import type {
  AiAnalysisFailureRecord,
  AiAnalysisFailureReport,
  AiAnalysisSerializedError,
  AiAnalysisStepRecord,
} from "./models";

const ENABLED = process.env.ENABLE_AI_ANALYSIS === "true";

/** Inline Playwright error-context.md when small enough (no separate env flag). */
const ERROR_CONTEXT_MAX_FILE_BYTES = 400_000;
/** Final YAML-ish excerpt length after stripping fences/footer (keeps JSON/agents lean). */
const ERROR_CONTEXT_OUTPUT_MAX_CHARS = 4500;
const MAX_FAILED_STEP_TRACE_ENTRIES = 24;

function stripAnsi(text: string): string {
  /* eslint-disable no-control-regex -- ANSI ESC/BEL in Playwright terminal strings */
  const withoutSgr = text.replace(/\x1b\[[\d;]*m/g, "");
  const withoutOsc = withoutSgr.replace(/\x1b\]8;;[^\x07]*\x07/g, "");
  /* eslint-enable no-control-regex */
  return withoutOsc;
}

function truncate(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const omitted = text.length - maxChars;
  return `${text.slice(0, maxChars)}\n… [truncated, ${omitted} character(s) omitted]`;
}

function chunksToString(chunks: (string | Buffer)[]): string {
  return chunks.map(c => (typeof c === "string" ? c : c.toString("utf8"))).join("");
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function serializeErrors(errors: TestError[], maxStackChars: number): AiAnalysisSerializedError[] {
  return errors.map(e => ({
    message: e.message ? truncate(stripAnsi(e.message), 8000) : undefined,
    stack: e.stack ? truncate(stripAnsi(e.stack), maxStackChars) : undefined,
    snippet: e.snippet ? truncate(stripAnsi(e.snippet), 4000) : undefined,
    location: e.location,
  }));
}

/** Drop Playwright markdown fences so snippet is plain text safe for JSON + markdown embeds. */
function extractYamlBodyFromErrorContext(markdown: string): string {
  const normalized = stripAnsi(markdown).replace(/\r\n/g, "\n").trim();
  const fenced = normalized.match(/```(?:yaml|yml)?\s*\n([\s\S]*?)```/i);
  const inner = fenced?.[1]?.trim();
  if (inner) return inner;
  return normalized.replace(/^#\s*Page snapshot\s*\n*/i, "").trim();
}

/** Trim giant shared chrome/footer blocks from accessibility snapshots (best-effort). */
function trimAccessibilitySnapshotFooter(yaml: string): string {
  const cut = yaml.search(/\n-\s+contentinfo\s+\[/);
  if (cut > 400) return yaml.slice(0, cut).trim();
  return yaml;
}

function slimErrorContextMarkdown(raw: string): string {
  const body = trimAccessibilitySnapshotFooter(extractYamlBodyFromErrorContext(raw));
  const clipped = truncate(body, ERROR_CONTEXT_OUTPUT_MAX_CHARS);
  return clipped.trim() || "";
}

function readErrorContextSnippet(
  attachments: TestResult["attachments"],
): string | undefined {
  const ctx = attachments.find(a => a.name === "error-context" && a.path);
  if (!ctx?.path || !fs.existsSync(ctx.path)) return undefined;
  try {
    const { size } = fs.statSync(ctx.path);
    if (size > ERROR_CONTEXT_MAX_FILE_BYTES) return undefined;
    const raw = fs.readFileSync(ctx.path, "utf8");
    const slim = slimErrorContextMarkdown(raw);
    return slim.length > 0 ? slim : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Only steps where Playwright recorded step-level errors (failing expect, timed-out API call, etc.).
 * Omits Before/After hooks, fixtures, and passing pw:api noise.
 */
function collectFailedStepTrace(
  steps: TestStep[],
  maxStackChars: number,
  maxEntries: number,
): AiAnalysisStepRecord[] {
  const withErrors: AiAnalysisStepRecord[] = [];

  function walk(list: TestStep[]): void {
    for (const s of list) {
      if (s.error) {
        withErrors.push({
          title: stripAnsi(s.title),
          category: s.category,
          durationMs: s.duration,
          error: serializeErrors([s.error], maxStackChars)[0],
        });
      }
      walk(s.steps);
    }
  }

  walk(steps);
  if (withErrors.length <= maxEntries) return withErrors;
  return withErrors.slice(-maxEntries);
}

class AiAnalysisJsonReporter implements Reporter {
  private startTime?: Dayjs;
  private endTime?: Dayjs;
  private failuresByTestId = new Map<string, AiAnalysisFailureRecord>();
  private runnerErrors: AiAnalysisSerializedError[] = [];

  printsToStdio(): boolean {
    return false;
  }

  onBegin() {
    if (!ENABLED) return;
    this.startTime = dayjs();
  }

  onError(error: TestError): void {
    if (!ENABLED) return;
    const maxStack = parsePositiveInt(process.env.AI_ANALYSIS_MAX_STACK_CHARS, 12000);
    this.runnerErrors.push(...serializeErrors([error], maxStack));
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (!ENABLED) return;
    // Keep only the final unresolved failures per test id.
    // If a retry later passes/skips, remove earlier failure attempts.
    if (result.status !== "failed" && result.status !== "timedOut" && result.status !== "interrupted") {
      this.failuresByTestId.delete(test.id);
      return;
    }

    const maxStack = parsePositiveInt(process.env.AI_ANALYSIS_MAX_STACK_CHARS, 12000);
    const maxStdout = parsePositiveInt(process.env.AI_ANALYSIS_MAX_STDOUT_CHARS, 4000);
    const maxStderr = parsePositiveInt(process.env.AI_ANALYSIS_MAX_STDERR_CHARS, 8000);

    const specPath = test.location.file;
    const specRelative = path.relative(process.cwd(), specPath);
    const stdoutRaw = chunksToString(result.stdout);
    const stderrRaw = chunksToString(result.stderr);

    const rawErrors: TestError[] = [...result.errors];
    if (rawErrors.length === 0 && result.error) rawErrors.push(result.error);

    const errorContextSnippet = readErrorContextSnippet(result.attachments);
    const stepTrace = collectFailedStepTrace(result.steps, maxStack, MAX_FAILED_STEP_TRACE_ENTRIES);

    const record: AiAnalysisFailureRecord = {
      specRelative,
      title: test.title,
      testId: test.id,
      outcome: test.outcome(),
      status: result.status,
      errors: serializeErrors(rawErrors, maxStack),
      stdoutSnippet: stdoutRaw ? truncate(stripAnsi(stdoutRaw), maxStdout) : undefined,
      stderrSnippet: stderrRaw ? truncate(stripAnsi(stderrRaw), maxStderr) : undefined,
      errorContextSnippet,
      stepTrace,
      annotations: result.annotations.map(a => ({
        type: a.type,
        description: a.description,
      })),
    };

    this.failuresByTestId.set(test.id, record);
  }

  async onEnd(_result: FullResult): Promise<void> {
    if (!ENABLED) return;

    this.endTime = dayjs();
    const failures = Array.from(this.failuresByTestId.values());
    const failed = failures.filter(f => f.status === "failed").length;
    const timedOut = failures.filter(f => f.status === "timedOut").length;
    const interrupted = failures.filter(f => f.status === "interrupted").length;

    const report: AiAnalysisFailureReport = {
      schemaVersion: 4,
      generatedAt: this.endTime.toISOString(),
      startedTestsAt: this.startTime?.toISOString(),
      endedTestsAt: this.endTime.toISOString(),
      runUrl: process.env.CI_JOB_URL
        ?? (process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
          ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/`
          + `${process.env.GITHUB_RUN_ID}`
          : undefined),
      failures,
      runnerErrors: this.runnerErrors,
      summary: {
        failureRecords: failures.length,
        failed,
        timedOut,
        interrupted,
      },
    };

    const reportDir = path.join(process.cwd(), "playwright-report");
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

    const stamp = dayjs().format("YYYY-MM-DD-HHmmss");
    const jsonPath = path.join(reportDir, `ai-failure-analysis-${stamp}.json`);

    try {
      fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
      console.log(`AI Analysis Reporter: failure payload saved to ${jsonPath}`);
    } catch (error) {
      console.error("AI Analysis Reporter: failed to write JSON:", error);
    }
  }
}

export default AiAnalysisJsonReporter;
