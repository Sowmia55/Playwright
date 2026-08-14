// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/fixtures/<kebab>/data-registry.ts
//
// This file holds test data for domain-specific (non-smoke) tests.
// For CI smoke tests, add an export const <camel>Data entry to the SHARED file:
//   api/fixtures/ci-smoke/data-registry.ts

// --- <Pascal> test-data registry -------------------------------------------
// Add one export const per scenario. Keep ssoId values lower-case.

export const <camel>ProfileData = {
  scenarioId: '<Pascal> API validation - Get <camel> profile',
  ssoId: 'coopertest', // TODO: replace with a valid test user for this domain
};
