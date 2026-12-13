# Google Calendar sync — setup

The trainer schedule can sync two ways with each trainer's Google Calendar:

- **App → Google:** booking a session in the app creates an event on the
  trainer's calendar (and removing/cancelling it deletes that event).
- **Google → App:** the trainer's existing events are shown in the schedule so
  staff don't double-book.

Each trainer connects **their own** Google account once (they log in to the app
as themselves and tap **Connect Google Calendar** in Admin → Schedule).

The app code is done. To turn the integration on you only need to create a
Google OAuth client and set two environment variables. Until then, the schedule
works fully — it just won't sync to Google.

---

## 1. Create a Google Cloud project

1. Go to <https://console.cloud.google.com/> and create a project (e.g.
   "dogsanook-app").
2. **APIs & Services → Library →** search **Google Calendar API** → **Enable**.

## 2. Configure the OAuth consent screen

1. **APIs & Services → OAuth consent screen.**
2. User type: **External**. Fill in app name ("หมาสนุก"), support email, and a
   developer contact email. Save.
3. **Scopes:** add `.../auth/calendar.events` (that's the only scope the app
   requests, alongside the default `openid`/`email`).
4. **Test users:** while the app is in "Testing", add each trainer's Google
   address (e.g. ครูวุฒิ's Gmail) as a test user — otherwise Google blocks their
   sign-in. (Publishing the app removes this limit; for a handful of trainers,
   staying in Testing and listing them is fine.)

## 3. Create the OAuth client ID

1. **APIs & Services → Credentials → Create credentials → OAuth client ID.**
2. Application type: **Web application**.
3. **Authorized redirect URIs** — add both:
   - `https://app.dogsanook.com/api/google/callback`
   - `http://localhost:3000/api/google/callback` (for local dev, optional)
   - If `NEXT_PUBLIC_APP_URL` is a different domain, use `<that domain>/api/google/callback`.
4. Create. Copy the **Client ID** and **Client secret**.

## 4. Set the environment variables

Set these wherever the app runs (Vercel → Project → Settings → Environment
Variables, and in `.env.local` for dev):

```
GOOGLE_CLIENT_ID=<the client id>
GOOGLE_CLIENT_SECRET=<the client secret>
```

Redeploy. The redirect URI is derived from `NEXT_PUBLIC_APP_URL`, so make sure
that matches the domain you registered in step 3.

## 5. Connect a trainer

1. The trainer logs in to the app (LINE) with their own account.
2. Admin → **ตารางฝึก (Schedule)** → pick themselves → **Connect Google
   Calendar** → approve every prompt (approve the calendar access, don't untick
   it).
3. Done — new bookings for that trainer now appear on their Google Calendar, and
   their Google events show up in the schedule.

> A trainer can only connect their **own** Google account (the app saves the
> token against whoever is logged in). An admin can't connect on a trainer's
> behalf; the trainer logs in once and connects themselves.

## Notes

- **Scope is minimal:** `calendar.events` lets the app read and write *events*
  only — it can't see the trainer's other calendars' settings or contacts.
- **Disconnect** any time from the same screen; it clears the stored token (it
  does not delete past events already written to Google).
- The refresh token is stored in `trainer_settings.google_refresh_token`
  (service-role access only). If you later want it encrypted at rest, that's a
  good follow-up.
- All times are handled in **Asia/Bangkok** (no DST).

## Don't forget the migration

Run `supabase/migrations/0024_trainer_schedule.sql` on the Supabase project
(SQL editor) before using the schedule — it creates `trainer_settings`,
`trainer_availability`, and `bookings`.
