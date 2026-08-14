// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <SfPascal> <sfCamel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/fixtures/<domain-kebab>/<sf-kebab>/data-registry.ts

import { <SfPascal>DataSet, Role, SourceSystem } from '../data-provider';

// TODO: replace with real test users for this scenario
export const <sfCamel>Default: <SfPascal>DataSet = {
  ssoId: 'coopertest',
  role: Role.Subscriber,
  sourceSystem: SourceSystem.East,
  isActive: true,
  scenarioName: '<SfPascal> default scenario',
};
