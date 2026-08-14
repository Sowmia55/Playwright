// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <SfPascal> <sfCamel> <domain-kebab> <sf-kebab> <SF_CONSTANT>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/tests/<domain-kebab>/<sf-kebab>.spec.ts

import { expect } from '@playwright/test';
import { test } from '../../support/fixtures/<domain-kebab>/<sf-kebab>.fixtures';
import { <sfCamel>Default } from '../../fixtures/<domain-kebab>/<sf-kebab>/data-registry';
import { login } from '../../support/domain/auth/auth0-login';
import { navigate } from '../../support/helpers/navigation';
import { DeepLinks } from '../../support/shared/constants/generic.constants';

test.describe('<SfPascal> UI validation', () => {
  test(`Validate <sfCamel> page loads - ${<sfCamel>Default.scenarioName}`, async ({
    page,
    <sfCamel>Utils,
  }) => {
    const testData = <sfCamel>Default;

    await login(page, testData.ssoId);

    // TODO: register DeepLinks.<SF_CONSTANT> in ui/support/shared/constants/generic.constants.ts
    await navigate(page, DeepLinks.<SF_CONSTANT>);

    await <sfCamel>Utils.waitForPageLoad();

    await expect(<sfCamel>Utils.selectors.pageHeader).toBeVisible();
  });
});
