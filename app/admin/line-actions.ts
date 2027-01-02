'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createServiceClient } from '@/lib/supabase/service';
import { getCurrentProfile, isStaff } from '@/lib/auth';

async function ensureStaff(): Promise<boolean> {
  const p = await getCurrentProfile();
  return isStaff(p) && p?.status === 'allowed';
}

function clampHour(v: unknown, fallback: number, max = 24): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n) : fallback;
}

export async function saveLineSettings(formData: FormData) {
  if (!(await ensureStaff())) return;

  const ai_enabled = formData.get('ai_enabled') === 'on';
  const active_start_hour = clampHour(formData.get('active_start_hour'), 0, 23);
  const active_end_hour = clampHour(formData.get('active_end_hour'), 10, 24);
  const delayRaw = Number(formData.get('delay_minutes'));
  const delay_minutes =
    Number.isFinite(delayRaw) && delayRaw >= 0 && delayRaw <= 120
      ? Math.round(delayRaw)
      : 5; // 0 = answer on the next cron tick (no wait)
  const system_prompt = String(formData.get('system_prompt') ?? '').trim() || null;

  const admin = createServiceClient();
  await admin.from('line_settings').upsert({
    id: 1,
    ai_enabled,
    active_start_hour,
    active_end_hour,
    delay_minutes,
    system_prompt,
    updated_at: new Date().toISOString(),
  });
  revalidatePath('/admin');
  redirect('/admin?tab=line&saved=1');
}

export async function toggleThreadAi(formData: FormData) {
  if (!(await ensureStaff())) return;
  const lineUserId = String(formData.get('lineUserId') ?? '');
  const enabled = formData.get('enabled') === 'true';
  if (!lineUserId) return;
  const admin = createServiceClient();
  await admin
    .from('line_threads')
    .update({ ai_enabled: enabled })
    .eq('line_user_id', lineUserId);
  revalidatePath('/admin');
}

/** "I've got this" — suppress the AI for the current pending message by marking
 *  it as just answered (sets last_ai_at to now). */
export async function markThreadHandled(formData: FormData) {
  if (!(await ensureStaff())) return;
  const lineUserId = String(formData.get('lineUserId') ?? '');
  if (!lineUserId) return;
  const admin = createServiceClient();
  await admin
    .from('line_threads')
    .update({ last_ai_at: new Date().toISOString() })
    .eq('line_user_id', lineUserId);
  revalidatePath('/admin');
}
