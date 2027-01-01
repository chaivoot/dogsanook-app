import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { verifyLineSignature, getLineProfile } from '@/lib/line-messaging';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface LineEvent {
  type: string;
  source?: { userId?: string };
  message?: { type?: string; text?: string };
}

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get('x-line-signature');

  if (!verifyLineSignature(raw, signature)) {
    return new NextResponse('bad signature', { status: 401 });
  }

  let events: LineEvent[] = [];
  try {
    events = (JSON.parse(raw).events ?? []) as LineEvent[];
  } catch {
    return NextResponse.json({ ok: true });
  }

  const admin = createServiceClient();
  const now = new Date().toISOString();

  for (const ev of events) {
    const userId = ev.source?.userId;
    if (!userId) continue;

    // Only text messages drive the auto-reply.
    if (ev.type !== 'message' || ev.message?.type !== 'text') continue;
    const text = (ev.message.text ?? '').trim();
    if (!text) continue;

    const { data: existing } = await admin
      .from('line_threads')
      .select('line_user_id, display_name')
      .eq('line_user_id', userId)
      .maybeSingle();

    if (!existing) {
      const prof = await getLineProfile(userId);
      await admin.from('line_threads').insert({
        line_user_id: userId,
        display_name: prof.displayName,
        picture_url: prof.pictureUrl,
        last_inbound_at: now,
        last_text: text,
      });
    } else {
      await admin
        .from('line_threads')
        .update({ last_inbound_at: now, last_text: text, updated_at: now })
        .eq('line_user_id', userId);
    }

    await admin
      .from('line_messages')
      .insert({ line_user_id: userId, role: 'user', text });
  }

  // Always 200 so LINE doesn't retry.
  return NextResponse.json({ ok: true });
}

// LINE's "Verify" button sends a GET/empty check in some flows.
export async function GET() {
  return NextResponse.json({ ok: true });
}
