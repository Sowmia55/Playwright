// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <SfPascal> <sfCamel> <sf-kebab>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/support/fixtures/<domain-kebab>/<sf-kebab>.fixtures.ts

import { Page } from '@playwright/test';
import { <SfPascal>Utils } from '../../domain/<domain-kebab>/<sf-kebab>/utils';
import { <SfPascal>Selectors } from '../../domain/<domain-kebab>/<sf-kebab>/selectors';

export type <SfPascal>Fixtures = {
  <sfCamel>Utils: <SfPascal>Utils;
  <sfCamel>Selectors: <SfPascal>Selectors;
};

export const <sfCamel>Fixtures = {
  <sfCamel>Utils: async ({ page }: { page: Page }, use: (value: <SfPascal>Utils) => Promise<void>) => {
    await use(new <SfPascal>Utils(page));
  },
  <sfCamel>Selectors: async ({ page }: { page: Page }, use: (value: <SfPascal>Selectors) => Promise<void>) => {
    await use(new <SfPascal>Selectors(page));
  },
};
