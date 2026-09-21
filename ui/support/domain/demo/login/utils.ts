import { expect, Page } from "@playwright/test";
import { getLatestInterceptedResponse } from "../../../helpers/api-response-store";
import { DemoLoginSelectors } from "./selectors";
import { DemoLoginScenario } from "./models";

export class DemoLoginUtils {
  readonly selectors: DemoLoginSelectors;

  constructor(private readonly page: Page) {
    this.selectors = new DemoLoginSelectors(page);
  }

  async waitForSecureArea(): Promise<void> {
    await expect(this.selectors.secureAreaHeading).toBeVisible();
  }

  async assertLoggedInAs(_scenario: DemoLoginScenario): Promise<void> {
    await this.waitForSecureArea();
    await expect(this.selectors.logoutButton).toBeVisible();
  }

  getInterceptedJson<T = unknown>(endpoint: string): T | undefined {
    return getLatestInterceptedResponse<T>(endpoint);
  }
}
