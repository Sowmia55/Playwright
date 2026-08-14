/**
 * setup-report.ts
 * Canonical data model for the project-setup skill output.
 * The agent uses these types to ensure all step results share a consistent
 * shape — step name, status, version/detail, and optional action item.
 */

// -----------------------------------------------------------------------------
// Step Status
// -----------------------------------------------------------------------------

/** Status of a single setup step. */
export type StepStatus =
  | 'pass'      // ✅ Step succeeded
  | 'fail'      // ❌ Step failed — action required
  | 'partial';  // ⚠️ Step partially succeeded (e.g. optional .env missing)

// -----------------------------------------------------------------------------
// Setup Steps
// -----------------------------------------------------------------------------

/** Identifiers for each step in the setup workflow. */
export type SetupStep =
  | 'node-version'
  | 'npm-version'
  | 'npm-install'
  | 'playwright-cli-global'
  | 'browser-install'
  | 'env-files'
  | 'type-check';

// -----------------------------------------------------------------------------
// Step Result
// -----------------------------------------------------------------------------

/** The outcome of a single setup step. */
export interface StepResult {
  /** Which step this result corresponds to. */
  step: SetupStep;
  /** Human-readable label shown in the summary table. */
  label: string;
  status: StepStatus;
  /**
   * The version string, file list, or short detail to display in the Notes column.
   * For failures, include the first relevant line of the error output.
   */
  detail: string;
  /**
   * Optional concrete action the developer should take to resolve a failure.
   * Should reference a command or a section of `troubleshooting-guide.md`.
   */
  actionItem?: string;
}

// -----------------------------------------------------------------------------
// Environment Info
// -----------------------------------------------------------------------------

/** Detected environment details shown at the top of the report. */
export interface EnvironmentInfo {
  /** e.g. "macOS 14.4", "Ubuntu 22.04", "Windows 11" */
  os: string;
  /** Raw output of `node --version`, e.g. "v20.11.0" */
  nodeVersion: string;
  /** Raw output of `npm --version`, e.g. "10.8.2" */
  npmVersion: string;
  /** Raw output of `playwright --version`, e.g. "Version 1.48.0" — undefined if not installed */
  playwrightCliVersion?: string;
}

// -----------------------------------------------------------------------------
// Setup Report
// -----------------------------------------------------------------------------

/** The full setup report produced at the end of Step 7. */
export interface SetupReport {
  env: EnvironmentInfo;
  steps: StepResult[];
  /** True when all steps have status "pass". */
  allPassed: boolean;
  /** Ordered list of action items for failed/partial steps (derived from StepResult.actionItem). */
  actionItems: string[];
}
