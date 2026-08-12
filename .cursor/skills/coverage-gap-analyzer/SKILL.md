---
name: coverage-gap-analyzer
description: >
  Use this skill to analyze test coverage gaps against pasted requirements from Jira or
  Confluence. Extracts expected behaviors from AC/user stories/endpoint lists, scans
  api/tests/, ui/tests/, business-components/, and fixtures/ to classify each requirement
  as Covered, Partially Covered, or Not Covered. Produces a per-requirement table, gap
  summary, and prioritized backlog. Invoke with phrases like "analyze coverage for this
  story", "check if these endpoints are covered", "coverage gap report for <domain>".
---

Read the full skill instructions from `.github/skills/coverage-gap-analyzer/SKILL.md` and follow them exactly.

When the user types `/coverage-gap-analyzer help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.
