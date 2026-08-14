import { expect } from "@playwright/test";
import type { Metadata } from "../models/metadata";
import { ExpectedOutcomeValues } from "../models/expected-outcome";

export function validateMetadata(metadata: Metadata | undefined): void {
  expect(metadata, "Response metadata should be present").toBeDefined();
  expect(metadata?.outcome, "Metadata outcome should be SUCCESS").toBe(ExpectedOutcomeValues.SUCCESS);
}
