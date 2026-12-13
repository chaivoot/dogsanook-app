import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServiceClient } from '@/lib/supabase/service';
import { getCurrentProfile, isStaff } from '@/lib/auth';
import { exchangeCode, decodeJwt } from '@/lib/google';

/**
 * Google OAuth callback. Verifies CSRF, exchanges the code for a refresh token,
 * and saves it against the signed-in trainer's profile (trainer_settings).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || url.origin;
  const back = (q: string) =>
    NextResponse.redirect(`${appUrl}/admin?tab=schedule&${q}`);

  const profile = await getCurrentProfile();
  if (!isStaff(profile) || profile?.status !== 'allowed') {
    return NextResponse.redirect(`${appUrl}/dashboard`);
  }

  const error = url.searchParams.get('error');
  if (error) return back(`gc=error`);

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = cookies().get('g_oauth_state')?.value;
  if (!code || !state || !savedState || savedState !== state) {
    return back('gc=bad_state');
  }

  const tokens = await exchangeCode(appUrl, code);
  if (!tokens.refresh_token) {
    // No refresh token means Google didn't re-consent (already granted before,
    // without offline access). The disconnect→reconnect path forces prompt=consent.
    console.error('[google callback] no refresh_token:', tokens.error, tokens.error_description);
    return back('gc=no_refresh');
  }

  const email =
    (tokens.id_token && (decodeJwt(tokens.id_token).email as string | undefined)) ||
    null;

  const admin = createServiceClient();
  await admin.from('trainer_settings').upsert(
    {
      profile_id: profile!.id,
      google_refresh_token: tokens.refresh_token,
      google_email: email,
      google_connected_at: new Date().toISOString(),
    },
    { onConflict: 'profile_id' },
  );

  const res = back('gc=connected');
  res.cookies.set('g_oauth_state', '', { path: '/', maxAge: 0 });
  return res;
}
