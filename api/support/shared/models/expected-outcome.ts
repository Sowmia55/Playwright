export type ExpectedOutcome = "SUCCESS" | "FAILURE" | "PARTIAL_SUCCESS" | string;

export const ExpectedOutcomeValues = {
  SUCCESS: "SUCCESS",
  FAILURE: "FAILURE",
  PARTIAL_SUCCESS: "PARTIAL_SUCCESS",
} as const;
