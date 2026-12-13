'use client';

import { useT } from '@/components/LangProvider';
import { setBookingStatus, cancelBooking, deleteBooking } from '@/app/admin/schedule-actions';

/**
 * Row actions for one booking. Complete / no-show are one-tap; cancel and
 * delete confirm first (cancel also removes the mirrored Google event).
 */
export default function BookingActions({
  bookingId,
  status,
}: {
  bookingId: string;
  status: string;
}) {
  const t = useT();
  const confirmSubmit = (msg: string) => (e: React.FormEvent<HTMLFormElement>) => {
    if (!window.confirm(msg)) e.preventDefault();
  };

  return (
    <div className="mt-2 flex flex-wrap gap-2 text-xs">
      {status !== 'completed' && (
        <form action={setBookingStatus}>
          <input type="hidden" name="bookingId" value={bookingId} />
          <input type="hidden" name="status" value="completed" />
          <button type="submit" className="rounded-full border border-brand-green/40 px-3 py-1 font-medium text-brand-green hover:bg-brand-green/10">
            {t('sched.complete')}
          </button>
        </form>
      )}
      {status !== 'no_show' && status !== 'cancelled' && (
        <form action={setBookingStatus}>
          <input type="hidden" name="bookingId" value={bookingId} />
          <input type="hidden" name="status" value="no_show" />
          <button type="submit" className="rounded-full border border-black/15 px-3 py-1 font-medium text-brand-muted hover:bg-black/5">
            {t('sched.noShow')}
          </button>
        </form>
      )}
      {(status === 'completed' || status === 'no_show') && (
        <form action={setBookingStatus}>
          <input type="hidden" name="bookingId" value={bookingId} />
          <input type="hidden" name="status" value="scheduled" />
          <button type="submit" className="rounded-full border border-black/15 px-3 py-1 font-medium text-brand-muted hover:bg-black/5">
            {t('sched.reopen')}
          </button>
        </form>
      )}
      {status !== 'cancelled' && (
        <form action={cancelBooking} onSubmit={confirmSubmit(t('sched.cancel') + '?')}>
          <input type="hidden" name="bookingId" value={bookingId} />
          <button type="submit" className="rounded-full border border-amber-500/40 px-3 py-1 font-medium text-amber-700 hover:bg-amber-500/10">
            {t('sched.cancel')}
          </button>
        </form>
      )}
      <form action={deleteBooking} onSubmit={confirmSubmit(t('sched.delete') + '?')}>
        <input type="hidden" name="bookingId" value={bookingId} />
        <button type="submit" className="rounded-full border border-red-500/40 px-3 py-1 font-medium text-red-600 hover:bg-red-500/10">
          {t('sched.delete')}
        </button>
      </form>
    </div>
  );
}
