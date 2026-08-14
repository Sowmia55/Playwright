// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/support/domain/<kebab>/models/<camel>-response.model.ts

export interface Metadata {
  outcome: {
    status: number;
    code: number;
    type: string;
    message: string;
  };
}

// TODO: replace with real response shape from the <Pascal> API contract
export interface <Pascal>Response {
  metadata: Metadata;
  data: unknown;
}
