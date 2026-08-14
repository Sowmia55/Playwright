# Post-scaffold Checklist

Substitute `<domain-kebab>`, `<sf-kebab>`, `<Pascal>`, `<camel>`, `<SfPascal>`, and `<sfCamel>` with the actual names before handing this list to the user.

## API

- [ ] Replace TODO endpoint in `api/support/domain/<kebab>/common/<kebab>-api.ts`
- [ ] Add real response-model fields in `api/support/domain/<kebab>/models/<camel>-response.model.ts`
- [ ] Add a `<camel>Data` const to the shared file `api/fixtures/ci-smoke/data-registry.ts` (for the smoke spec)
- [ ] Add a real test user `ssoId` in `api/fixtures/<kebab>/data-registry.ts` (for domain-specific tests)
- [ ] Add `Tags.<DOMAIN_TAG>` to `api/support/shared/utils/tags.ts` if it does not yet exist

## UI

- [ ] Replace stub locators in `ui/support/domain/<domain-kebab>/<sf-kebab>/selectors.ts`
- [ ] Register `DeepLinks.<SF_CONSTANT>` in `ui/support/shared/constants/generic.constants.ts` and update the spec
- [ ] Add real test user `ssoId` in `ui/fixtures/<domain-kebab>/<sf-kebab>/data-registry.ts`
- [ ] Extend `<SfPascal>DataSet` in `ui/fixtures/<domain-kebab>/data-provider.ts` with sub-feature-specific fields
- [ ] If the fixture domain `index.ts` already existed, confirm the new fixture type was merged in correctly

## UI – Pattern B additions (if applicable)

- [ ] Add real locators in `ui/support/domain/<domain-kebab>/selectors/<page-kebab>.ts`
- [ ] Implement util methods in `ui/support/domain/<domain-kebab>/utils/<page-kebab>.ts`

## Both

- [ ] Run `yarn type:check` – fix any TypeScript errors (often import-path issues)
- [ ] Run `yarn lint:check` – fix any ESLint warnings
