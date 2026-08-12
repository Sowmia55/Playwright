---
name: fix-review-comments
description: >
  Use this skill to fix issues flagged by a code review. Accepts review comments
  from a PR, a paste of review output, or the summary produced by the code-reviewer
  skill. Parses each finding, applies the correct fix to the relevant file, then
  verifies the fixes with lint and type checks before producing a resolution summary.
  Invoke with phrases like "fix the review comments", "fix only the red findings",
  "fix these review comments: <paste>".
---

Read the full skill instructions from `.github/skills/fix-review-comments/SKILL.md` and follow them exactly.

When the user types `/fix-review-comments help`, read the **Help** section from that file and respond with exactly that content (intro + bullets only). Do not run the full skill workflow.
