'use client';

import { LOCALE_COOKIE, type Locale } from '@/lib/i18n';
import { useLocale } from '@/components/LangProvider';

/** TH/EN toggle. Writes the locale cookie and reloads so SSR re-renders. */
export default function LangSwitch() {
  const locale = useLocale();

  function set(next: Locale) {
    if (next === locale) return;
    // 1 year, site-wide
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  return (
    <div className="inline-flex overflow-hidden rounded-full border border-black/10 text-xs font-medium">
      {(['th', 'en'] as Locale[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => set(l)}
          className={`px-2.5 py-1 transition ${
            l === locale
              ? 'bg-brand-gold text-brand-ink'
              : 'text-brand-muted hover:bg-black/5'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
