import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getCurrentProfile, isStaff } from '@/lib/auth';
import { googleAuthUrl, googleConfigured } from '@/lib/google';

/**
 * Starts the Google Calendar OAuth flow for the signed-in trainer. The trainer
 * connects their OWN Google account; the callback stores the refresh token
 * against their profile. Staff-only.
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || origin;

  const profile = await getCurrentProfile();
  if (!isStaff(profile) || profile?.status !== 'allowed') {
    return NextResponse.redirect(`${appUrl}/dashboard`);
  }
  if (!googleConfigured()) {
    return NextResponse.redirect(`${appUrl}/admin?tab=schedule&gc=not_configured`);
  }

  const state = randomUUID();
  const res = NextResponse.redirect(googleAuthUrl(appUrl, state));
  res.cookies.set('g_oauth_state', state, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  return res;
}
