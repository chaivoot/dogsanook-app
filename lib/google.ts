// Google Calendar two-way sync, per trainer.
//
// We own the OAuth flow ourselves (app/api/google/*), the same way we own LINE
// login — Supabase is only our database. Each trainer connects their own Google
// account once; we store a refresh token and use it to:
//   • read their upcoming events (so staff don't double-book), and
//   • create/update/delete an event when a session is booked/changed here.
//
// Scope: calendar.events — enough to list events on, and manage events in, the
// calendars the trainer can access. (We use events.list instead of freeBusy so
// this single, least-scary scope is all the consent screen asks for.)

import { TZ, TZ_OFFSET } from '@/lib/time';

export const GOOGLE_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const CAL_BASE = 'https://www.googleapis.com/calendar/v3';

export interface GoogleTrainer {
  google_refresh_token: string | null;
  google_calendar_id: string;
}

export interface BusyEvent {
  id: string;
  summary: string | null;
  start: string; // ISO (UTC)
  end: string; // ISO (UTC)
  allDay?: boolean;
}

export function googleConfigured(): boolean {
  return (
    !!process.env.GOOGLE_CLIENT_ID?.trim() &&
    !!process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function googleRedirectUri(appUrl: string): string {
  return `${appUrl.replace(/\/$/, '')}/api/google/callback`;
}

/** Build the Google consent URL. access_type=offline + prompt=consent so we
 *  reliably receive a refresh token. */
export function googleAuthUrl(appUrl: string, state: string): string {
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID!.trim());
  u.searchParams.set('redirect_uri', googleRedirectUri(appUrl));
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('scope', `openid email ${GOOGLE_SCOPE}`);
  u.searchParams.set('access_type', 'offline');
  u.searchParams.set('prompt', 'consent');
  u.searchParams.set('include_granted_scopes', 'true');
  u.searchParams.set('state', state);
  return u.toString();
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  id_token?: string;
  error?: string;
  error_description?: string;
}

/** Exchange an authorization code for tokens (contains the refresh token). */
export async function exchangeCode(
  appUrl: string,
  code: string,
): Promise<TokenResponse> {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      redirect_uri: googleRedirectUri(appUrl),
      grant_type: 'authorization_code',
    }),
  });
  return (await res.json()) as TokenResponse;
}

// Short-lived access tokens, cached in-memory per refresh token so we don't
// re-mint on every call within a request burst.
const accessCache = new Map<string, { token: string; exp: number }>();

async function accessTokenFor(refreshToken: string): Promise<string | null> {
  const cached = accessCache.get(refreshToken);
  if (cached && cached.exp > Date.now() + 30_000) return cached.token;

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    console.error('[google] token refresh failed:', await res.text());
    return null;
  }
  const json = (await res.json()) as TokenResponse;
  if (!json.access_token) return null;
  accessCache.set(refreshToken, {
    token: json.access_token,
    exp: Date.now() + (json.expires_in ?? 3600) * 1000,
  });
  return json.access_token;
}

/** Decode a JWT payload without verifying (came from Google over TLS). */
export function decodeJwt(token: string): Record<string, unknown> {
  const part = token.split('.')[1] ?? '';
  let s = part.replace(/-/g, '+').replace(/_/g, '/');
  s += '='.repeat(s.length % 4 ? 4 - (s.length % 4) : 0);
  try {
    return JSON.parse(
      decodeURIComponent(
        atob(s)
          .split('')
          .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
          .join(''),
      ),
    );
  } catch {
    return {};
  }
}

/** List timed events on the trainer's calendar in [timeMin, timeMax). Used to
 *  show existing commitments so staff avoid double-booking. Returns [] on any
 *  failure (sync is best-effort; never blocks the UI). */
export async function listEvents(
  trainer: GoogleTrainer,
  timeMinIso: string,
  timeMaxIso: string,
): Promise<BusyEvent[]> {
  if (!trainer.google_refresh_token || !googleConfigured()) return [];
  const access = await accessTokenFor(trainer.google_refresh_token);
  if (!access) return [];

  const u = new URL(
    `${CAL_BASE}/calendars/${encodeURIComponent(trainer.google_calendar_id)}/events`,
  );
  u.searchParams.set('timeMin', timeMinIso);
  u.searchParams.set('timeMax', timeMaxIso);
  u.searchParams.set('singleEvents', 'true');
  u.searchParams.set('orderBy', 'startTime');
  u.searchParams.set('maxResults', '50');

  const res = await fetch(u.toString(), {
    headers: { Authorization: `Bearer ${access}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    console.error('[google] events.list failed:', await res.text());
    return [];
  }
  const json = (await res.json()) as {
    items?: {
      id: string;
      summary?: string;
      status?: string;
      start?: { dateTime?: string; date?: string };
      end?: { dateTime?: string; date?: string };
    }[];
  };
  return (json.items ?? [])
    .filter((e) => e.status !== 'cancelled' && (e.start?.dateTime || e.start?.date))
    .map((e) => {
      const allDay = !e.start?.dateTime;
      const startRaw = e.start?.dateTime ?? `${e.start!.date}T00:00:00${TZ_OFFSET}`;
      const endRaw =
        e.end?.dateTime ?? `${e.end?.date ?? e.start!.date}T00:00:00${TZ_OFFSET}`;
      return {
        id: e.id,
        summary: e.summary ?? null,
        start: new Date(startRaw).toISOString(),
        end: new Date(endRaw).toISOString(),
        allDay,
      };
    });
}

interface EventInput {
  summary: string;
  description?: string;
  location?: string;
  startIso: string;
  endIso: string;
}

function eventBody(e: EventInput) {
  return {
    summary: e.summary,
    description: e.description || undefined,
    location: e.location || undefined,
    start: { dateTime: e.startIso, timeZone: TZ },
    end: { dateTime: e.endIso, timeZone: TZ },
    extendedProperties: { private: { dogsanook: '1' } },
  };
}

/** Create a calendar event; returns its id, or null if sync is unavailable. */
export async function insertEvent(
  trainer: GoogleTrainer,
  e: EventInput,
): Promise<string | null> {
  if (!trainer.google_refresh_token || !googleConfigured()) return null;
  const access = await accessTokenFor(trainer.google_refresh_token);
  if (!access) return null;

  const res = await fetch(
    `${CAL_BASE}/calendars/${encodeURIComponent(trainer.google_calendar_id)}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventBody(e)),
    },
  );
  if (!res.ok) {
    console.error('[google] events.insert failed:', await res.text());
    return null;
  }
  const json = (await res.json()) as { id?: string };
  return json.id ?? null;
}

/** Update an existing event in place. Best-effort. */
export async function patchEvent(
  trainer: GoogleTrainer,
  eventId: string,
  e: EventInput,
): Promise<void> {
  if (!trainer.google_refresh_token || !googleConfigured()) return;
  const access = await accessTokenFor(trainer.google_refresh_token);
  if (!access) return;
  const res = await fetch(
    `${CAL_BASE}/calendars/${encodeURIComponent(trainer.google_calendar_id)}/events/${encodeURIComponent(eventId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(eventBody(e)),
    },
  );
  if (!res.ok) console.error('[google] events.patch failed:', await res.text());
}

/** Delete an event (when a booking is cancelled). Best-effort. */
export async function deleteEvent(
  trainer: GoogleTrainer,
  eventId: string,
): Promise<void> {
  if (!trainer.google_refresh_token || !googleConfigured()) return;
  const access = await accessTokenFor(trainer.google_refresh_token);
  if (!access) return;
  const res = await fetch(
    `${CAL_BASE}/calendars/${encodeURIComponent(trainer.google_calendar_id)}/events/${encodeURIComponent(eventId)}`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${access}` } },
  );
  // 410 = already deleted; treat as success.
  if (!res.ok && res.status !== 410) {
    console.error('[google] events.delete failed:', await res.text());
  }
}
