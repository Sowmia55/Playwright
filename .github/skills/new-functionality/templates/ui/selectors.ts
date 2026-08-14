// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <DomainPascal> <domain-kebab> <SfPascal> <sf-kebab>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/support/domain/<domain-kebab>/<sf-kebab>/selectors.ts

import { Locator, Page } from '@playwright/test';

export class <SfPascal>Selectors {
  constructor(private readonly page: Page) {}

  get pageHeader(): Locator {
    return this.page.getByRole('heading', { name: /^<SfPascal>$/i });
  }

  get primaryCta(): Locator {
    return this.page.getByRole('button', { name: 'Continue' });
  }
}
