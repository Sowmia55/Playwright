---
name: cigna-nx-playwright-parity
description: >
  Deep parity comparison between migrated UI Playwright tests (`ui/tests/`) and their
  original Cypress source counterparts in a `cigna-nx` repository. Works for any domain
  (coverages, rx, dashboard, directory, etc.): traces imports, runs static analysis,
  and produces a structured report with an action list. Fix mode applies findings automatically.
  Invoke with "check parity for ui/tests/<domain>/...", "verify parity for <spec>",
  or "check parity and fix <spec>".
---

Read the full skill instructions from `.github/skills/cigna-nx-playwright-parity/SKILL.md` and follow them exactly.

When the user types `/cigna-nx-playwright-parity help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.
