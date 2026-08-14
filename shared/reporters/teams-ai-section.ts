/* eslint-disable no-console -- reporter diagnostics */
/**
 * Shared utility: upload a failure-analysis JSON file to the QE AI endpoint and return the Adaptive Card section(s) to embed in a Teams notification.
 *
 * Used by `shared/reporters/teams-reporter.ts` (Playwright / api+ui Layer) and `mobile/support/shared/teams-notification.ts` (WDIO / mobile Layer).
 *
 * Env:
 *   QE_AI_BASE_URL  — AI service base URL (default: http://localhost:8080)
 *   QE_AI_BASE_KEY  — Auth key (optional)
 *   ENABLE_AI_ANALYSIS — Must be `"true"`—callers should check this before calling.
 */
import * as fs from "fs";
import * as path from "path";
import axios from "axios";
import FormData from "form-data";
import https from "https";

type CardBlock = Record<string, unknown>;

function isValidAdaptiveCardSections(value: unknown): value is CardBlock[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "object" && item !== null)
  );
}

/**
 * Upload `filePath` (JSON failure report) to the QE AI API; returns Adaptive Card sections on success, or null.
 */
export async function fetchAiAdaptiveCardSection(
  filePath: string,
): Promise<CardBlock[] | null> {
  if (!fs.existsSync(filePath)) {
    console.warn(`AI analysis: file not found at ${filePath} - skipping`);
    return null;
  }

  const baseUrl = process.env.QE_AI_BASE_URL ?? "http://localhost:8080";
  const url = `${baseUrl}/aws/v1/ai/test-result-analyzer/upload`;
  const httpsAgent = new https.Agent({ rejectUnauthorized: false });

  const attempt = async (): Promise<CardBlock[] | null> => {
    const form = new FormData();
    form.append("testResults", fs.createReadStream(filePath), path.basename(filePath));
    const authKey = process.env.QE_AI_BASE_KEY;
    const response = await axios.post(url, form, {
      headers: {
        ...form.getHeaders(),
        "need-adaptive-card": "true",
        ...(authKey ? { "auth-key": authKey } : {}),
      },
      timeout: 175_000,
      proxy: false,
      httpsAgent,
    });

    const data = response.data as {
      summary?: string;
      adaptiveCardSection?: unknown;
    };

    if (data.summary) {
      console.log("\n------------------------------------------------------------");
      console.log("🤖 AI Failure Analysis:");
      console.log(data.summary);
      console.log("------------------------------------------------------------\n");
    }

    if (!isValidAdaptiveCardSections(data.adaptiveCardSection)) {
      console.warn("AI analysis returned no sections - skipping AI section");
      return null;
    }

    return data.adaptiveCardSection;
  };

  try {
    return await attempt();
  } catch (err: unknown) {
    const ax = err as {
      message?: string;
      code?: string;
      response?: { status?: number };
    };
    const status = ax.response?.status;

    if (status === 502 || status === 503) {
      console.warn(`AI analysis got ${status} - retrying once after 5 s...`);
      await new Promise((r) => setTimeout(r, 5_000));
      try {
        return await attempt();
      } catch (retryErr: unknown) {
        const r = retryErr as {
          message?: string;
          code?: string;
          response?: { status?: number };
        };
        const d = r.response?.status
          ? `HTTP ${r.response.status}`
          : r.code ?? r.message ?? "unknown error";
        console.error(
          `AI analysis retry to ${url} failed (${d}) - skipping AI section`,
        );
        return null;
      }
    }

    const detail = status
      ? `HTTP ${status}`
      : ax.code ?? ax.message ?? "unknown error";
    const body = (ax as { response?: { data?: unknown } }).response?.data;
    console.error(
      `AI analysis request to ${url} failed (${detail}) - skipping AI section`,
      body ? `\n    Response body: ${JSON.stringify(body)}` : "",
    );
    return null;
  }
}
