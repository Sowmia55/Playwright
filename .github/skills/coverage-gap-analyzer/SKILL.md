---
name: coverage-gap-analyzer
description: Analyze gaps between requirements and automated Playwright coverage.
---

# Coverage Gap Analyzer

## Help

Analyze test coverage gaps against pasted requirements. Tell me in plain English, for example:

- "analyze coverage for this story"
- "check if these endpoints are covered"
- "coverage gap report for claims"
- "what scenarios are missing from specs/claims.md"

## Workflow

1. **Collect sources** — `specs/*.md`, manual test cases, requirements docs (Jira/Confluence), existing `tests/` or `ui/tests/` / `api/tests/` specs.
2. **Build inventory** — List all scenarios with unique IDs.
3. **Map coverage** — Mark each scenario: Covered / Partial / Missing / N/A.
4. **Prioritize gaps** — Rank by risk (critical path, regression history, compliance).
5. **Recommend** — Suggest which gaps to automate next and which need Planner input.

## Output Template

```markdown
# Coverage Gap Report — [Feature/Module]

## Summary
- Total scenarios: N
- Automated: N | Partial: N | Missing: N

## Gaps (priority order)
| ID | Scenario | Source | Status | Risk | Recommendation |
|----|----------|--------|--------|------|----------------|

## Next Actions
1. [Highest priority gap]
2. ...
```

## Analysis Rules

- "Partial" = test exists but misses assertions or edge cases
- Cross-reference `module-permission-coverage-matrix` for role-based gaps
- Do not count skipped/fixme tests as covered
- Verify discovered tests: `npm run test:ui:sit -- --list` or `npm run test:api:sit -- --list`
