import { Page } from "@playwright/test";

export class DemoLoginSelectors {
  constructor(private readonly page: Page) {}

  get secureAreaHeading() {
    return this.page.getByRole("heading", { name: "Secure Area", exact: true });
  }

  get logoutButton() {
    return this.page.getByRole("link", { name: /logout/i });
  }
}
