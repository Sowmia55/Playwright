import { APIRequestContext } from "@playwright/test";
import { MedicalSummaryUtils } from "../../domain/claims/utils/medical-summary.utils";
import { SharedClaimsComponentUtils } from "../../domain/claims/utils/shared-claims-component.utils";

export type ClaimsUtilsFixtures = {
  medicalSummaryUtils: MedicalSummaryUtils;
  sharedClaimsUtils: SharedClaimsComponentUtils;
};

export const claimsUtilsFixtures = {
  medicalSummaryUtils: async (
    { request }: { request: APIRequestContext },
    use: (value: MedicalSummaryUtils) => Promise<void>,
  ) => {
    void request;
    await use(new MedicalSummaryUtils());
  },

  sharedClaimsUtils: async (
    { request }: { request: APIRequestContext },
    use: (value: SharedClaimsComponentUtils) => Promise<void>,
  ) => {
    void request;
    await use(new SharedClaimsComponentUtils());
  },
};
