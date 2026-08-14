/**
 * Normalizes document URLs for comparison (strips query params and trailing slashes).
 */
export function normalizeDocumentUrl(url: string | undefined): string {
  if (!url) {
    return "";
  }
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url.replace(/\/$/, "");
  }
}

export function extractDocumentIdFromUrl(url: string | undefined): string {
  if (!url) {
    return "";
  }
  const segments = url.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? "";
}
