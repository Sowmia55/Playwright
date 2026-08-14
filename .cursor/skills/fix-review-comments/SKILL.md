---
name: fix-review-comments
description: >
  Fix issues flagged by a code review: parse PR comments or code-reviewer output, apply targeted
  fixes per finding type, verify with typecheck/lint/Playwright dry-run, and produce a resolution
  summary. Invoke with "fix the review comments", "fix only the red findings", or paste review output.
---

Read the full skill instructions from `.github/skills/fix-review-comments/SKILL.md` and follow them exactly.

When the user types `/fix-review-comments help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.
