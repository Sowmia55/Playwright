import { test as base } from "@playwright/test";

// API tests don't need Evinced (accessibility testing is for UI only)
export const test = base;

export { expect } from "@playwright/test";
