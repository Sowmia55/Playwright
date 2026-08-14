// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/support/fixtures/<kebab>/index.ts

import { test as base } from '@playwright/test';
import { <camel>Fixtures, <Pascal>Fixtures } from './<kebab>.fixtures';

export const test = base.extend<<Pascal>Fixtures>(<camel>Fixtures);

export { <Pascal>Fixtures, <camel>Fixtures } from './<kebab>.fixtures';
