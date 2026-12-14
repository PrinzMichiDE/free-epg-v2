import { isAllowedHttpUrl } from "./url-safety-shared";

/** Returns a URL that is safe to use as an href, or undefined for unsafe input. */
export function safeExternalHref(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const value = raw.trim();
  return isAllowedHttpUrl(value) ? value : undefined;
}

/** Returns a local redirect path, falling back to `/admin` for external input. */
export function safeInternalPath(
  raw: string | null | undefined,
  fallback = "/admin"
): string {
  if (!raw) return fallback;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
