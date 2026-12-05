import { cookies } from 'next/headers';
import { createT, normalizeLocale, LOCALE_COOKIE, type Locale } from '@/lib/i18n';

/** Current locale from the cookie (server components). */
export function getLocale(): Locale {
  return normalizeLocale(cookies().get(LOCALE_COOKIE)?.value);
}

/** Translator bound to the current locale (server components). */
export function getT() {
  return createT(getLocale());
}
