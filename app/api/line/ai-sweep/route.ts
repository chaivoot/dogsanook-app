import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { pushLineText, pushLineImage, lineMessagingConfigured } from '@/lib/line-messaging';
import { answerLine, anthropicConfigured, LINE_SIGNATURE, type ChatTurn } from '@/lib/claude';
import type { LineSettings, LineThread, LineMessage } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_PER_RUN = 5;

/** Current hour (0–23) in Bangkok. */
function bangkokHour(): number {
  const h = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  const n = Number(h);
  return n === 24 ? 0 : n; // some environments render midnight as 24
}

function inWindow(h: number, start: number, end: number): boolean {
  if (start === end) return true; // all day
  if (start < end) return h >= start && h < end;
  return h >= start || h < end; // window wraps past midnight
}

export async function GET(request: Request) {
  // Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is set.
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const auth = request.headers.get('authorization');
    if (auth !== `Bearer ${secret}`) {
      return new NextResponse('unauthorized', { status: 401 });
    }
  }

  if (!lineMessagingConfigured() || !anthropicConfigured()) {
    return NextResponse.json({ ok: true, skipped: 'not_configured' });
  }

  const admin = createServiceClient();
  const { data: settings } = await admin
    .from('line_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle<LineSettings>();

  if (!settings || !settings.ai_enabled) {
    return NextResponse.json({ ok: true, skipped: 'ai_off' });
  }
  if (!inWindow(bangkokHour(), settings.active_start_hour, settings.active_end_hour)) {
    return NextResponse.json({ ok: true, skipped: 'outside_window' });
  }

  const cutoff = new Date(Date.now() - settings.delay_minutes * 60_000).toISOString();

  // Threads with a customer message that has waited past the delay and is newer
  // than our last reply (or never answered). Cap per run; the next minute catches up.
  const { data: threads } = await admin
    .from('line_threads')
    .select('*')
    .eq('ai_enabled', true)
    .not('last_inbound_at', 'is', null)
    .lte('last_inbound_at', cutoff)
    .order('last_inbound_at', { ascending: true })
    .limit(30)
    .returns<LineThread[]>();

  const pending = (threads ?? []).filter(
    (t) => !t.last_ai_at || (t.last_inbound_at ?? '') > t.last_ai_at,
  );

  let answered = 0;
  for (const t of pending.slice(0, MAX_PER_RUN)) {
    const { data: msgs } = await admin
      .from('line_messages')
      .select('role, text, created_at')
      .eq('line_user_id', t.line_user_id)
      .order('created_at', { ascending: false })
      .limit(12)
      .returns<Pick<LineMessage, 'role' | 'text' | 'created_at'>[]>();

    const history: ChatTurn[] = (msgs ?? [])
      .reverse()
      .map((m) => ({ role: m.role, text: m.text }));

    const raw = await answerLine(history, settings.system_prompt);
    const now = new Date().toISOString();

    if (raw) {
      // The model emits [[PRICE]] when the customer asks about course fees; we
      // strip it and attach the official price image.
      const wantsPrice = raw.includes('[[PRICE]]');
      const stripped = raw.replace(/\[\[PRICE\]\]/g, '').trim();
      // Append the signature in code so it can never be cut off by max_tokens.
      const text = stripped ? `${stripped}\n\n${LINE_SIGNATURE}` : '';
      let sent = false;
      if (text) sent = (await pushLineText(t.line_user_id, text)) || sent;
      if (wantsPrice) {
        const appUrl = (
          process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://app.dogsanook.com'
        ).replace(/\/$/, '');
        sent = (await pushLineImage(t.line_user_id, `${appUrl}/price-courses.jpg`)) || sent;
      }
      if (sent) {
        const storeText = text || (wantsPrice ? '[ส่งรูปตารางราคา]' : '');
        await admin
          .from('line_messages')
          .insert({ line_user_id: t.line_user_id, role: 'ai', text: storeText });
        answered++;
      }
    }
    // Mark attempted either way, so one inbound triggers at most one AI attempt
    // (prevents repeated Claude calls on a message it won't answer).
    await admin
      .from('line_threads')
      .update({ last_ai_at: now })
      .eq('line_user_id', t.line_user_id);
  }

  return NextResponse.json({ ok: true, pending: pending.length, answered });
}
