import { Locator, Page } from "@playwright/test";

/**
 * Auth0 Universal Login locators (Cypress cy.login migration parity).
 */
export class Auth0LoginSelectors {
  constructor(private readonly page: Page) {}

  get usernameInput(): Locator {
    return this.page.locator('input[name="username"], input#username');
  }

  get passwordInput(): Locator {
    return this.page.locator('input[name="password"], input#password');
  }

  get continueButton(): Locator {
    return this.page.getByRole("button", { name: /continue|log in|sign in/i });
  }

  get skipForNowButton(): Locator {
    return this.page.getByRole("button", { name: /skip for now/i });
  }

  get mfaCodeInput(): Locator {
    return this.page.locator('input[name="code"], input#code, input[inputmode="numeric"]');
  }
}
