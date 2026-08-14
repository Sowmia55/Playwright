import { expect, Locator, Page } from "@playwright/test";

function deepMerge(
  a: Record<string, unknown>,
  b: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...a };
  for (const key of Object.keys(b)) {
    const bv = b[key];
    const av = out[key];
    if (
      bv !== null &&
      typeof bv === "object" &&
      !Array.isArray(bv) &&
      av !== null &&
      typeof av === "object" &&
      !Array.isArray(av)
    ) {
      out[key] = deepMerge(
        av as Record<string, unknown>,
        bv as Record<string, unknown>,
      );
    } else {
      out[key] = bv;
    }
  }
  return out;
}

export function getAllContent(_page?: Page): Record<string, unknown> {
  let merged: Record<string, unknown> = {};
  const allResponses = getAllInterceptedCmsResponses();
  for (const body of allResponses) {
    if (body && typeof body === "object" && !Array.isArray(body)) {
      merged = deepMerge(merged, body as Record<string, unknown>);
    }
  }
  return merged;
}

function getAllInterceptedCmsResponses(): Record<string, unknown>[] {
  const { ApiResponseStore } = require("../../ui/support/helpers/navigation");
  const results: Record<string, unknown>[] = [];
  for (const [, value] of (
    ApiResponseStore as { getAll(): Map<string, { body: unknown }> }
  )
    .getAll()
    .entries()) {
    const body = value.body;
    if (body && typeof body === "object" && !Array.isArray(body)) {
      results.push(body as Record<string, unknown>);
    }
  }
  return results;
}

export function resolveCMSText(
  jsonNode: string,
  content: Record<string, unknown>,
): string {
  const render = (node: string) => {
    const template = node.includes("{{") ? node : `{{${node}}}`;
    const he = require("he");
    const Mustache = require("mustache");
    return he.decode(Mustache.render(template, content));
  };
  let out = render(jsonNode);
  if (
    !out?.trim() &&
    !jsonNode.startsWith("limiteddashboard.") &&
    !jsonNode.includes("{{")
  ) {
    out = render(`limiteddashboard.${jsonNode}`);
  }
  return out;
}

export function cleanCmsText(s: string): string {
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeSentenceSpacing(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** Collapse whitespace after sentence punctuation so tag-stripped CMS matches innerHTML */
export function stripBoundarySpaces(text: string): string {
  return text.replace(/([.!?])\s+([A-Z])/g, "$1$2");
}

export async function validateTextCMS(
  Locator: Locator,
  cmsKey: string,
): Promise<void> {
  const expected = cleanCmsText(resolveCMSText(cmsKey, getAllContent()));
  expect(expected.length, `${cmsKey}`).toBeGreaterThan(0);
  await expect(Locator).toBeVisible();
  const actual = cleanCmsText(await Locator.innerText());
  expect(actual, `${cmsKey}`).toBe(expected);
}

export async function validateHtmlTextCMS(
  Locator: Locator,
  cmsKey: string,
): Promise<void> {
  const expected = stripBoundarySpaces(
    cleanCmsText(resolveCMSText(cmsKey, getAllContent())),
  );
  expect(expected.length, `${cmsKey}`).toBeGreaterThan(0);
  await expect(Locator).toBeVisible();
  const actual = stripBoundarySpaces(cleanCmsText(await Locator.innerText()));
  expect(actual, `${cmsKey}`).toBe(expected);
}
