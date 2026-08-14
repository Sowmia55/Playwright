function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

export const QE_API_ENVIRONMENT_BASE_URLS = {
  SIT_CONTENT_HUB: "https://a-gsg.test.digitaledge.cigna.com",
  SIT_CONTENT_HUB_ID_CARD: "https://a.static.cigna.com",
  SIT_MEMBER_PROFILE:
    "https://test-member-profile-jwt-proxy.apps-3.gp-2-nonprod.openshift.cignacloud.com",
  DXS_MYHEALTH: "https://test-myhealth.apps.gp-1-nonprod.openshift.cignacloud.com",
  SIT_MYFUNDS: "https://test-myfunds.apps.gp-1-nonprod.openshift.cignacloud.com",
  DEV_PROMOTIONS: "https://d-corecrmgateway.sys.cigna.com",
  INT_PROMOTIONS: "https://i-corecrmgateway.sys.cigna.com",
  SIT_FUNDS: "https://a-apigateway.sys.cigna.com",
  REDWOOD: "https://a-websvc-demo1.sys.cigna.com/rwd/healthcare/rwd/app/viewAccountBalances.do",
  POC: "http://apis.digital-qe-poc.apps.gp-1-nonprod.openshift.cignacloud.com",
  DEV: "https://d-digital2-qe-qe-aws-utils-v1.router.digital-eks.digexp-dev.aws.cignacloud.com",
  TEST: "http://apis.digital-qe-test.apps.gp-1-nonprod.openshift.cignacloud.com",
} as const;

export type QeApiEnvironmentKey = keyof typeof QE_API_ENVIRONMENT_BASE_URLS;

/** Resolve base URL for a Cypress-style env key (case-insensitive). */
export function getQeApiEnvironmentBaseUrl(key: string): string {
  const k = key.trim().toUpperCase() as QeApiEnvironmentKey;
  const url = QE_API_ENVIRONMENT_BASE_URLS[k];
  if (!url) {
    throw new Error(
      `Unknown QE API environment "${key}". Use one of: ${Object.keys(QE_API_ENVIRONMENT_BASE_URLS).join(", ")}`,
    );
  }
  return stripTrailingSlash(url);
}

/** Default QE OpenShift gateway key when QE_ENV_API_URL is unset. */
export function getDefaultLegacyQeEnvKey(): QeApiEnvironmentKey {
  const fromEnv = process.env.QE_ENV_API_KEY?.trim().toUpperCase();
  if (fromEnv && fromEnv in QE_API_ENVIRONMENT_BASE_URLS) {
    return fromEnv as QeApiEnvironmentKey;
  }
  return "POC";
}

/** Legacy OpenShift gateway for DB2, LDAP, Mongo (IBOR_URL / QE_ENV_API_URL overrides). */
export function getLegacyQeDbGatewayBaseUrl(): string {
  const explicit = [process.env.IBOR_URL, process.env.QE_IBOR_BASE_URL, process.env.QE_ENV_API_URL]
    .map((s) => s?.trim())
    .find(Boolean);
  if (explicit) {
    return stripTrailingSlash(explicit);
  }
  return getQeApiEnvironmentBaseUrl(getDefaultLegacyQeEnvKey());
}
