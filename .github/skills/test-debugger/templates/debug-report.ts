/**
 * debug-report.ts
 * Canonical data model for the test-debugger skill output.
 * All classifications and reports must conform to these types.
 */

export type FailureCategory =
  | 'app-issue' // Business-layer 5xx / UI element missing or changed
  | 'env-issue' // Infrastructure / connectivity / Auth0 unreachable / no trace
  | 'data-issue' // Stale ssoId / 404 member endpoint / drifted test data
  | 'flaky-test' // Timing / race condition / passes on retry
  | 'script-issue'; // Wrong assertion / missing await / compile error in spec

// -----------------------------------------------------------------------------
// Trace Signals
// -----------------------------------------------------------------------------

/** Key signals extracted from a single trace file via parse-trace.js. */
export interface TraceSignals {
  /** HTTP request/response lines from the trace log. */
  httpActivity: string[];
  /** Error events or log lines mentioning errors. */
  errors: string[];
  /** True when x-amzn-requestid (or similar) was seen in response headers. */
  reachedApiGateway: boolean;
  /** HTTP status codes seen in the trace. */
  statusCodes: number[];
  /** Raw response body for the first 4xx/5xx error. */
  errorResponseBody?: string;
}

// -----------------------------------------------------------------------------
// Per-test Classification
// -----------------------------------------------------------------------------

/** Result for one failing test. */
export interface TestClassification {
  /** Human-readable test title. */
  title: string;
  /** Workspace-relative spec file path. */
  spec: string;
  category: FailureCategory;
  /** Primary evidence that drove the classification decision (≤ 60 chars). */
  keySignal: string;
  traceSignals?: TraceSignals;
  /** True when trace.zip was absent — the test never started. */
  noTrace?: boolean;
}

// -----------------------------------------------------------------------------
// Aggregate Summary
// -----------------------------------------------------------------------------

/** Count of failures per category. */
export type CategoryCounts = Record<FailureCategory, number>;

export interface DominantCause {
  category: FailureCategory;
  count: number;
  /** Test titles belonging to this category. */
  tests: string[];
}

// -----------------------------------------------------------------------------
// Proposed Fix
// -----------------------------------------------------------------------------

export interface ProposedFix {
  category: FailureCategory;
  /** One or two sentences: exactly what went wrong. */
  problem: string;
  /** Workspace-relative file to change, or undefined for env/infra issues. */
  file?: string;
  /** Plain-English description of the change: "before -> after". */
  change: string;
  /** True when no code edit is needed (e.g. "re-run after env recovers"). */
  noCodeChange: boolean;
}

// -----------------------------------------------------------------------------
// Top-Level Debug Report
// -----------------------------------------------------------------------------

export interface DebugReport {
  totalFailures: number;
  classifications: TestClassification[];
  categoryCounts: CategoryCounts;
  dominantCause: DominantCause;
  /** One proposed fix per unique root cause (keyed by category). */
  proposedFixes: ProposedFix[];
}
