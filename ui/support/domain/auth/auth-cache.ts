import * as fs from "fs";
import * as path from "path";
import { Page } from "@playwright/test";
import { AUTH_CACHE_TTL_MS, AUTH_STORAGE_DIR } from "./constants";

type StorageStateOrigin = {
  origin: string;
  localStorage: Array<{ name: string; value: string }>;
};

type StorageState = {
  cookies?: Array<{
    name: string;
    value: string;
    domain: string;
    path: string;
    expires?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "Strict" | "Lax" | "None";
  }>;
  origins?: StorageStateOrigin[];
};

function getAuthCachePath(ssoId: string): string {
  return path.resolve(process.cwd(), AUTH_STORAGE_DIR, `${ssoId}.json`);
}

function isCacheValid(filePath: string): boolean {
  if (!fs.existsSync(filePath)) {
    return false;
  }
  const stats = fs.statSync(filePath);
  return Date.now() - stats.mtimeMs < AUTH_CACHE_TTL_MS;
}

export function getValidAuthCachePath(ssoId: string): string | undefined {
  const filePath = getAuthCachePath(ssoId);
  return isCacheValid(filePath) ? filePath : undefined;
}

export async function restoreAuthCache(page: Page, ssoId: string): Promise<boolean> {
  const cachePath = getValidAuthCachePath(ssoId);
  if (!cachePath) {
    return false;
  }

  const storage = JSON.parse(fs.readFileSync(cachePath, "utf-8")) as StorageState;

  if (storage.cookies?.length) {
    await page.context().addCookies(storage.cookies);
  }

  const baseURL = process.env.UI_BASE_URL;
  if (baseURL) {
    await page.goto(baseURL);
  }

  for (const originState of storage.origins ?? []) {
    await page.goto(originState.origin);
    await page.evaluate((items) => {
      for (const { name, value } of items) {
        localStorage.setItem(name, value);
      }
    }, originState.localStorage);
  }

  return true;
}

export async function persistAuthCacheFromPage(page: Page, ssoId: string): Promise<void> {
  const filePath = getAuthCachePath(ssoId);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const state = await page.context().storageState();
  fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
}

export function clearAuthStateCache(): void {
  const dir = path.resolve(process.cwd(), AUTH_STORAGE_DIR);
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const file of fs.readdirSync(dir)) {
    if (file.endsWith(".json")) {
      fs.unlinkSync(path.join(dir, file));
    }
  }
}
