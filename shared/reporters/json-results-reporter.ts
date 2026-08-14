/* eslint-disable no-console -- reporter diagnostics */
import type { Reporter, TestCase, TestResult, FullResult } from "@playwright/test/reporter";
import dayjs, { type Dayjs } from "dayjs";
import * as fs from "fs";
import * as path from "path";
import { stripVTControlCharacters } from "util";
import { generateTeamsAdaptiveCard } from "./teams-reporter";
import { sendTeamsNotification } from "./teams-bot";
import type { JsonReporterResults, TestRun } from "./models";

type FinalTestState = "passed" | "failed" | "skipped";

interface FinalTestResult {
  title: string[];
  state: FinalTestState;
  duration: number;
}

interface RegistrationUtilEntry {
  ssnValue: string;
  ssoId: string;
  email: string;
}

interface AggregatedSpecRun {
  spec: {
    name: string;
    relative: string;
  };
  // Includes all attempts (initial + retries), so runtime reflects actual wall-clock test work.
  durationMs: number;
  testsById: Map<string, FinalTestResult>;
}

function toFinalState(status: TestResult["status"]): FinalTestState {
  if (status === "passed") return "passed";
  if (status === "skipped") return "skipped";
  return "failed";
}

class JsonResultsReporter implements Reporter {
  private static readonly REGISTRATION_UTIL_LOG_PATTERN =
  /\[registration-util\]\s+registered(?:\s+ssnValue=([^\s]+))?\s+ssoId=([^\s]+)\s+email=([^\s]+)/gi;
  private static readonly REGISTRATION_UTIL_ATTACHMENT_NAME = "registration-util-entry";

  private startTime!: Dayjs;
  private endTime!: Dayjs;
  private testRuns = new Map<string, AggregatedSpecRun>();
  private registrationUtilRows: RegistrationUtilEntry[] = [];
  private registrationUtilRowsSeen = new Set<string>();

  onBegin() {
    this.startTime = dayjs();
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const specPath = test.location.file;
    const specName = path.basename(specPath);
    const specRelative = path.relative(process.cwd(), specPath);

    if (!this.testRuns.has(specPath)) {
      this.testRuns.set(specPath, {
        spec: { name: specName, relative: specRelative },
        durationMs: 0,
        testsById: new Map<string, FinalTestResult>(),
      });
    }

    const run = this.testRuns.get(specPath)!;
    run.durationMs += result.duration;
    run.testsById.set(test.id, {
      title: test.titlePath(),
      state: toFinalState(result.status),
      duration: result.duration,
    });

    this.captureRegistrationUtilRowsFromAttachments(result);
    this.captureRegistrationUtilRows(result);
  }

  onStdOut(chunk: string | Buffer) {
    const text = typeof chunk === "string" ? chunk : chunk.toString("utf8");
    this.captureRegistrationUtilRowsFromText(text);
  }

  async onEnd(_result: FullResult) {
    this.endTime = dayjs();
    const totalDuration = this.endTime.valueOf() - this.startTime.valueOf();

    const runs: TestRun[] = Array.from(this.testRuns.values()).map((run) => {
      const tests = Array.from(run.testsById.values());
      const passes = tests.filter((t) => t.state === "passed").length;
      const failures = tests.filter((t) => t.state === "failed").length;
      const skipped = tests.filter((t) => t.state === "skipped").length;

      return {
        spec: run.spec,
        stats: {
          duration: run.durationMs,
          startedAt: "",
          endedAt: "",
          tests: tests.length,
          passes,
          failures,
          skipped,
          suites: 0,
        },
        tests,
      };
    });

    const totals = runs.reduce(
      (acc, run) => {
        acc.tests += run.stats.tests;
        acc.passed += run.stats.passes;
        acc.failed += run.stats.failures;
        acc.skipped += run.stats.skipped;
        acc.suites += run.stats.suites;
        return acc;
      },
      { tests: 0, passed: 0, failed: 0, skipped: 0, suites: 0 },
    );

    const playwrightResults: JsonReporterResults = {
      browserName: this.getBrowserInfo().name,
      browserVersion: this.getBrowserInfo().version,
      cypressVersion: "N/A",
      startedTestsAt: this.startTime.toISOString(),
      endedTestsAt: this.endTime.toISOString(),
      totalDuration,
      totalTests: totals.tests,
      totalPassed: totals.passed,
      totalFailed: totals.failed,
      totalSkipped: totals.skipped,
      totalSuites: totals.suites,
      runs,
    };

    this.writeJsonReport(playwrightResults);
    this.generateTextSummary(playwrightResults);
    await this.sendTeamsNotificationIfEnabled(playwrightResults);
  }

  private getBrowserInfo() {
    return {
      name: process.env.BROWSER_NAME || "chromium",
      version: process.env.BROWSER_VERSION || "119.0.6045.105",
    };
  }

  private writeJsonReport(results: JsonReporterResults) {
    const reportDir = path.join(process.cwd(), "playwright-report");
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

    const timestamp = dayjs().format("YYYY-MM-DD");
    const jsonPath = path.join(reportDir, `test-results-${timestamp}.json`);

    try {
      fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
      console.log(`JSON Results Reporter: Results saved to ${jsonPath}`);
    } catch (error) {
      console.error("Failed to write JSON report:", error);
    }
  }

  private generateTextSummary(results: JsonReporterResults) {
    console.log("\n=== Test Results Summary ===");

    const specWidth = Math.max("Spec".length, ...results.runs.map(r => r.spec.name.length), 25);
    const durationWidth = Math.max("Duration".length, ...results.runs.map(r =>
      this.formatDuration(r.stats.duration).length));
    const testsWidth = Math.max("Tests".length, results.totalTests.toString().length);
    const passingWidth = Math.max("Passing".length, results.totalPassed.toString().length);
    const failingWidth = Math.max("Failing".length, results.totalFailed.toString().length);

    console.log(`| ${"Spec".padEnd(specWidth)} | ${"Duration".padEnd(durationWidth)} | ` +
      `${"Tests".padEnd(testsWidth)} | ${"Passing".padEnd(passingWidth)} | ${"Failing".padEnd(failingWidth)} |`);
    console.log(`|-${"-".repeat(specWidth)}-|-${"-".repeat(durationWidth)}-|` +
      `-${"-".repeat(testsWidth)}-|-${"-".repeat(passingWidth)}-|-${"-".repeat(failingWidth)}-|`);

    results.runs.forEach(run => {
      console.log(`| ${run.spec.name.padEnd(specWidth)} | ` +
        `${this.formatDuration(run.stats.duration).padEnd(durationWidth)} | ` +
        `${run.stats.tests.toString().padEnd(testsWidth)} | ${run.stats.passes.toString().padEnd(passingWidth)} | ` +
        `${run.stats.failures.toString().padEnd(failingWidth)} |`);
    });

    const totalSep = "=".repeat(specWidth + durationWidth + testsWidth + passingWidth + failingWidth + 16);
    console.log(`${totalSep}`);

    const statusText = results.totalFailed === 0 ? "All specs passed!" : `${results.totalFailed} spec(s) failed!`;
    console.log(`| ${statusText.padEnd(specWidth)} | ${this.formatDuration(results.totalDuration).padEnd(durationWidth)} | ${results.totalTests.toString().padEnd(testsWidth)} | ${results.totalPassed.toString().padEnd(passingWidth)} | ${results.totalFailed.toString().padEnd(failingWidth)} |`);
    console.log("");
  }

  private formatDuration(ms: number): string {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  private async sendTeamsNotificationIfEnabled(results: JsonReporterResults) {
    console.log(`Teams notification check: SEND_TEAMS_NOTIFICATION=${process.env.SEND_TEAMS_NOTIFICATION}`);
    if (process.env.SEND_TEAMS_NOTIFICATION !== "true") return;

    try {
      const teamsResults = {
        results: this.convertToReporterFormat(results),
        summary: {
          total: results.totalTests,
          passed: results.totalPassed,
          failed: results.totalFailed,
          skipped: results.totalSkipped,
          duration: results.totalDuration,
        },
      };

      let aiAnalysisFilePath: string | undefined;
      if (process.env.ENABLE_AI_ANALYSIS === "true") {
        const reportDir = path.join(process.cwd(), "playwright-report");
        try {
          const aiFiles = fs
            .readdirSync(reportDir)
            .filter((f) => f.startsWith("ai-failure-analysis-") && f.endsWith(".json"))
            .map((f) => ({ name: f, mtime: fs.statSync(path.join(reportDir, f)).mtimeMs }))
            .sort((a, b) => b.mtime - a.mtime)
            .map((f) => f.name);

          if (aiFiles.length > 0) {
            aiAnalysisFilePath = path.join(reportDir, aiFiles[0]);
            console.log(`AI analysis file found: ${aiAnalysisFilePath}`);
          } else {
            console.log("No AI failure analysis file found - skipping AI section");
          }
        } catch {
          console.log("Could not read playwright-report directory - skipping AI section");
        }
      }

      const card = await generateTeamsAdaptiveCard({
        results: teamsResults,
        title: process.env.TEAMS_MESSAGE_TITLE || "Playwright Test Results",
        environment: process.env.NODE_ENV,
        baseUrl: process.env.UI_BASE_URL || process.env.API_BASE_URL,
        aiAnalysisFilePath,
        registrationUtilRows: this.registrationUtilRows,
      });

      await sendTeamsNotification(card);
      console.log("Teams notification sent successfully");
    } catch (error) {
      console.error("Failed to send Teams notification:", error);
    }
  }

  private convertToReporterFormat(results: JsonReporterResults) {
    return results.runs.flatMap(run =>
      run.tests.map(test => ({
        file: run.spec.relative,
        title: test.title.join(" > "),
        status: test.state,
        duration: test.duration,
        project: results.browserName,
      })),
    );
  }

  private captureRegistrationUtilRows(result: TestResult) {
    const stdoutText = result.stdout
      .map((chunk) => (typeof chunk === "string" ? chunk : chunk.toString("utf8")))
      .join("");
    if (!stdoutText) return;

    this.captureRegistrationUtilRowsFromText(stdoutText);
  }

  private captureRegistrationUtilRowsFromAttachments(result: TestResult) {
    for (const attachment of result.attachments) {
      if (attachment.name === JsonResultsReporter.REGISTRATION_UTIL_ATTACHMENT_NAME) {
        let rawPayload = "";
        if (attachment.body) {
          rawPayload = attachment.body.toString("utf8");
        } else if (attachment.path && fs.existsSync(attachment.path)) {
          rawPayload = fs.readFileSync(attachment.path, "utf8");
        }

        if (rawPayload) {
          try {
            const parsed = JSON.parse(rawPayload) as Partial<RegistrationUtilEntry> |
            Partial<RegistrationUtilEntry>[];
            if (Array.isArray(parsed)) {
              for (const row of parsed) this.addRegistrationUtilRow(row);
            } else {
              this.addRegistrationUtilRow(parsed);
            }
          } catch {
            // Fallback: keep supporting legacy stdout-style text if attachment is not JSON.
            this.captureRegistrationUtilRowsFromText(rawPayload);
          }
        }
      }
    }
  }

  private addRegistrationUtilRow(entry: Partial<RegistrationUtilEntry>) {
    const ssnValue = (entry.ssnValue ?? "N/A").toString().trim();
    const ssoId = entry.ssoId?.toString().trim();
    const email = entry.email?.toString().trim();
    if (!ssoId || !email) return;

    const key = `${ssnValue}|${ssoId}|${email}`;
    if (!this.registrationUtilRowsSeen.has(key)) {
      this.registrationUtilRowsSeen.add(key);
      this.registrationUtilRows.push({ ssnValue, ssoId, email });
    }
  }

  private captureRegistrationUtilRowsFromText(text: string) {
    if (!text) return;

    const normalizedText = this.stripAnsiSequences(text);
    JsonResultsReporter.REGISTRATION_UTIL_LOG_PATTERN.lastIndex = 0;
    const matches = normalizedText.matchAll(JsonResultsReporter.REGISTRATION_UTIL_LOG_PATTERN);
    for (const match of matches) {
      this.addRegistrationUtilRow({
        ssnValue: match[1] ?? "N/A",
        ssoId: match[2],
        email: match[3],
      });
    }
  }

  private stripAnsiSequences(text: string): string {
    return stripVTControlCharacters(text);
  }
}

export default JsonResultsReporter;
