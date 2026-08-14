# Coverage Classification

## The Five Check Results

Each requirement is evaluated against five independent checks (A–E) from Step 3.

| Check | What it measures |
|-------|------------------|
| **A** | Spec test exists — A `test(...)` block in `api/tests/` or `ui/tests/` targets this requirement |
| **B** | Support domain method exists — A method in `api/support/domain/` (or `shared/domain/`) calls the relevant endpoint |
| **C** | Assertion quality — Quality of validation inside the spec or support method (see tiers below) |
| **D** | Smoke tag present — The spec's `test.describe` or `test(...)` carries an appropriate `Tags.*` tag |
| **E** | Fixture data exists — A `data-registry.ts` entry provides a test user (`ssoId`) for this scenario |

---

## Assertion Quality Tiers {#assertion-quality}

Used for Check C classification:

| Tier | Criteria |
|------|----------|
| **Full** | `validateMetadata(response.metadata)` **plus** at least one field/business-rule check (e.g. `.toBeDefined()`, `.toBeGreaterThan(0)`, `.toMatchObject(...)`) |
| **Status-only** | Only `expect(response.status()).toBe(200)` — minimal coverage |
| **None** | Raw return, no `expect` in method or spec step |

---

## Status Classification

Using the five check results, assign exactly one status per requirement:

| Status | Criteria |
|--------|----------|
| **Fully Covered** | A pass + B pass + C = Full + D pass + E pass |
| **Partially Covered** | Some checks pass but at least one is missing — annotate which |
| **Not Covered** | Check A fail AND Check B fail (no spec and no support method) |
| **Smoke Gap** | A pass + B pass + C = Full + E pass but D fail (test exists, not smoke-tagged) |
| **Support Only** | B pass (method exists) but A fail (no test yet) |

---

## Backlog Priority Order {#backlog-priority}

Rank gaps in this order when building the recommended backlog:

1. **Not Covered** — no code at all; highest risk, build from scratch
2. **Smoke Gap** — test exists; typically a one-line tag fix; unblocks CI
3. **Partial: no assertions** — method exists but no `expect` calls
4. **Partial: status-only** — add `validateMetadata` + field checks
5. **Support Only** — method written, no test spec yet
