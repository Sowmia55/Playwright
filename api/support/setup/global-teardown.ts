import { FullConfig } from "@playwright/test";
import { execSync } from "child_process";
import path from "path";
import {
  hasClearityTrackerAgentApiRunMarker,
  mergeClearityTrackerAgentApiPartials,
} from "../domain/directory/clearity/utils/clearity-tracker-agent-api-report";
import {
  hasVisitReasonN1SearchRunMarker,
  mergeVisitReasonN1SearchPartials,
} from "../domain/directory/clearity/utils/visit-reason-n1-search-report";

async function globalTeardown(_config: FullConfig) {
  const testResults = process.env.PLAYWRIGHT_TEST_RESULTS;
  if (testResults) {
    // Process test results if needed
  }

  if (hasVisitReasonN1SearchRunMarker()) {
    mergeVisitReasonN1SearchPartials();
  }

  if (hasClearityTrackerAgentApiRunMarker()) {
    mergeClearityTrackerAgentApiPartials();
    try {
      execSync("node scripts/analyze-clearity-tracker-agent-api-report.js", {
        cwd: path.resolve(__dirname, "../../../"),
        stdio: "inherit",
      });
    } catch {
      // Analysis script failure should not fail teardown
    }
  }

  // Auto-open HTML report is disabled to prevent duplicate reports
  // Use 'yarn playwright show-report' to open manually
}

export default globalTeardown;
