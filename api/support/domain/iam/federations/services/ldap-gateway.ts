import { APIRequestContext } from "@playwright/test";
import { getLegacyQeDbGatewayBaseUrl } from "@shared/domain/qe-api-environment";
import type { ILDAPData } from "../models/ldap-response";

export function getDnString(ssoId: string): string {
  return `uid=${ssoId},ou=people,dc=cigna,dc=com`;
}

export class LdapGateway {
  constructor(private readonly request: APIRequestContext) {}

  async retrieveLDAPDetails(ssoId: string): Promise<ILDAPData> {
    const response = await this.request.post(
      `${getLegacyQeDbGatewayBaseUrl()}/data/v1/ldap`,
      {
        headers: { "Content-Type": "application/json" },
        data: { query: getDnString(ssoId) },
      },
    );

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`LDAP lookup failed ${response.status()}: ${body}`);
    }

    return (await response.json()) as ILDAPData;
  }
}
