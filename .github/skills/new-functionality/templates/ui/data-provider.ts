// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <DomainPascal> <domain-kebab> <SfPascal> <sfCamel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: ui/fixtures/<domain-kebab>/data-provider.ts
//
// If this file already exists, MERGE the new <SfPascal>DataSet interface into it
// rather than recreating it — follow the pattern in ui/fixtures/coverages/data-provider.ts.

export enum Role {
  Subscriber = 'subscriber',
  Spouse = 'spouse',
  Dependent = 'dependent',
}

export enum SourceSystem {
  East = 'east',
  West = 'west',
}

export interface <SfPascal>DataSet {
  ssoId: string;
  role: Role;
  sourceSystem: SourceSystem;
  isActive: boolean;
  scenarioName: string;
}
