import { getUpcomingBookingsForDogs } from '@/lib/data';
import { getT, getLocale } from '@/lib/i18n-server';
import { fmtBangkokDate, fmtBangkokRange } from '@/lib/time';

/** Read-only card showing an owner the dog's upcoming (scheduled) sessions.
 *  Renders nothing when there are none. */
export default async function UpcomingSessions({ dogId }: { dogId: string }) {
  const bookings = (await getUpcomingBookingsForDogs([dogId])).filter(
    (b) => b.status === 'scheduled',
  );
  if (bookings.length === 0) return null;

  const t = getT();
  const locale = getLocale();

  return (
    <section className="dark-card">
      <p className="text-sm font-semibold text-brand-cream">📅 {t('sched.ownerUpcoming')}</p>
      <ul className="mt-2 space-y-2">
        {bookings.slice(0, 5).map((b) => (
          <li
            key={b.id}
            className="rounded-xl border border-black/5 bg-brand-bg/50 px-3 py-2"
          >
            <p className="text-sm text-brand-cream">
              {fmtBangkokDate(b.starts_at, locale)} ·{' '}
              {fmtBangkokRange(b.starts_at, b.ends_at, locale)}
            </p>
            {(b.trainer?.display_name || b.location) && (
              <p className="text-xs text-brand-muted">
                {b.trainer?.display_name
                  ? `${t('sched.withTrainer')} ${b.trainer.display_name}`
                  : ''}
                {b.location ? ` · ${b.location}` : ''}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
