// TEMPLATE FILE - substitute ALL placeholder tokens before use.
// Tokens: <Pascal> <kebab> <camel>
// See references/naming-conventions.md for derivation rules.
//
// Output path: api/support/domain/<kebab>/common/<kebab>-api.ts
//
// Import paths use relative paths — NO path aliases exist in this repo's tsconfig.

import { APIRequestContext } from '@playwright/test';
import { <Pascal>Response } from '../models/<camel>-response.model';

export class <Pascal>API {
  private readonly baseURL: string;

  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {
    const gatewayUrl = process.env.DIGITAL_GATEWAY_URL;
    if (!gatewayUrl) {
      throw new Error('DIGITAL_GATEWAY_URL environment variable is not set');
    }
    this.baseURL = gatewayUrl;
  }

  // --- Private helpers ---

  /**
   * Performs an authenticated GET request and returns the parsed JSON body.
   */
  private async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const response = await this.request.get(`${this.baseURL}${path}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      ...(params && { params }),
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(
        `GET ${path} failed: ${response.status()} ${response.statusText()} - ${body}`,
      );
    }

    return (await response.json()) as T;
  }

  // --- Public API methods ---

  /**
   * Fetches the <Pascal> profile for the authenticated member.
   * TODO: replace the endpoint path with the real one.
   */
  async get<Pascal>Profile(): Promise<<Pascal>Response> {
    return this.get<<Pascal>Response>('/my/<camel>/v1/profile');
  }
}
