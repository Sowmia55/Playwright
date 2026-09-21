import { expect } from "@playwright/test";
import { Tags } from "@shared/domain/tags";
import { demoLoginDefault } from "../../fixtures/demo/login/data-registry";
import { login } from "../../support/domain/auth/auth0-login";
import {
  clearInterceptedResponses,
  captureInterceptedResponse,
} from "../../support/helpers/api-response-store";
import { acknowledgeHomePopupsForPage } from "../../support/helpers/home-popups";
import { navigate, DeepLinks, APIEndpoints } from "../../support/helpers/navigation";
import { test } from "../../support/fixtures/demo";

test.describe("UI validation framework demo", { tag: [Tags.SMOKE] }, () => {
  test.beforeEach(async ({ page }) => {
    clearInterceptedResponses();
    await acknowledgeHomePopupsForPage(page);
  });

  test(`Login and secure area — ${demoLoginDefault.scenarioName}`, async ({ page, demoLoginUtils }) => {
    const scenario = demoLoginDefault;

    await login(page, scenario.ssoId, scenario.demoPassword, {
      demoUsername: scenario.demoUsername,
      demoPassword: scenario.demoPassword,
    });

    await navigate(page, DeepLinks.DemoSecure);
    await demoLoginUtils.assertLoggedInAs(scenario);
  });

  test("ApiResponseStore captures mocked JSON via page.route", async ({ page, demoLoginUtils }) => {
    const mockBody = { id: 1, title: "Mock todo", completed: false };
    const endpoint = APIEndpoints.DEMO_JSON;

    await page.route(`**${endpoint}**`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockBody),
      });
      captureInterceptedResponse(endpoint, mockBody);
    });

    await page.goto(`https://jsonplaceholder.typicode.com${endpoint}`);
    const captured = demoLoginUtils.getInterceptedJson<{ title: string }>(endpoint);
    expect(captured?.title).toBe("Mock todo");
  });
});
