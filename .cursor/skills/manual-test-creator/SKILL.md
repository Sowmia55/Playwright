---
name: manual-test-creator
description: >
  Use this skill to work with manual test workflows in the my-cigna-automation monorepo.
  Supports create, convert, edit, reverse-generate, and run operations for manual Markdown
  test files (.md) across Web, API, and Mobile domains.
  This wrapper provides entry context only; all workflow steps, runtime behavior,
  guardrails, and execution rules are defined in the source skill file at
  .github/skills/manual-test-creator/SKILL.md and must be followed exactly.
---

Read and follow the source skill exactly: `.github/skills/manual-test-creator/SKILL.md`.

Typical requests:

- Create: "create a manual test for <feature>"
- Convert: "convert <file> to .md"
- Edit: "add a step to TC_### in <file>"
- Reverse: "generate spec stub from <file>.md"
- Run: "run <manual.md> using cli|mcp on SIT|REG"

Do not duplicate, reinterpret, or override rules in this wrapper.

On every new run request in the same chat, re-read the source skill before acting.

If the user types `/manual-test-creator help`, return the Help section from the source skill verbatim (intro + bullets only).
