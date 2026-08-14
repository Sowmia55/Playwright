import { APIRequestContext } from "@playwright/test";
import { Db2QueryService } from "../../shared/utils/db-query-service";
import { LdapGateway } from "../../domain/iam/federations/services/ldap-gateway";

export type FederationFixtures = {
  getDb2QueryService: () => Promise<Db2QueryService>;
  getLdapGateway: () => LdapGateway;
};

export const federationFixtures = {
  getDb2QueryService: async (
    { request }: { request: APIRequestContext },
    use: (value: () => Promise<Db2QueryService>) => Promise<void>,
  ) => {
    await use(async () => new Db2QueryService(request));
  },

  getLdapGateway: async (
    { request }: { request: APIRequestContext },
    use: (value: () => LdapGateway) => Promise<void>,
  ) => {
    await use(() => new LdapGateway(request));
  },
};
