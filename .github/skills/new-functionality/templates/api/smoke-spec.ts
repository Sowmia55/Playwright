// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel> <DOMAIN_TAG>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/tests/ci-smoke/<kebab>.spec.ts
//
// Import paths are relative from api/tests/ci-smoke/ to the repo root siblings.
// NO path aliases exist in this repo's tsconfig.

import { test } from '../../support/fixtures/<kebab>';
import { <camel>Data } from '../../fixtures/ci-smoke/data-registry';
import { validateMetadata } from '../../support/shared/utils/metadata-validator';
import { Tags } from '../../support/shared/utils/tags';

test.describe('<Pascal> Smoke', { tag: Tags.<DOMAIN_TAG> }, () => {
  // TODO: add a Tags.<DOMAIN_TAG> constant to api/support/shared/utils/tags.ts if it does not exist
  test(<camel>Data.genericScenarioId ?? '<Pascal> API validation - Get <camel> profile', async ({
    get<Pascal>Api,
  }) => {
    const api = await get<Pascal>Api(<camel>Data.genericSsoId);
    const response = await api.get<Pascal>Profile();
    validateMetadata(response.metadata);
  });
});
