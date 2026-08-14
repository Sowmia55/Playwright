import { APIRequestContext } from "@playwright/test";
import dayjs from "dayjs";
import { DateFormat } from "@shared/domain/generic.constants";
import {
  CLAIM_PROFILE_PATH,
  MEDICAL_SUMMARY_LOOKBACK_DAYS,
  MEDICAL_V2_SUMMARY_PATH,
} from "../constants";
import type {
  ClaimUserProfileResponse,
  MedicalV2ClaimsSummaryResponse,
} from "../models/claims.models";

export class ClaimsAPI {
  private request: APIRequestContext;
  private token: string;
  private baseURL: string;
  private baseURLV2: string;

  constructor(request: APIRequestContext, token: string) {
    this.request = request;
    this.token = token;
    this.baseURL = process.env.DIGITAL_GATEWAY_URL ?? "";
    this.baseURLV2 = process.env.DIGITAL_GATEWAY_URL_V2 ?? "";

    if (!this.baseURL) {
      throw new Error("DIGITAL_GATEWAY_URL environment variable is not set");
    }
    if (!this.baseURLV2) {
      throw new Error("DIGITAL_GATEWAY_URL_V2 environment variable is not set");
    }
  }

  private async get<T>(
    path: string,
    params?: Record<string, string>,
    baseURL?: string,
  ): Promise<T> {
    const response = await this.request.get(
      `${baseURL ?? this.baseURL}${path}`,
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        ...(params && { params }),
      },
    );

    if (!response.ok()) {
      const errorBody = await response.text();
      throw new Error(
        `GET ${path} failed with status ${response.status()}: ${response.statusText()}. Response: ${errorBody}`,
      );
    }

    const data = await response.json();

    if (!data.metadata) {
      throw new Error(
        `GET ${path} response missing metadata. Response: ${JSON.stringify(data)}`,
      );
    }

    return data as T;
  }

  async getClaimUserProfile(
    endpoint: string = CLAIM_PROFILE_PATH,
    params?: Record<string, string>,
  ): Promise<ClaimUserProfileResponse> {
    return this.get<ClaimUserProfileResponse>(endpoint, params);
  }

  async getMedicalV2ClaimsSummary(
    memberIdentifier: string,
    startDate?: string,
    endDate?: string,
  ): Promise<MedicalV2ClaimsSummaryResponse> {
    const end = endDate ?? dayjs().format(DateFormat.apiFormat);
    const start =
      startDate ?? dayjs().subtract(MEDICAL_SUMMARY_LOOKBACK_DAYS, "day").format(DateFormat.apiFormat);

    return this.get<MedicalV2ClaimsSummaryResponse>(
      MEDICAL_V2_SUMMARY_PATH,
      {
        memberIdentifier,
        startDate: start,
        endDate: end,
      },
      this.baseURLV2,
    );
  }
}
