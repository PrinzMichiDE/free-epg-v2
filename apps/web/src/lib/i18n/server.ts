import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocaleCode, LOCALE_COOKIE, type LocaleCode } from "./locales";
import { translate, type MessageKey } from "./messages";

export async function getServerLocale(): Promise<LocaleCode> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LOCALE_COOKIE)?.value;
  if (value && isLocaleCode(value)) return value;
  return DEFAULT_LOCALE;
}

export async function getServerT() {
  const locale = await getServerLocale();
  return {
    locale,
    t: (key: MessageKey, params?: Record<string, string | number>) =>
      translate(locale, key, params),
  };
}
