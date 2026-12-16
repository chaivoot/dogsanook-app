import Link from 'next/link';
import { getT, getLocale } from '@/lib/i18n-server';
import {
  fmtBangkokRange,
  fmtBangkokTime,
  bangkokToday,
  bangkokDateStr,
  diffMinutes,
  buildMonthGrid,
  monthTitle,
  shiftMonth,
} from '@/lib/time';
import SubmitButton from '@/components/SubmitButton';
import BookingActions from '@/components/admin/BookingActions';
import {
  createBooking,
  updateBooking,
  saveTrainerSettings,
  disconnectGoogle,
} from '@/app/admin/schedule-actions';
import type { BookingWithRefs, Profile, TrainerSettings } from '@/lib/types';
import type { BusyEvent } from '@/lib/google';

type TrainerWithSettings = Profile & { settings: TrainerSettings | null };

const STATUS_TONE: Record<string, string> = {
  scheduled: 'bg-brand-teal/15 text-brand-teal',
  completed: 'bg-brand-green/15 text-brand-green',
  cancelled: 'bg-black/10 text-brand-muted line-through',
  no_show: 'bg-amber-500/15 text-amber-700',
};

// A distinct colour per dog (stable by id), so sessions are easy to tell apart
// on the calendar. No greys. Classes are literal so Tailwind keeps them.
const DOG_COLORS = [
  'bg-teal-600',
  'bg-emerald-600',
  'bg-indigo-500',
  'bg-rose-500',
  'bg-amber-600',
  'bg-sky-600',
  'bg-fuchsia-600',
  'bg-lime-700',
  'bg-orange-600',
  'bg-violet-600',
];

function dogColor(b: BookingWithRefs): string {
  const key = b.dog?.id || b.title || b.id;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return DOG_COLORS[h % DOG_COLORS.length];
}

function chipStateClass(status: string): string {
  if (status === 'cancelled') return 'line-through opacity-60';
  if (status === 'no_show') return 'opacity-70';
  return '';
}

export default function ScheduleManager({
  trainers,
  selected,
  isSelf,
  googleReady,
  dogs,
  bookings,
  googleEvents,
  month,
  selectedDay,
  today,
  gc,
}: {
  trainers: TrainerWithSettings[];
  selected: TrainerWithSettings | null;
  isSelf: boolean;
  googleReady: boolean;
  dogs: { id: string; name: string }[];
  bookings: BookingWithRefs[];
  googleEvents: BusyEvent[];
  month: string; // YYYY-MM
  selectedDay: string; // YYYY-MM-DD
  today: string; // YYYY-MM-DD
  gc?: string;
}) {
  const t = getT();
  const locale = getLocale();

  if (trainers.length === 0) {
    return <p className="text-sm text-brand-muted">{t('sched.noTrainers')}</p>;
  }

  const connected = !!selected?.settings?.google_refresh_token;
  const slotDefault = selected?.settings?.slot_minutes ?? 60;
  const base = `/admin?tab=schedule&trainer=${selected?.id ?? ''}`;

  const gcBanner: { msg: string; ok: boolean } | null = gc
    ? gc === 'connected'
      ? { msg: t('sched.google.connected'), ok: true }
      : gc === 'disconnected'
        ? { msg: t('sched.gc.disconnected'), ok: true }
        : gc === 'not_configured'
          ? { msg: t('sched.google.notConfigured'), ok: false }
          : { msg: t(`sched.gc.${gc}`), ok: false }
    : null;

  // Group bookings + Google events by Bangkok day.
  const grid = buildMonthGrid(month);
  const byDay = new Map<string, BookingWithRefs[]>();
  for (const b of bookings) {
    const d = bangkokDateStr(b.starts_at);
    (byDay.get(d) ?? byDay.set(d, []).get(d)!).push(b);
  }
  const eventsByDay = new Map<string, BusyEvent[]>();
  for (const e of googleEvents) {
    const d = bangkokDateStr(e.start);
    (eventsByDay.get(d) ?? eventsByDay.set(d, []).get(d)!).push(e);
  }
  const dayBookings = (byDay.get(selectedDay) ?? []).sort((a, b) =>
    a.starts_at.localeCompare(b.starts_at),
  );
  const dayEvents = (eventsByDay.get(selectedDay) ?? []).sort((a, b) =>
    a.start.localeCompare(b.start),
  );

  const WD =
    locale === 'en'
      ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
      : ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

  const selectedTitle = new Date(`${selectedDay}T12:00:00Z`).toLocaleDateString(
    locale === 'en' ? 'en-GB' : 'th-TH',
    { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' },
  );

  return (
    <section className="space-y-5">
      {/* Trainer picker */}
      <div className="flex flex-wrap gap-2">
        {trainers.map((tr) => {
          const active = selected?.id === tr.id;
          return (
            <Link
              key={tr.id}
              href={`/admin?tab=schedule&trainer=${tr.id}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'bg-brand-gold text-brand-ink'
                  : 'border border-black/10 text-brand-cream hover:bg-black/5'
              }`}
            >
              {tr.display_name || tr.id.slice(0, 6)}
              {tr.settings?.google_refresh_token ? ' ·🟢' : ''}
            </Link>
          );
        })}
      </div>

      {!selected ? null : (
        <>
          {gcBanner && (
            <p
              className={`rounded-xl border px-4 py-2.5 text-sm ${
                gcBanner.ok
                  ? 'border-brand-green/25 bg-brand-green/10 text-brand-green'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-700'
              }`}
            >
              {gcBanner.msg}
            </p>
          )}

          {/* Google connection */}
          <div className="dark-card">
            {connected ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-brand-green">
                    🟢 {t('sched.google.connected')}
                  </p>
                  {selected.settings?.google_email && (
                    <p className="text-xs text-brand-muted">
                      {t('sched.google.connectedAs')} {selected.settings.google_email}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {isSelf && googleReady && (
                    <Link href="/api/google/connect" className="btn-outline text-sm">
                      {t('sched.google.reconnect')}
                    </Link>
                  )}
                  <form action={disconnectGoogle}>
                    <input type="hidden" name="profileId" value={selected.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-red-500/40 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-500/10"
                    >
                      {t('sched.google.disconnect')}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-brand-cream">
                  {t('sched.google.notConnected')}
                </p>
                <p className="text-xs text-brand-muted">{t('sched.google.syncNote')}</p>
                {!googleReady ? (
                  <p className="text-xs text-amber-700">{t('sched.google.notConfigured')}</p>
                ) : isSelf ? (
                  <Link href="/api/google/connect" className="btn-gold mt-1 inline-block text-sm">
                    {t('sched.google.connect')}
                  </Link>
                ) : (
                  <p className="text-xs text-amber-700">{t('sched.google.onlySelf')}</p>
                )}
              </div>
            )}
          </div>

          {/* Month calendar */}
          <div className="dark-card">
            <div className="mb-3 flex items-center justify-between">
              <Link
                href={`${base}&month=${shiftMonth(month, -1)}`}
                className="rounded-full px-3 py-1 text-brand-cream hover:bg-black/5"
                aria-label="previous month"
              >
                ‹
              </Link>
              <p className="text-sm font-bold text-brand-cream">{monthTitle(month, locale)}</p>
              <Link
                href={`${base}&month=${shiftMonth(month, 1)}`}
                className="rounded-full px-3 py-1 text-brand-cream hover:bg-black/5"
                aria-label="next month"
              >
                ›
              </Link>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WD.map((w, i) => (
                <div key={i} className="pb-1 text-[11px] font-medium text-brand-muted">
                  {w}
                </div>
              ))}
              {grid.cells.map((c) => {
                const dayB = (byDay.get(c.date) ?? [])
                  .slice()
                  .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
                const dayE = (eventsByDay.get(c.date) ?? [])
                  .slice()
                  .sort((a, b) => a.start.localeCompare(b.start));
                const shownB = dayB.slice(0, 3);
                const shownE = dayE.slice(0, Math.max(0, 3 - shownB.length));
                const overflow =
                  dayB.length - shownB.length + (dayE.length - shownE.length);
                const isSel = c.date === selectedDay;
                const isToday = c.date === today;
                return (
                  <Link
                    key={c.date}
                    href={`${base}&month=${month}&day=${c.date}`}
                    className={`flex min-h-[64px] flex-col rounded-lg p-0.5 text-left transition ${
                      isSel ? 'bg-brand-gold/20 ring-1 ring-brand-gold' : 'hover:bg-black/5'
                    } ${c.inMonth ? '' : 'opacity-40'}`}
                  >
                    <span
                      className={`mb-0.5 flex h-4 w-4 items-center justify-center self-start rounded-full text-[11px] ${
                        isToday ? 'bg-brand-teal font-bold text-white' : 'text-brand-cream'
                      }`}
                    >
                      {c.day}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      {shownB.map((b) => (
                        <span
                          key={b.id}
                          className={`truncate rounded px-1 py-[1px] text-[9px] leading-tight text-white ${dogColor(b)} ${chipStateClass(b.status)}`}
                        >
                          {fmtBangkokTime(b.starts_at, locale)}{' '}
                          {b.dog?.name || b.title || '—'}
                        </span>
                      ))}
                      {shownE.map((e) => (
                        <span
                          key={e.id}
                          className="truncate rounded border border-brand-mutedInk/50 px-1 py-[1px] text-[9px] leading-tight text-brand-mutedInk"
                        >
                          {e.allDay ? '📅' : fmtBangkokTime(e.start, locale)}{' '}
                          {e.summary || '—'}
                        </span>
                      ))}
                      {overflow > 0 && (
                        <span className="px-1 text-[9px] text-brand-muted">+{overflow}</span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Selected-day detail */}
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-brand-goldText">
              {selectedDay === today ? `${t('sched.today')} · ${selectedTitle}` : selectedTitle}
            </h3>
            {dayBookings.length === 0 ? (
              <p className="text-sm text-brand-muted">{t('sched.noneDay')}</p>
            ) : (
              dayBookings.map((b) => (
                <div key={b.id} className="dark-card">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-cream">
                        <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${dogColor(b)}`} />
                        {fmtBangkokRange(b.starts_at, b.ends_at, locale)}
                      </p>
                      <p className="text-sm text-brand-muted">
                        {b.title || b.dog?.name || t('sched.noDog')}
                        {b.location ? ` · ${b.location}` : ''}
                      </p>
                      {b.note && <p className="mt-1 text-xs text-brand-muted">{b.note}</p>}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_TONE[b.status] ?? ''}`}
                      >
                        {t(`sched.status.${b.status}`)}
                      </span>
                      {b.google_event_id && (
                        <span className="text-[10px] text-brand-green">{t('sched.syncedBadge')}</span>
                      )}
                    </div>
                  </div>
                  <BookingActions bookingId={b.id} status={b.status} />

                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-medium text-brand-goldText">
                      {t('sched.edit')}
                    </summary>
                    <form action={updateBooking} className="mt-2 space-y-2">
                      <input type="hidden" name="bookingId" value={b.id} />
                      <div>
                        <label className="label">{t('sched.dog')}</label>
                        <select name="dogId" defaultValue={b.dog?.id ?? ''} className="input">
                          <option value="">{t('sched.noDog')}</option>
                          {dogs.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="label">{t('sched.date')}</label>
                          <input
                            type="date"
                            name="date"
                            required
                            defaultValue={bangkokDateStr(b.starts_at)}
                            className="input"
                          />
                        </div>
                        <div>
                          <label className="label">{t('sched.time')}</label>
                          <input
                            type="time"
                            name="time"
                            required
                            defaultValue={fmtBangkokTime(b.starts_at, 'en')}
                            className="input"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="label">{t('sched.duration')}</label>
                          <input
                            type="number"
                            name="duration"
                            min={15}
                            max={480}
                            step={15}
                            defaultValue={diffMinutes(b.starts_at, b.ends_at)}
                            className="input"
                          />
                        </div>
                        <div>
                          <label className="label">{t('sched.location')}</label>
                          <input
                            name="location"
                            defaultValue={b.location ?? ''}
                            className="input"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="label">{t('sched.title')}</label>
                        <input name="title" defaultValue={b.title ?? ''} className="input" />
                      </div>
                      <div>
                        <label className="label">{t('sched.note')}</label>
                        <textarea
                          name="note"
                          rows={2}
                          defaultValue={b.note ?? ''}
                          className="input"
                        />
                      </div>
                      <SubmitButton pendingText={t('sched.saving')}>
                        {t('sched.save')}
                      </SubmitButton>
                    </form>
                  </details>
                </div>
              ))
            )}

            {connected && dayEvents.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-brand-muted">{t('sched.googleBusy')}</p>
                {dayEvents.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-black/5 bg-brand-bgSoft px-3 py-2 text-xs text-brand-muted"
                  >
                    <span className="text-brand-cream">
                      {e.allDay
                        ? t('sched.allDay')
                        : `${fmtBangkokTime(e.start, locale)}–${fmtBangkokTime(e.end, locale)}`}
                    </span>{' '}
                    · {e.summary || '—'}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* New booking */}
          <form action={createBooking} className="dark-card space-y-3">
            <input type="hidden" name="trainerId" value={selected.id} />
            <p className="text-sm font-semibold text-brand-cream">{t('sched.new')}</p>

            <div>
              <label className="label">{t('sched.dog')}</label>
              <select name="dogId" defaultValue="" className="input">
                <option value="">{t('sched.noDog')}</option>
                {dogs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="label">{t('sched.date')}</label>
                <input
                  type="date"
                  name="date"
                  required
                  defaultValue={selectedDay >= today ? selectedDay : bangkokToday()}
                  min={bangkokToday()}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('sched.time')}</label>
                <input type="time" name="time" required defaultValue="10:00" className="input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">{t('sched.duration')}</label>
                <input
                  type="number"
                  name="duration"
                  min={15}
                  max={480}
                  step={15}
                  defaultValue={slotDefault}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('sched.location')}</label>
                <input name="location" className="input" placeholder={t('sched.location.ph')} />
              </div>
            </div>

            <div>
              <label className="label">{t('sched.title')}</label>
              <input name="title" className="input" placeholder={t('sched.title.ph')} />
            </div>
            <div>
              <label className="label">{t('sched.note')}</label>
              <textarea name="note" rows={2} className="input" />
            </div>

            <SubmitButton pendingText={t('sched.creating')}>{t('sched.create')}</SubmitButton>
          </form>

          {/* Trainer settings */}
          <details className="dark-card">
            <summary className="cursor-pointer text-sm font-semibold text-brand-goldText">
              {t('sched.settings')}
            </summary>
            <form action={saveTrainerSettings} className="mt-3 space-y-3">
              <input type="hidden" name="profileId" value={selected.id} />
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="bookable"
                  defaultChecked={selected.settings?.bookable ?? true}
                />
                <span className="text-sm text-brand-cream">{t('sched.bookable')}</span>
              </label>
              <div>
                <label className="label">{t('sched.slotMinutes')}</label>
                <input
                  type="number"
                  name="slot_minutes"
                  min={15}
                  max={480}
                  step={15}
                  defaultValue={slotDefault}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('sched.calendarId')}</label>
                <input
                  name="google_calendar_id"
                  defaultValue={selected.settings?.google_calendar_id ?? 'primary'}
                  className="input"
                />
              </div>
              <SubmitButton pendingText={t('sched.saving')}>{t('sched.save')}</SubmitButton>
            </form>
          </details>
        </>
      )}
    </section>
  );
}
