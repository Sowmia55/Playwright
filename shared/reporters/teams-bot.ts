/* eslint-disable no-console -- notification diagnostics */
/**
 * Shared Teams Bot notification utility. Sends an Adaptive Card to a Teams channel using the Microsoft Bot Framework (OAuth client credentials flow - no incoming webhook needed).
 *
 * Required env:
 *   TEAMS_CHANNEL_ID - Teams conversation ID (e.g. 19:...@thread.tacv2 or raw token)
 *   TEAMS_CLIENT_ID - Azure app client ID (UUID)
 *   TEAMS_CLIENT_SECRET - Azure app client secret
 *
 * Optional env:
 *   TEAMS_TENANT_ID - Azure AD tenant (defaults to the Cigna tenant)
 *   SEND_TEAMS_NOTIFICATION - must be "true" to actually send (guard checked by callers)
 *
 * Used by shared/reporters/teams-reporter.ts (Playwright api/ui layer)
 * Used by mobile/support/shared/teams-notification.ts (WDIO mobile layer)
 */
import axios from "axios";

const DEFAULT_TENANT_ID = process.env.TEAMS_TENANT_ID ?? "36lettersid";

// ---- Internal helpers (originally in teams-reporter.ts) ----

function normalizeTeamsChannelId(input: string): string {
  const trimmed = input.trim();
  const fromUrlMatch = trimmed.match(/\/l\/channel\/([^/?#]+)/i);
  if (fromUrlMatch?.[1]) {
    return decodeURIComponent(fromUrlMatch[1]).trim();
  }
  return trimmed;
}

function isValidTeamsChannelId(channelId: string): boolean {
  if (/^19:[^\s@]+@thread\.tacv2$/.test(channelId)) return true;
  if (/^[A-Za-z0-9_-]{20,}$/.test(channelId)) return true;
  return false;
}

/**
 * Send any Adaptive Card payload to a Teams channel via the Bot Framework.
 * Validates env vars, fetches an OAuth token, then POSTs to the Bot Connector.
 */
export async function sendTeamsNotification(card: object): Promise<void> {
  const rawTeamsChannelId = process.env.TEAMS_CHANNEL_ID;
  const teamsClientId = process.env.TEAMS_CLIENT_ID;
  const teamsClientSecret = process.env.TEAMS_CLIENT_SECRET;
  const teamsTenantId = process.env.TEAMS_TENANT_ID || DEFAULT_TENANT_ID;

  if (!rawTeamsChannelId || !teamsClientId || !teamsClientSecret) {
    throw new Error(
      "TEAMS_CHANNEL_ID, TEAMS_CLIENT_ID and TEAMS_CLIENT_SECRET are required to send Teams notifications",
    );
  }

  const teamsChannelId = normalizeTeamsChannelId(rawTeamsChannelId);
  if (!/^[0-9a-fA-F-]{36}$/.test(teamsClientId)) {
    throw new Error("TEAMS_CLIENT_ID must be an Azure app client ID (UUID format)");
  }
  if (!isValidTeamsChannelId(teamsChannelId)) {
    throw new Error(
      "TEAMS_CHANNEL_ID must be a Teams conversation ID (19:...@thread.tacv2) or a valid raw channel token",
    );
  }

  // Create a fresh https agent - important: WDIO worker teardown can corrupt a
  // shared socket pool, so we always create a new agent per notification call.
  const httpsAgent = new (await import("https")).Agent({
    rejectUnauthorized: false,
    keepAlive: false, // do NOT reuse sockets - avoids ECONNRESET from a torn-down pool
  });

  const isResetError = (err: unknown) => {
    const e = err as { code?: string };
    return (
      e.code === "ECONNRESET" ||
      e.code === "ETIMEDOUT" ||
      e.code === "ECONNABORTED" ||
      e.code === "ENOTFOUND"
    );
  };

  const withRetry = async <T>(label: string, fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch (err: unknown) {
      if (isResetError(err)) {
        const code = (err as { code?: string }).code;
        console.warn(`[teams-bot] ${label}: ${code} - waiting 5 s then retrying...`);
        await new Promise((r) => setTimeout(r, 5_000));
        console.warn(`[teams-bot] ${label}: retrying now...`);
        return fn();
      }
      throw err;
    }
  };

  // -- 1. Fetch OAuth token via client credentials ----------
  let accessToken: string;
  try {
    const tokenResponse = await withRetry("AAD token fetch", () =>
      axios.post(
        `https://login.microsoftonline.com/${teamsTenantId}/oauth2/v2.0/token`,
        new URLSearchParams({
          client_id: teamsClientId,
          client_secret: teamsClientSecret,
          scope: "https://api.botframework.com/.default",
          grant_type: "client_credentials",
        }).toString(),
        {
          headers: { "content-type": "application/x-www-form-urlencoded" },
          proxy: false,
          httpsAgent,
          timeout: 60_000,
        },
      ),
    );

    const data = tokenResponse.data as { access_token?: string };
    if (!data.access_token) throw new Error("No access_token in response");
    accessToken = data.access_token;
  } catch (err: unknown) {
    const ax = err as {
      code?: string;
      response?: { data?: { error?: string; error_description?: string } };
      message?: string;
    };
    if (isResetError(ax)) {
      throw new Error(
        `[teams-bot] AAD token fetch failed with network error: ${ax.code ?? ax.message}`,
      );
    }
    const aadError = ax.response?.data?.error;
    const aadDescription = ax.response?.data?.error_description;
    if (aadError === "unauthorized_client") {
      throw new Error(
        `[teams-bot] AAD token fetch failed (unauthorized_client): check TEAMS_CLIENT_ID (UUID), TEAMS_CLIENT_SECRET, and TEAMS_TENANT_ID. ${aadDescription ?? ""}`.trim(),
      );
    }
    throw new Error(
      `[teams-bot] AAD token fetch failed (${aadError ?? "unknown"}): ${aadDescription ?? ax.message ?? ""}`,
    );
  }

  const conversationId = teamsChannelId.startsWith("19:") ? teamsChannelId : teamsChannelId;
  const normalizedConversationId = conversationId.includes("@thread.tacv2")
    ? conversationId
    : `${conversationId}@thread.tacv2`;
  const url = `https://smba.trafficmanager.net/amer/v3/conversations/${normalizedConversationId}/activities`;

  try {
    await withRetry("card POST", () =>
      axios.post(url, card, {
        headers: {
          authorization: `Bearer ${accessToken}`,
          "content-type": "application/json",
        },
        proxy: false,
        httpsAgent,
        timeout: 60_000,
      }),
    );
  } catch (err: unknown) {
    const e = err as { code?: string; response?: { status?: number }; message?: string };
    throw new Error(
      `[teams-bot] Card POST failed: ${e.response?.status ? `HTTP ${e.response.status}` : e.code ?? e.message}`,
    );
  }
}

/**
 * Variant for teams-reporter.ts - accepts the channel ID resolved by the reporter
 * (which handles the Sales Demo TEAMS_CHANNEL_ID override) rather than reading
 * TEAMS_CHANNEL_ID from env directly.
 */
export async function sendTeamsNotificationFromReporter(
  card: object,
  rawTeamsChannelId: string | undefined,
): Promise<void> {
  if (!rawTeamsChannelId) {
    throw new Error(
      "TEAMS_CHANNEL_ID, TEAMS_CLIENT_ID and TEAMS_CLIENT_SECRET are required to send Teams notifications",
    );
  }

  const prev = process.env.TEAMS_CHANNEL_ID;
  process.env.TEAMS_CHANNEL_ID = rawTeamsChannelId;
  try {
    await sendTeamsNotification(card);
  } finally {
    if (prev === undefined) {
      delete process.env.TEAMS_CHANNEL_ID;
    } else {
      process.env.TEAMS_CHANNEL_ID = prev;
    }
  }
}
