import { Page } from "@playwright/test";
import { test as baseTest } from "../base.fixtures";
import { PharmacySummaryUtils } from "../../domain/claims/pharmacy/utils/summary-utils";
import { RxCostSummaryUtils } from "../../domain/claims/pharmacy/utils/rx-cost-summary-utils";

export type PharmacyFixtures = {
  pharmacySummaryUtils: PharmacySummaryUtils;
  rxCostSummaryUtils: RxCostSummaryUtils;
};

export const test = baseTest.extend<PharmacyFixtures>({
  pharmacySummaryUtils: async ({ page }: { page: Page }, use) => {
    await use(new PharmacySummaryUtils(page));
  },
  rxCostSummaryUtils: async ({ page }: { page: Page }, use) => {
    await use(new RxCostSummaryUtils(page));
  },
});

export { expect } from "@playwright/test";
