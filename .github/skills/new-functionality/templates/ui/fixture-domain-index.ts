// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <DomainPascal> <domainCamel> <SfPascal> <sfCamel> <sf-kebab>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/support/fixtures/<domain-kebab>/index.ts
//
// If this file already exists, MERGE the new fixture type and spread into it
// rather than recreating it — follow the pattern in ui/support/fixtures/coverages/index.ts.
// The base import is from shared/services/testmu-setup, NOT from @playwright/test.

import { test as base } from '../../../../../../shared/services/testmu-setup';
import { <SfPascal>Fixtures, <sfCamel>Fixtures } from './<sf-kebab>.fixtures';

export type <DomainPascal>AllFixtures = <SfPascal>Fixtures;

export const <domainCamel>AllFixtures = {
  ...<sfCamel>Fixtures,
};

export const test = base.extend<<DomainPascal>AllFixtures>(<domainCamel>AllFixtures);

export { <SfPascal>Fixtures, <sfCamel>Fixtures } from './<sf-kebab>.fixtures';
export { expect } from '@playwright/test';
