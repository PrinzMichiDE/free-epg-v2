import { isAllowedHttpUrl } from "./url-safety-shared";

/** Returns a URL that is safe to use as an href, or undefined for unsafe input. */
export function safeExternalHref(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const value = raw.trim();
  return isAllowedHttpUrl(value) ? value : undefined;
}
