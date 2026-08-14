---
name: coverage-gap-analyzer
description: >
  Use this skill to analyze test coverage gaps against pasted requirements from Jira or
  Confluence. Follows a 7-step workflow with five-check classification (spec test, support
  method, assertion quality, smoke tag, fixture data) per requirement. Scans api/tests/,
  ui/tests/, api/support/domain/, fixtures/, and shared/. Produces a per-requirement table,
  aggregate summary, structured gap detail blocks, and prioritized backlog. Invoke with
  phrases like "analyze coverage for this story", "check if these endpoints are covered",
  "coverage gap report for <domain>".
---

Read the full skill instructions from `.github/skills/coverage-gap-analyzer/SKILL.md` and follow them exactly.

When the user types `/coverage-gap-analyzer help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.
