'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/service';
import { getCurrentProfile, isStaff } from '@/lib/auth';
import { getTrainerSettings, getBookingById } from '@/lib/data';
import { bangkokToUtcISO, addMinutesISO, diffMinutes, bangkokDateStr } from '@/lib/time';
import { insertEvent, deleteEvent, patchEvent } from '@/lib/google';
import type { BookingStatus, TrainerSettings } from '@/lib/types';

async function staff() {
  const me = await getCurrentProfile();
  return isStaff(me) && me?.status === 'allowed' ? me : null;
}

/** Google event summary for a session (falls back to a generic label). */
function eventSummary(dogName: string | null, title: string | null): string {
  if (title) return title;
  return dogName ? `ฝึก: ${dogName}` : 'ฝึกสุนัข (หมาสนุก)';
}

async function dogName(dogId: string | null): Promise<string | null> {
  if (!dogId) return null;
  const admin = createServiceClient();
  const { data } = await admin.from('dogs').select('name').eq('id', dogId).maybeSingle();
  return (data?.name as string | undefined) ?? null;
}

// --- Trainer settings + Google connection -----------------------------------

export async function saveTrainerSettings(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const profileId = String(formData.get('profileId') ?? me.id);
  // Only edit your own settings, unless you're an admin.
  if (profileId !== me.id && me.role !== 'admin') return;

  const bookable = formData.get('bookable') === 'on';
  const slotRaw = Number(formData.get('slot_minutes'));
  const slotMinutes =
    Number.isFinite(slotRaw) && slotRaw >= 15 && slotRaw <= 480 ? Math.round(slotRaw) : 60;
  const calId = String(formData.get('google_calendar_id') ?? '').trim() || 'primary';

  const admin = createServiceClient();
  await admin.from('trainer_settings').upsert(
    {
      profile_id: profileId,
      bookable,
      slot_minutes: slotMinutes,
      google_calendar_id: calId,
    },
    { onConflict: 'profile_id' },
  );
  revalidatePath('/admin');
  redirect(`/admin?tab=schedule&trainer=${profileId}&saved=1`);
}

export async function disconnectGoogle(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const profileId = String(formData.get('profileId') ?? me.id);
  if (profileId !== me.id && me.role !== 'admin') return;

  const admin = createServiceClient();
  await admin
    .from('trainer_settings')
    .update({ google_refresh_token: null, google_email: null, google_connected_at: null })
    .eq('profile_id', profileId);
  revalidatePath('/admin');
  redirect(`/admin?tab=schedule&trainer=${profileId}&gc=disconnected`);
}

// --- Bookings ----------------------------------------------------------------

export async function createBooking(formData: FormData) {
  const me = await staff();
  if (!me) return;

  const trainerId = String(formData.get('trainerId') ?? '').trim();
  if (!trainerId) return;
  const dogId = String(formData.get('dogId') ?? '').trim() || null;
  const date = String(formData.get('date') ?? '').trim();
  const time = String(formData.get('time') ?? '').trim();
  const startsAt = bangkokToUtcISO(date, time);
  if (!startsAt) return;

  const durRaw = Number(formData.get('duration'));
  const duration =
    Number.isFinite(durRaw) && durRaw >= 15 && durRaw <= 480 ? Math.round(durRaw) : 60;
  const endsAt = addMinutesISO(startsAt, duration);

  const title = String(formData.get('title') ?? '').trim() || null;
  const note = String(formData.get('note') ?? '').trim() || null;
  const location = String(formData.get('location') ?? '').trim() || null;

  const admin = createServiceClient();
  const { data: created, error } = await admin
    .from('bookings')
    .insert({
      trainer_id: trainerId,
      dog_id: dogId,
      starts_at: startsAt,
      ends_at: endsAt,
      title,
      note,
      location,
      created_by: me.id,
    })
    .select('id')
    .single();
  if (error || !created) {
    console.error('[createBooking] insert failed:', error);
    redirect(`/admin?tab=schedule&trainer=${trainerId}&bookerr=1`);
  }

  // Mirror to the trainer's Google Calendar (best-effort; never blocks booking).
  const settings = await getTrainerSettings(trainerId);
  if (settings?.google_refresh_token) {
    const name = await dogName(dogId);
    const eventId = await insertEvent(settings as TrainerSettings, {
      summary: eventSummary(name, title),
      description: note ?? undefined,
      location: location ?? undefined,
      startIso: startsAt,
      endIso: endsAt,
    });
    if (eventId) {
      await admin.from('bookings').update({ google_event_id: eventId }).eq('id', created.id);
    }
  }

  revalidatePath('/admin');
  redirect(`/admin?tab=schedule&trainer=${trainerId}&booked=1`);
}

export async function updateBooking(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const id = String(formData.get('bookingId') ?? '');
  const existing = await getBookingById(id);
  if (!existing) return;

  const dogId = String(formData.get('dogId') ?? '').trim() || null;
  const date = String(formData.get('date') ?? '').trim();
  const time = String(formData.get('time') ?? '').trim();
  const startsAt = bangkokToUtcISO(date, time);
  if (!startsAt) {
    redirect(`/admin?tab=schedule&trainer=${existing.trainer_id}&bookerr=1`);
  }

  const durRaw = Number(formData.get('duration'));
  const duration =
    Number.isFinite(durRaw) && durRaw >= 15 && durRaw <= 480
      ? Math.round(durRaw)
      : diffMinutes(existing.starts_at, existing.ends_at) || 60;
  const endsAt = addMinutesISO(startsAt, duration);

  const title = String(formData.get('title') ?? '').trim() || null;
  const note = String(formData.get('note') ?? '').trim() || null;
  const location = String(formData.get('location') ?? '').trim() || null;

  const admin = createServiceClient();
  await admin
    .from('bookings')
    .update({
      dog_id: dogId,
      starts_at: startsAt,
      ends_at: endsAt,
      title,
      note,
      location,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  // Keep the mirrored Google event in sync.
  const settings = await getTrainerSettings(existing.trainer_id);
  if (settings?.google_refresh_token) {
    const name = await dogName(dogId);
    const payload = {
      summary: eventSummary(name, title),
      description: note ?? undefined,
      location: location ?? undefined,
      startIso: startsAt,
      endIso: endsAt,
    };
    if (existing.google_event_id) {
      await patchEvent(settings as TrainerSettings, existing.google_event_id, payload);
    } else {
      const eventId = await insertEvent(settings as TrainerSettings, payload);
      if (eventId) await admin.from('bookings').update({ google_event_id: eventId }).eq('id', id);
    }
  }

  revalidatePath('/admin');
  const day = bangkokDateStr(startsAt);
  redirect(
    `/admin?tab=schedule&trainer=${existing.trainer_id}&month=${day.slice(0, 7)}&day=${day}&saved=1`,
  );
}

export async function setBookingStatus(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const id = String(formData.get('bookingId') ?? '');
  const status = String(formData.get('status') ?? '') as BookingStatus;
  if (!['scheduled', 'completed', 'no_show'].includes(status)) return;

  const admin = createServiceClient();
  await admin
    .from('bookings')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  revalidatePath('/admin');
}

export async function cancelBooking(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const id = String(formData.get('bookingId') ?? '');
  const booking = await getBookingById(id);
  if (!booking) return;

  const admin = createServiceClient();
  await admin
    .from('bookings')
    .update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('id', id);

  // Remove the mirrored Google event.
  if (booking.google_event_id) {
    const settings = await getTrainerSettings(booking.trainer_id);
    if (settings?.google_refresh_token) {
      await deleteEvent(settings as TrainerSettings, booking.google_event_id);
      await admin.from('bookings').update({ google_event_id: null }).eq('id', id);
    }
  }
  revalidatePath('/admin');
}

export async function deleteBooking(formData: FormData) {
  const me = await staff();
  if (!me) return;
  const id = String(formData.get('bookingId') ?? '');
  const booking = await getBookingById(id);
  if (!booking) return;

  if (booking.google_event_id) {
    const settings = await getTrainerSettings(booking.trainer_id);
    if (settings?.google_refresh_token) {
      await deleteEvent(settings as TrainerSettings, booking.google_event_id);
    }
  }
  const admin = createServiceClient();
  await admin.from('bookings').delete().eq('id', id);
  revalidatePath('/admin');
}
