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

/** "15 ธ.ค. 2569" / "15 Dec 2026" — short date (no weekday), Bangkok time. */
export function fmtBangkokDateShort(iso: string, locale = 'th'): string {
  return new Date(iso).toLocaleDateString(intlLocale(locale), {
    timeZone: TZ,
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

/** The Bangkok calendar date (YYYY-MM-DD) that a UTC timestamp falls on. */
export function bangkokDateStr(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: TZ });
}

/** Current Bangkok month as YYYY-MM. */
export function bangkokMonth(): string {
  return bangkokToday().slice(0, 7);
}

/** Shift a YYYY-MM month by whole months (e.g. -1, +1). */
export function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** "ธันวาคม 2569" / "December 2026" — month + year title. */
export function monthTitle(ym: string, locale = 'th'): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(intlLocale(locale), {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  });
}

export interface MonthGrid {
  /** 42 cells (6 weeks), Sunday-first, covering the whole month. */
  cells: { date: string; day: number; inMonth: boolean }[];
  /** UTC range covering the whole grid, for one bookings/events query. */
  startIso: string;
  endIso: string;
}

/** Build a 6-week calendar grid for a YYYY-MM month (Bangkok dates). */
export function buildMonthGrid(ym: string): MonthGrid {
  const [y, m] = ym.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const gridStart = new Date(first);
  gridStart.setUTCDate(1 - first.getUTCDay()); // back up to Sunday
  const cells: MonthGrid['cells'] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setUTCDate(gridStart.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    cells.push({ date, day: d.getUTCDate(), inMonth: d.getUTCMonth() === m - 1 });
  }
  const startIso = new Date(`${cells[0].date}T00:00:00${TZ_OFFSET}`).toISOString();
  const afterLast = new Date(`${cells[41].date}T00:00:00${TZ_OFFSET}`);
  afterLast.setUTCDate(afterLast.getUTCDate() + 1);
  return { cells, startIso, endIso: afterLast.toISOString() };
}
