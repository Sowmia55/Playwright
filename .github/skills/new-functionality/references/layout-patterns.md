# Layout Patterns

## Choosing a Pattern

| Pattern | When to use | Real examples in repo |
| :--- | :--- | :--- |
| **A – flat sub-feature** | One logical page/feature per `<domain>/<sf>/` folder | `coverages/medical/`, `coverages/idcards/` |
| **B – multi-page domain** | Several distinct pages share one domain root | `directory/` (`selectors/` + `utils/` subdirs) |

Default to **Pattern A** unless the user explicitly describes multiple UI pages.

## Pattern A – Flat Sub-feature Layout

```
ui/support/domain/<domain-kebab>/<sf-kebab>/
  selectors.ts      ← <SfPascal>Selectors
  utils.ts          ← <SfPascal>Utils
  models.ts         ← <SfPascal>Response (UI-intercepted API shapes)
  index.ts          ← barrel: exports Utils, Selectors, models

ui/support/fixtures/<domain-kebab>/
  <sf-kebab>.fixtures.ts   ← <SfPascal>Fixtures type + <sfCamel>Fixtures const
  index.ts                 ← combined AllFixtures, testmu-setup base

ui/fixtures/<domain-kebab>/
  data-provider.ts         ← Role, SourceSystem enums, <SfPascal>DataSet
  <sf-kebab>/data-registry.ts   ← <sfCamel>Default (test user instances)

ui/tests/<domain-kebab>/
  <sf-kebab>.spec.ts       ← smoke tests
```

Use templates in `../templates/ui/` for each of these files.

## Pattern B – Multi-page Domain Layout

```
ui/support/domain/<domain-kebab>/
  selectors/
    <page1-kebab>.ts   ← export class <Page1Pascal>Selectors { constructor(private page: Page) {} }
    <page2-kebab>.ts
  utils/
    <page1-kebab>.ts   ← export class <Page1Pascal>Utils { constructor(private page: Page) {} }
    <page2-kebab>.ts
  interfaces.ts        ← shared interfaces used by multiple utils (optional)
```

Each `selectors/<page>.ts` follows the class shape of `templates/ui/selectors.ts`.
Each `utils/<page>.ts` imports its sibling selector:

```typescript
import { <PagePascal>Selectors } from '../selectors/<page-kebab>';
```

Fixtures for Pattern B follow Pattern A's structure — one fixture file per page under `ui/support/fixtures/<domain-kebab>/`, merged into a shared `index.ts`.

## Adding a Sub-feature to an Existing Domain

When the domain already exists, determine its current pattern first:

```bash
ls ui/support/domain/<domain-kebab>/
```

- **Pattern A** (contains `<sf>/` sub-folders): create a new `<new-sf>/` sub-folder with all Pattern A files.
- **Pattern B** (contains `selectors/` and `utils/` folders): add `selectors/<page>.ts` and `utils/<page>.ts` only.

In both cases:

1. Add a new fixture file `ui/support/fixtures/<domain-kebab>/<sf-kebab>.fixtures.ts`.
2. **Merge** the new fixture type and const spread into the existing `ui/support/fixtures/<domain-kebab>/index.ts`.
3. Add the `<SfPascal>DataSet` interface to the existing `ui/fixtures/<domain-kebab>/data-provider.ts`.
4. Create `ui/fixtures/<domain-kebab>/<sf-kebab>/data-registry.ts`.
5. Create `ui/tests/<domain-kebab>/<sf-kebab>.spec.ts`.
