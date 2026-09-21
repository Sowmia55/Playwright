import { Page } from "@playwright/test";
import { getLatestInterceptedResponse } from "./api-response-store";
import { ContentJSON } from "../shared/constants/generic.constants";
import { ContentsApi } from "@shared/domain/claims/claim-constants";

type CmsContentMap = Record<string, unknown>;

function asRecord(value: unknown): CmsContentMap {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as CmsContentMap;
  }
  return {};
}

/** Merge CMS JSON blobs captured during navigation intercepts. */
export function mergeCmsContentFromIntercepts(keys: string[]): CmsContentMap {
  const merged: CmsContentMap = {};
  for (const key of keys) {
    const payload = getLatestInterceptedResponse<CmsContentMap>(key);
    if (payload) {
      Object.assign(merged, payload);
    }
  }
  return merged;
}

/** Resolve a CMS string by dotted key path from merged intercept content. */
export function resolveCmsText(key: ContentsApi | string, content: CmsContentMap): string {
  const parts = String(key).split(".");
  let current: unknown = content;
  for (const part of parts) {
    if (!current || typeof current !== "object") {
      return "";
    }
    current = asRecord(current)[part];
  }
  return typeof current === "string" ? current : "";
}

/** Normalize CMS HTML entities for locator text comparison. */
export async function innerTextForCmsString(_page: Page, cmsText: string): Promise<string> {
  return cmsText.replace(/\s+/g, " ").trim();
}

export { ContentJSON };
