import { test as baseTest } from "../base.fixtures";
import { demoLoginUiFixtures, DemoLoginFixtures } from "./demo.fixtures";

export const test = baseTest.extend<DemoLoginFixtures>({
  ...demoLoginUiFixtures,
});

export { expect } from "@playwright/test";
