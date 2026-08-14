import { test as base } from "@playwright/test";
import { claimsApiFixtures, type ClaimsApiFixtures } from "./claims-api.fixtures";
import { claimsUtilsFixtures, type ClaimsUtilsFixtures } from "./claims-utils.fixtures";

export type ClaimsFixtures = ClaimsApiFixtures & ClaimsUtilsFixtures;

export const claimsFixtures = { ...claimsApiFixtures, ...claimsUtilsFixtures };

export const test = base.extend<ClaimsFixtures>(claimsFixtures);

export { type ClaimsApiFixtures, claimsApiFixtures } from "./claims-api.fixtures";
export { type ClaimsUtilsFixtures, claimsUtilsFixtures } from "./claims-utils.fixtures";
