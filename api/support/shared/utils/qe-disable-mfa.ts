import { APIRequestContext } from "@playwright/test";
import { getQeApiEnvironmentBaseUrl } from "@shared/domain/qe-api-environment";

export async function disableMfaViaQeDataGet(
  request: APIRequestContext,
  ssoId: string,
): Promise<void> {
  const gatewayUrl = process.env.AWS_GATEWAY_URL ?? getQeApiEnvironmentBaseUrl("TEST");
  const response = await request.get(`${gatewayUrl}/qe-data/v1/mfa/disable`, {
    params: { ssoId },
    headers: { Accept: "application/json" },
  });

  if (!response.ok()) {
    const body = await response.text();
    console.warn(
      `[qe-disable-mfa] MFA disable request failed for ${ssoId}: ${response.status()} ${body}`,
    );
  }
}
