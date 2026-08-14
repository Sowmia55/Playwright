# Principles — manual-test-creator

## Core Rules

1. **Never write a file without explicit user confirmation.** Always show the full generated content in chat first and wait for the user to say "yes" or "proceed" before calling `create_file`.
2. **Never delete a source file without explicit user confirmation.** In conversion mode, the user must have chosen the "replace in place" option. If they chose "save elsewhere / keep original", do not delete anything.
3. **Never skip vagueness check for new tests.** Run Step 2A on every step before generating. Exception: user replies "proceed as-is".
4. **Skip vagueness check for conversions.** Existing test files have already been reviewed and shipped.
5. **TC IDs are file-scoped, not global.** Each `.md` file has its own TC_001, TC_002, etc.
6. **One confirmation gate per operation.** Batch and bulk modes: show all generated files in a single preview block, get one "proceed", then write them all.
7. **Extract preconditions from steps.** Any leading "Login as..." or "Navigate to the app" step is a precondition, not a numbered test step.
8. **Suggest paths; do not decide paths.** Always ask the user to confirm the save path.
9. **Infer domain from description, but ask if ambiguous.** If more than one domain keyword matches, list candidates and ask.
10. **Never target-edit a file with a full rewrite.** Mode D edits must use targeted inserts/replacements — not a full rewrite.
11. **Suggest fixes for vague steps, don't just flag them.** Use context from surrounding steps to propose a corrected version.
12. **Never generate a new manual test without required validation data.** If a test depends on member/entity data (for example: SSO ID, claim ID, authorization ID, Rx number), block generation until those required values are provided. If no extra data is required, explicitly record 'None required'.

---

## Environment → Base URL Mapping

| Shorthand | Base URL |
| --------- | -------- |
| SIT | `https://a-sit.test-my.cigna.com` |
| REG | `https://a-reg.test-my.cigna.com` |

Both SIT and REG are always written into generated Web test files — no selection is made during creation.
API and Mobile files use the label `SIT | REG` (no URL needed).

Source: `ui/configs/.env.sit` and `ui/configs/.env.reg`

---

## File Naming Convention

| Scenario | Pattern | Example |
| :--- | :--- | :--- |
| Single new TC | `TC_###-<kebab-test-name>.md` | `TC_005-pha-survey-flow.md` |
| Batch / multiple TCs in one file | `<feature-kebab>-manual.md` | `wellness-incentives-manual.md` |
| Conversion from existing spec | Same stem as source, `.md` extension | `eob-manual.spec.ts` → `eob-manual.md` |

Derive the kebab name from the test description: lowercase, hyphens for spaces, drop special characters, ~5 words max.

Ask the user if the derived name is unclear. Never silently pick an ambiguous name.

---

## Valid Tags (from `shared/domain/tags.ts`)

Validate inferred tags against this list before writing any file.

| | | | |
| :--- | :--- | :--- | :--- |
| @smoke | @claims | @user-profile | @coverages |
| @idcard | @medical | @progyny | @directory |
| @iam | @rx | @pdl | @accounts |
| @autopay | @debit-card | @wellness | @secondary-page |
| @authguard | @eap | @taxform | @launch-darkly |
| @dental | @dashboard | @message-center | @authorization |
| @spotlight | @tracker | @federations | @customer-product-groups |

If the inferred tag is not in this list, show the closest match and ask the user to confirm.

**Tag validation command:**

```bash
grep -o 'Tags\.[A-Z_]*' shared/domain/tags.ts
```

---

## Known Domain Keywords → Path Mappings

| Keywords | Suggested Web path |
| :--- | :--- |
| wellness, health, pha, incentive, goal | `ui/tests/wellness/` |
| accounts, eob, debit, fsa, hsa, reimbursement | `ui/tests/accounts/` |
| claims | `ui/tests/claims/` |
| coverages, coverage, benefits, dental, vision, medical | `ui/tests/coverages/` |
| iam, login, auth, federation, sso, session, biometric | `ui/tests/iam/` |
| rx, pharmacy, prescription, drug, cost | `ui/tests/rx/` |
| directory, find care, findcare, provider, pcp | `ui/tests/directory/` |
| dashboard, home, landing | `ui/tests/dashboard/` |

For API tests: `api/tests/manual/<kebab-name>.md`
For Mobile tests: `mobile/tests/manual/<kebab-name>.md`
