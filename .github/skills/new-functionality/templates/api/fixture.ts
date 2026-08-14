// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/support/fixtures/<kebab>/<kebab>.fixtures.ts

import { APIRequestContext } from '@playwright/test';
import { <Pascal>API } from '../../domain/<kebab>/common/<kebab>-api';
import { getAuth0AccessToken } from '../../../shared/auth/my-cigna-auth0';

export type <Pascal>Fixtures = {
  get<Pascal>Api: (userName: string) => Promise<<Pascal>API>;
};

export const <camel>Fixtures = {
  get<Pascal>Api: async (
    { request }: { request: APIRequestContext },
    use: (value: (userName: string) => Promise<<Pascal>API>) => Promise<void>,
  ) => {
    await use(async (userName: string) => {
      try {
        const token = await getAuth0AccessToken(userName);
        if (!token) {
          throw new Error(`Failed to get Auth0 token for user: ${userName}`);
        }
        return new <Pascal>API(request, token);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Auth0 authentication failed for user "${userName}": ${errorMessage}`);
      }
    });
  },
};
