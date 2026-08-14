import type { ExpectedOutcome } from "./expected-outcome";

export interface Metadata {
  outcome: ExpectedOutcome;
  serviceReferenceId?: string;
  statusCode?: number;
  message?: string;
}
