export interface ILDAPData {
  dn?: string;
  attributes?: Record<string, string | string[]>;
  data?: Record<string, unknown>;
}
