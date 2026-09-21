/**
 * In-memory store for intercepted API responses (Cypress cy.intercept alias equivalent).
 */
const responseStore = new Map<string, unknown[]>();

export function captureInterceptedResponse(key: string, body: unknown): void {
  const existing = responseStore.get(key) ?? [];
  existing.push(body);
  responseStore.set(key, existing);
}

export function getLatestInterceptedResponse<T = unknown>(key: string): T | undefined {
  const entries = responseStore.get(key);
  if (!entries?.length) {
    return undefined;
  }
  return entries[entries.length - 1] as T;
}

export function getInterceptedResponses<T = unknown>(key: string): T[] {
  return (responseStore.get(key) ?? []) as T[];
}

export function clearInterceptedResponses(): void {
  responseStore.clear();
}

/** Cypress cy.intercept alias store — also used for ad-hoc response capture. */
export const ApiResponseStore = {
  set(key: string, body: unknown): void {
    captureInterceptedResponse(key, body);
  },
  get<T = unknown>(key: string): T | undefined {
    return getLatestInterceptedResponse<T>(key);
  },
};
