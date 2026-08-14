---
name: image-text-extract
description: >
  Extract visible text from uploaded images (screenshots of code, files, or documents) and save
  it into repository files with no analysis or commentary. Use when the user asks to copy contents
  from an image, extract text from a screenshot, transcribe code from a photo, or save image
  content into the repo.
---

# Image Text Extract

Extract text from user-provided images and write it to files. **Do not analyze, review, refactor, or explain** unless the user explicitly asks.

## When to use

- User uploads screenshot(s) and asks to copy, extract, transcribe, or save contents
- User says "no analysis required" or similar
- User points at code/files visible in an image and wants them recreated in the repo

## Hard rules

1. **Extract only what is visible** in the image(s). Do not infer missing lines, imports, helpers, or trailing content.
2. **No analysis** — no summaries, suggestions, lint fixes, dependency checks, or "next steps" unless requested.
3. **Preserve text exactly** — quotes, casing, spacing, indentation, line breaks, comments, and punctuation as shown.
4. **Use visible file paths** from breadcrumbs, tabs, sidebar, or user instructions. If the path is unclear, ask once; otherwise prefer the path shown in the image.
5. **One image file → one repo file** when filenames are visible. Create missing directories/files as needed.
6. **Do not rename** files unless the user asks or the image clearly shows a different name than what exists.
7. **Do not delete** existing files unless the user asks or the image clearly replaces a wrong placeholder.
8. **Do not commit** unless the user asks.

## Workflow

```
Task Progress:
- [ ] Step 1: Read every provided image
- [ ] Step 2: Identify file path(s) and language
- [ ] Step 3: Transcribe visible text verbatim
- [ ] Step 4: Write or update target file(s)
- [ ] Step 5: Confirm saved paths only (brief)
```

### Step 1: Read every provided image

Read all attached images before writing anything. Multi-image uploads often map to multiple files.

### Step 2: Identify file path(s)

Resolve targets in this order:

1. Path explicitly named by the user
2. Breadcrumb / tab / explorer path in the image
3. Ask the user if still ambiguous

Use repo-relative paths (forward slashes), e.g. `shared/domain/tags.ts`.

### Step 3: Transcribe verbatim

- Include partial files exactly as shown — even if truncated mid-file or mid-block.
- If a symbol is referenced but its definition is not visible (e.g. a helper call with no body in frame), **do not invent it**.
- Keep enum/const/object formatting as displayed.
- For cut-off lines, transcribe only the visible portion.

### Step 4: Write files

- **New file:** create at the resolved path with transcribed content.
- **Existing file:** replace entire contents when the user wants a copy from the image; otherwise follow user scope ("add to", "update line X", etc.).
- Match visible indentation (2 vs 4 spaces) from the screenshot.
- Do not run formatters, linters, or typecheckers unless the user asks.

### Step 5: Respond briefly

Reply with only:

- List of files written/updated
- One-line note if content was partial because the image was cropped

No code review. No recommendations.

## Multi-image handling

| Situation | Action |
|-----------|--------|
| Each image shows a different file tab/path | Save each to its own file |
| Same file across multiple crops | Merge in visual order; dedupe overlapping lines |
| Image shows folder tree only | Create only files whose contents are visible elsewhere |

## Examples

**Example 1 — copy code screenshots**

User: "copy contents in the image and add in our repo.. no analysis required.just extract text and save"

Agent:

1. Read all images
2. Save `shared/domain/index.ts`, `shared/domain/tags.ts`, `shared/domain/generic.constants.ts`, `shared/domain/qe-api-environment.ts`
3. Reply: "Saved extracted content to: …"

**Example 2 — single file**

User: "extract this screenshot into shared/domain/tags.ts"

Agent: transcribe visible lines → write file → list saved path

**Example 3 — partial screenshot**

User: "save what's in this photo"

Agent: save only visible lines; note that the file may be incomplete because the image was cropped

## Help

Use this skill to transcribe screenshot text into repo files with no extra commentary.

Typical requests:

- "copy contents from these images into the repo"
- "extract text from this screenshot and save to `<path>`"
- "transcribe the code in this photo — no analysis"
- "add what's in the image to our project"

Invoke with `/image-text-extract help` to show this section.
