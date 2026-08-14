# Principles

These rules govern the entire test-debugger workflow from Step 1 through Step 7.

---

## Core Rules

| Principle | Detail |
|-----------|--------|
| **Node only** | Never use `python3` on this machine — Xcode licence blocks it. Always use `node`. |
| **Script files over inline commands** | Multiline `node -e "..."` breaks in interactive terminals. Always use the scripts in `scripts/` — never write ad-hoc heredocs or inline JS in the terminal. |
| **Evidence first** | Never classify a failure without reading the trace. The JSON report's error fields are empty in this repo's custom reporter — the trace is the only source of truth. |
| **One fix, confirmed** | Always show the proposed change and wait for explicit 'yes' before editing any file. Never batch speculative changes. |
| **No secrets in output** | When reading `.env` files, always pipe through `sed 's/=.*/=<redacted>/'` before printing to the terminal. |

---

## JSON Report Quirks

These field behaviours are specific to this repo's custom reporter — do not assume standard Playwright report structure:

- **`t.title` is an array** — the human-readable test name is `t.title[t.title.length - 1]`.
- **State field is `state`**, not `status`.
- **Error messages are absent** from the JSON report — all failure detail is in the trace files.

---

## Cleanup Policy

Never run `cleanup.sh` without asking the user first. The trace files may still be useful for further investigation after the session ends.

---

## Scope

- If the user scoped the debug session to a specific domain or test name, restrict all steps to matching tests only. Do not surface issues in other tests even if they are visible in the report.
- If more than 10 failures are found, always list them and ask the user to confirm the scope before proceeding.
