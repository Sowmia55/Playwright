export interface PlaywrightTestResult {
  file: string;
  title: string;
  status: string;
  duration: number;
  project: string;
}

export interface PlaywrightResultsSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
}

export interface PlaywrightResults {
  results: PlaywrightTestResult[];
  summary: PlaywrightResultsSummary;
}

export interface TestRun {
  spec: {
    name: string;
    relative: string;
  };
  stats: {
    duration: number;
    startedAt: string;
    endedAt: string;
    tests: number;
    passes: number;
    failures: number;
    skipped: number;
    suites: number;
  };
  tests: {
    title: string[];
    state: "passed" | "failed" | "skipped";
    duration: number;
  }[];
}

export interface JsonReporterResults {
  browserName: string;
  browserVersion: string;
  cypressVersion: string;
  startedTestsAt: string;
  endedTestsAt: string;
  totalDuration: number;
  totalTests: number;
  totalPassed: number;
  totalFailed: number;
  totalSkipped: number;
  totalSuites: number;
  runs: TestRun[];
}

/** Serialized Playwright {@link TestError} for AI / downstream APIs (subset + truncation applied) */
export interface AiAnalysisSerializedError {
  message?: string;
  stack?: string;
  snippet?: string;
  location?: { file?: string; line?: number; column?: number };
}

/** Flattened Playwright steps that failed (subset of trace). */
export interface AiAnalysisStepRecord {
  title: string;
  category: string;
  durationMs: number;
  error?: AiAnalysisSerializedError;
}

/** One final failed test (retries are collapsed; retry-pass removes earlier failure attempts). */
export interface AiAnalysisFailureRecord {
  specRelative: string;
  title: string;
  testId: string;
  outcome: "skipped" | "expected" | "unexpected" | "flaky";
  status: "failed" | "timedOut" | "interrupted";
  errors: AiAnalysisSerializedError[];
  stdoutSnippet?: string;
  stderrSnippet?: string;
  /** Slim YAML excerpt from Playwright error-context (page snapshot); fences/footer trimmed */
  errorContextSnippet?: string;
  /** Steps where Playwright attached an error only (no hooks/fixtures/passing API noise) */
  stepTrace: AiAnalysisStepRecord[];
  annotations: { type: string; description?: string }[];
}

/** Written to playwright-report/ai-failure-analysis-*.json when ENABLE_AI_ANALYSIS=true. */
export interface AiAnalysisFailureReport {
  schemaVersion: 4;
  generatedAt: string;
  startedTestsAt?: string;
  endedTestsAt?: string;
  /** CI deep link when CI_JOB_URL (GitLab), GITHUB_RUN_ID (GitHub Actions), or similar is set */
  runUrl?: string;
  failures: AiAnalysisFailureRecord[];
  runnerErrors: AiAnalysisSerializedError[];
  summary: {
    failureRecords: number;
    failed: number;
    timedOut: number;
    interrupted: number;
  };
}

/** One failed test from a WDIO / Appium run (simpler than Playwright - no step trace). */
export interface MobileAiFailureRecord {
  specRelative: string;
  title: string;
  status: "failed";
  errors: AiAnalysisSerializedError[];
}

/**
 * Written to .wdio/ai-failure-analysis.json when ENABLE_AI_ANALYSIS=true.
 * Parsed from the WDIO merged JSON reporter output.
 * Uses the same schema version and error shape as AiAnalysisFailureReport so the
 * same QE AI endpoint can analyze both Playwright and WDIO failures.
 */
export interface MobileAiFailureReport {
  schemaVersion: 4;
  suite: "wdio-mobile";
  generatedAt: string;
  platform: string;
  device: string;
  app: string;
  failures: MobileAiFailureRecord[];
  summary: {
    failureRecords: number;
    failed: number;
  };
}
