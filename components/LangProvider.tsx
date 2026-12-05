'use client';

import { createContext, useContext } from 'react';
import { createT, DEFAULT_LOCALE, type Locale } from '@/lib/i18n';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Seeds client components with the current locale (from the server layout). */
export default function LangProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** Translator hook for client components. */
export function useT() {
  return createT(useContext(LocaleContext));
}
