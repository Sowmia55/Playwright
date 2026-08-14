/**
 * review-report.ts
 * Canonical data model for the code-reviewer skill output.
 * The agent uses these types to ensure all findings share a consistent
 * shape — severity, file/line reference, category, and description.
 */

// -----------------------------------------------------------------------------
// Severity
// -----------------------------------------------------------------------------

/** Severity levels used to prioritise action items. */
export type Severity =
  | 'must-fix' // Correctness or security issue — block the push
  | 'should-fix' // Quality / maintainability — address before merging
  | 'consider'; // Improvement / style — optional but recommended

// -----------------------------------------------------------------------------
// Categories
// -----------------------------------------------------------------------------

/** Review criteria categories (mirrors references/review-criteria.md). */
export type FindingCategory =
  | 'unused-code'
  | 'anti-pattern'
  | 'fixture-architecture'
  | 'logic-issue'
  | 'code-quality'
  | 'documentation'
  | 'spelling'
  | 'naming-convention'
  | 'static-analysis';

// -----------------------------------------------------------------------------
// Finding
// -----------------------------------------------------------------------------

/** A single review finding referencing a specific file and optional line. */
export interface Finding {
  /** Workspace-relative file path, e.g. `api/support/domain/coverages/coverage.ts` */
  file: string;
  /** 1-based line number, or `undefined` when the finding applies to the whole file. */
  line?: number;
  severity: Severity;
  category: FindingCategory;
  /** One-line description of the issue or suggestion. */
  description: string;
  /**
   * Optional reference to the static-analysis tool that also caught this issue.
   * When set, the agent should note the overlap instead of listing it twice.
   */
  alsoReportedBy?: 'tsc' | 'eslint';
}

// -----------------------------------------------------------------------------
// Static Analysis Summary
// -----------------------------------------------------------------------------

export interface StaticAnalysisSummary {
  typescriptErrors: number;
  eslintErrors: number;
  eslintWarnings: number;
  /** Raw lines from tsc / eslint output for citation in the report. */
  details: string[];
}

// -----------------------------------------------------------------------------
// Review Report
// -----------------------------------------------------------------------------

/** Top-level report produced at the end of the review workflow. */
export interface ReviewReport {
  staticAnalysis: StaticAnalysisSummary;
  /** All findings, grouped by severity in the rendered report. */
  findings: Finding[];
  /**
   * Ordered action items for the push checklist.
   * Should list must-fix items first, then should-fix, then consider.
   */
  actionItems: string[];
}
