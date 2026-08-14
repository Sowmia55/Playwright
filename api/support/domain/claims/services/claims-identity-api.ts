import { APIRequestContext } from "@playwright/test";
import { IDENTITY_FAMILY_PATH } from "../constants";
import type { IdentityFamilyResponse } from "../models/claims.models";

export class ClaimsIdentityAPI {
  private readonly baseURL: string;

  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {
    const gatewayUrl = process.env.DIGITAL_INTERNAL_GATEWAY_URL;
    if (!gatewayUrl) {
      throw new Error("DIGITAL_INTERNAL_GATEWAY_URL environment variable is not set");
    }
    this.baseURL = gatewayUrl.replace(/\/$/, "");
  }

  async getFamily(): Promise<IdentityFamilyResponse> {
    const response = await this.request.get(`${this.baseURL}${IDENTITY_FAMILY_PATH}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(
        `GET ${IDENTITY_FAMILY_PATH} failed: ${response.status()} ${response.statusText()} - ${body}`,
      );
    }

    return (await response.json()) as IdentityFamilyResponse;
  }
}
