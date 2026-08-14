// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <SfPascal> <sfCamel> <domain-kebab> <sf-kebab>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/support/domain/<domain-kebab>/<sf-kebab>/utils.ts

import { Page } from '@playwright/test';
import { <SfPascal>Selectors } from './selectors';

export class <SfPascal>Utils {
  readonly selectors: <SfPascal>Selectors;

  constructor(private readonly page: Page) {
    this.selectors = new <SfPascal>Selectors(page);
  }

  async waitForPageLoad(): Promise<void> {
    await this.selectors.pageHeader.waitFor({ state: 'visible' });
  }
}
