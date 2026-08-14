# Report Format

Use these templates verbatim when producing the Step 5–7 output.

---

## Per-requirement Table (Step 5)

```
COVERAGE GAP REPORT

| # | Domain | Operation | Spec Test | Support Method | Assertions | Smoke Tag | Fixture | Status |
|---|--------|-----------|:---------:|:--------------:|------------|:---------:|:-------:|--------|
| R1 | rx | GET contact data | pass | pass | status-only | pass | pass | Partial — weak assertions |
| R2 | rx | GET network preferences | pass | pass | full | pass | pass | Fully Covered |
| R3 | coverages | GET dental summary | pass | pass | full | pass | pass | Fully Covered |
| R4 | rx | POST update preferences | fail | fail | - | fail | fail | Not Covered |
| R5 | iam | GET account settings | pass | pass | full | fail | pass | Smoke Gap |
```

---

## Aggregate Summary (Step 5)

```
SUMMARY

| Status | Count | Requirements |
|--------|-------|--------------|
| Fully Covered | 2 | R2, R3 |
| Partially Covered | 1 | R1 (weak assertions only) |
| Not Covered | 1 | R4 |
| Smoke Gap | 1 | R5 (test exists, not smoke-tagged) |
| Support Only | 0 | - |

Coverage score: 2/5 fully covered (40%)
```

---

## Gap Detail Blocks (Step 6) {#gap-details}

Emit one block per non-Fully-Covered requirement. Cite file path and line number for every finding.

```
GAP DETAILS
__________________________________________________________________

R1 · rx · GET contact data · Partially Covered

  Issue: Support method `getRxContactData()` in
         api/support/domain/rx/common/rx-api.ts:42 only checks
         `expect(response.status()).toBe(200)`.
         No `validateMetadata` or field assertions.

  Recommended fix:
    File: api/support/domain/rx/common/rx-api.ts
    Add:  validateMetadata(response.metadata)
          expect(response.data.contactInfo).toBeDefined()

__________________________________________________________________

R4 · rx · POST update preferences · Not Covered

  Issue: No support method, no spec test, and no fixture data found.

  Recommended actions (in order):
    1. Add support method in api/support/domain/rx/common/rx-api.ts
    2. Add fixture scenario const in api/fixtures/ci-smoke/data-registry.ts
    3. Add test in api/tests/ci-smoke/rx.spec.ts with tag Tags.RX
    4. Ensure factory fixture in api/support/fixtures/rx/rx.fixtures.ts covers the new method

__________________________________________________________________

R5 · iam · GET account settings · Smoke Gap

  Issue: Test exists in api/tests/... but the describe block lacks a Tags.IAM tag.
         It will not run in the CI smoke suite.

  Recommended fix:
    File: <spec-file>
    Change: test.describe("...", () => {
    To:     test.describe("...", { tag: Tags.IAM }, () => {
```

---

## Prioritized Backlog (Step 7)

```
RECOMMENDED BACKLOG (highest priority first)
1. [Not Covered]       R4 — POST update preferences (no code at all — build from scratch)
2. [Smoke Gap]         R5 — GET account settings (one-line tag fix; CI will catch it)
3. [Partial: asserts]  R1 — GET contact data (add validateMetadata + field checks)
```

---

## Formatting Rules

| Rule | Detail |
|------|--------|
| File citations | Always workspace-relative with line numbers (e.g. `api/support/domain/rx/common/rx-api.ts:42`) |
| Zero counts | Show `-` in the Requirements column, not blank |
| Partial annotation | Always annotate *which* check failed in the Status column |
| Evidence required | Every pass or fail cell must be backed by a grep match (or explicit "not found") |
