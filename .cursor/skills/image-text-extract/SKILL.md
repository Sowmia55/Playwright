---
name: image-text-extract
description: >
  Extract visible text from uploaded images and save it into repository files with no analysis.
  Use when the user asks to copy, transcribe, or save screenshot contents into the repo.
  Source skill: .github/skills/image-text-extract/SKILL.md
---

Read and follow the source skill exactly: `.github/skills/image-text-extract/SKILL.md`.

Typical requests:

- "copy contents from these images into the repo"
- "extract text from this screenshot and save to `<path>`"
- "transcribe the code in this photo — no analysis"

Do not analyze, refactor, or add commentary unless the user explicitly asks.

If the user types `/image-text-extract help`, return the Help section from the source skill verbatim (intro + bullets only).
