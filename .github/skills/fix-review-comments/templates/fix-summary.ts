/**
 * fix-summary.ts
 * Canonical data model for the fix-review-comments skill output.
 * ALL resolved, skipped, and deferred findings must conform to these types
 * so the resolution summary has a consistent, traceable shape.
 */

// -----------------------------------------------------------------------------
// Re-use severity and category types from the code-reviewer model.
// If the code-reviewer skill template is available, import from there instead.
// -----------------------------------------------------------------------------

export type Severity =
  | 'must-fix' // 🔴 Correctness or security issue
  | 'should-fix' // 🟡 Quality / maintainability
  | 'consider'; // 🟢 Improvement / style

// -----------------------------------------------------------------------------
// Input — Parsed Finding
// -----------------------------------------------------------------------------

/** A single finding parsed from the review output, before any fix is applied. */
export interface ParsedFinding {
  index: number;
  severity: Severity;
  /** Workspace-relative file path. */
  file: string;
  /** 1-based line number, or undefined when the finding applies to the whole file. */
  line?: number;
  /** One-line description of the issue from the review output. */
  description: string;
}

// -----------------------------------------------------------------------------
// Output — Resolved Finding
// -----------------------------------------------------------------------------

/** A finding that was successfully fixed. */
export interface ResolvedFinding {
  index: number;
  severity: Severity;
  file: string;
  line?: number;
  /** One-line description of what was changed, e.g. "Removed unused import `Foo`". */
  fixApplied: string;
}

// -----------------------------------------------------------------------------
// Output — Skipped / Deferred Finding
// -----------------------------------------------------------------------------

/** A finding that was intentionally not fixed in this session. */
export interface SkippedFinding {
  index: number;
  severity: Severity;
  file: string;
  /**
   * Why the finding was not fixed.
   * e.g. "Requires design discussion — noted with TODO"
   */
  reason: string;
}

// -----------------------------------------------------------------------------
// Output — Remaining Issue
// -----------------------------------------------------------------------------

/** An issue that could not be resolved automatically. */
export interface RemainingIssue {
  file: string;
  description: string;
  /** Concrete next step the engineer should take. */
  suggestedNextStep: string;
}

// -----------------------------------------------------------------------------
// Post-fix Static Analysis
// -----------------------------------------------------------------------------

export interface PostFixStaticAnalysis {
  typescriptErrors: number;
  eslintErrors: number;
  eslintWarnings: number;
  /** Raw lines from tsc / eslint for citation if new issues appeared. */
  details: string[];
}

// -----------------------------------------------------------------------------
// Top-Level Fix Summary
// -----------------------------------------------------------------------------

export interface FixSummary {
  staticAnalysis: PostFixStaticAnalysis;
  resolved: ResolvedFinding[];
  skipped: SkippedFinding[];
  remaining: RemainingIssue[];
}
