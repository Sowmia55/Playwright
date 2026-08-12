---
name: module-permission-coverage-matrix
description: >
  Tabular module-wise permission, functionality, and code-surface coverage. Cross-checks
  product code against Cypress and Playwright (UI + API) and detects missing functionality
  or untested surfaces. Invoke with "permission matrix for <module>", "module coverage
  for dashboard", or "scan functionality gaps for <domain>".
---

Read the full skill instructions from `.github/skills/module-permission-coverage-matrix/SKILL.md` and follow them exactly.

When the user types `/module-permission-coverage-matrix help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.

Quick commands (Cigna repos):

```bash
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh list
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh <module>
bash .github/skills/module-permission-coverage-matrix/scripts/scan-functionality-gaps.sh <module>
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh all
bash .github/skills/module-permission-coverage-matrix/scripts/scan-functionality-gaps.sh all
```

References:
- Test-case tables: `.github/skills/module-permission-coverage-matrix/references/module-test-matrix.md`
- Code-to-automation mapping: `.github/skills/module-permission-coverage-matrix/references/code-automation-mapping.md`
