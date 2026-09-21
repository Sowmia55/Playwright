export const AUTH_CACHE_TTL_MS = 30 * 60 * 1000;

export const DEFAULT_AUTH0_PASSWORD =
  process.env.AUTH0_DEFAULT_PASSWORD ?? "16letterPassword";

export const AUTH_STORAGE_DIR = "ui/.auth";

export const GUEST_LOGIN_PATH = "/web/public/guest";

export const EMBEDDED_SECURE_PATH = "/web/secure/consumer/embedded/";
