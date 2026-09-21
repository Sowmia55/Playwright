import { Page } from "@playwright/test";
import { DemoLoginUtils } from "../../domain/demo/login/utils";

export type DemoLoginFixtures = {
  demoLoginUtils: DemoLoginUtils;
};

export const demoLoginUiFixtures = {
  demoLoginUtils: async ({ page }: { page: Page }, use: (value: DemoLoginUtils) => Promise<void>) => {
    await use(new DemoLoginUtils(page));
  },
};
