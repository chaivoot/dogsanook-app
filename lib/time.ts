// Time helpers for the trainer schedule. The business runs in Bangkok, which
// has NO daylight saving — a fixed +07:00 offset keeps all date math simple and
// unambiguous. Timestamps are stored as UTC (timestamptz) and only converted to
// Bangkok local time for display and for picking slots.

export const TZ = 'Asia/Bangkok';
export const TZ_OFFSET = '+07:00';

/** Build a UTC ISO timestamp from a Bangkok-local date (YYYY-MM-DD) + time (HH:MM). */
export function bangkokToUtcISO(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(`${date}T${time}:00${TZ_OFFSET}`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/** Add minutes to an ISO timestamp, returning a new ISO string. */
export function addMinutesISO(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString();
}

/** Minutes between two ISO timestamps (b - a). */
export function diffMinutes(aIso: string, bIso: string): number {
  return Math.round((new Date(bIso).getTime() - new Date(aIso).getTime()) / 60000);
}

function intlLocale(locale: string): string {
  return locale === 'en' ? 'en-GB' : 'th-TH';
}

/** "จ. 15 ธ.ค. 2568" — weekday + date in Bangkok time. */
export function fmtBangkokDate(iso: string, locale = 'th'): string {
  return new Date(iso).toLocaleDateString(intlLocale(locale), {
    timeZone: TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** "14:30" — time of day in Bangkok. */
export function fmtBangkokTime(iso: string, locale = 'th'): string {
  return new Date(iso).toLocaleTimeString(intlLocale(locale), {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** "14:30–15:30" — a start–end time range in Bangkok. */
export function fmtBangkokRange(startIso: string, endIso: string, locale = 'th'): string {
  return `${fmtBangkokTime(startIso, locale)}–${fmtBangkokTime(endIso, locale)}`;
}

/** YYYY-MM-DD for "today" in Bangkok (for date-input defaults/min). */
export function bangkokToday(): string {
  // en-CA gives ISO-style YYYY-MM-DD.
  return new Date().toLocaleDateString('en-CA', { timeZone: TZ });
}
