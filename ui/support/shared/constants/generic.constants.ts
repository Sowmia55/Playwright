/**
 * Deep links, API endpoints, and intercept maps for navigate().
 */
export const DeepLinks = {
  Home: "/",
  DemoLogin: "/login",
  DemoSecure: "/secure",
  ClaimsSummary: "/web/secure/consumer/claims/summary",
} as const;

export type DeepLink = (typeof DeepLinks)[keyof typeof DeepLinks];

export const APIEndpoints = {
  USER_PROFILE: "/v1/userprofile",
  CLAIMS_USER_PROFILE: "/v1/userprofile",
  CLAIMS_CONTENT: "/v1/claims/content",
  RX_COST_SUMMARY: "/my/claims/v2/costSummary",
  AUTHGUARDS: "/v1/authguards",
  DEMO_JSON: "/todos/1",
} as const;

/** Cigna monorepo alias — same object as APIEndpoints. */
export const APIEndPoints = APIEndpoints;

export type ApiEndpoint = (typeof APIEndpoints)[keyof typeof APIEndpoints];

/** Maps each deep link to API paths that should be captured during navigation. */
export const DeepLinkInterceptMap: Partial<Record<DeepLink, ApiEndpoint[]>> = {
  [DeepLinks.ClaimsSummary]: [APIEndpoints.USER_PROFILE, APIEndpoints.CLAIMS_CONTENT],
};

export const ContentJSON = {
  CLAIMS: "claims-content",
  CLAIMS_SUMMARY: "claims-summary",
  GLOBAL: "global-content",
  LOGIN: "login-content",
  LOGO: "logo-content",
} as const;
