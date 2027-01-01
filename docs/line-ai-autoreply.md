# LINE OA auto-reply (Messaging API + Claude) — setup

When a customer messages the LINE Official Account and **no one replies within N
minutes**, Claude drafts a reply and sends it — but only while the AI is switched
on **and** the current Bangkok time is inside the active window (e.g. 00:00–10:00,
when no staff are watching). During business hours staff reply in the LINE OA app
as usual and the AI stays quiet.

The app code is done. To turn it on you provision a Messaging API channel, set a
few environment variables, and configure it in Admin → LINE chat.

> **Important:** This uses a **Messaging API channel**, which is a *different*
> channel from the **LINE Login** channel used for customer sign-in. They have
> separate Channel IDs and secrets — don't mix them up (that was the cause of an
> earlier login outage).

---

## 1. Create / open the Messaging API channel

1. Go to the [LINE Developers Console](https://developers.line.biz/console/).
2. Under your provider, create (or open) a **Messaging API** channel — this is
   the LINE Official Account's channel.
3. **Messaging API** tab:
   - **Channel access token (long-lived):** issue one → this is `LINE_MESSAGING_TOKEN`.
   - **Webhook URL:** set to `https://app.dogsanook.com/api/line/webhook` and turn
     **Use webhook = ON**. Tap **Verify** (should return success).
   - **Auto-reply messages / Greeting messages:** turn OFF (so they don't collide
     with our replies).
4. **Basic settings** tab:
   - **Channel secret** → this is `LINE_MESSAGING_SECRET` (used to verify webhook
     signatures).
5. **Response settings** (in the LINE Official Account Manager): set the response
   mode to **Chat** so staff can reply manually, and keep **Webhook = ON**.

## 2. Get a Claude (Anthropic) API key

1. Create an API key at <https://console.anthropic.com/> (Console account is
   separate from claude.ai).
2. That key is `ANTHROPIC_API_KEY`.

## 3. Set environment variables (Vercel → Settings → Environment Variables)

```
LINE_MESSAGING_TOKEN=<Messaging API channel access token>
LINE_MESSAGING_SECRET=<Messaging API channel secret>
ANTHROPIC_API_KEY=<Anthropic API key>
# optional — default is claude-opus-5-6:
CLAUDE_MODEL=claude-haiku-5-5
```

- Paste secrets directly in Vercel (never in chat). Watch for stray spaces.
- **Redeploy** after setting them (env changes need a fresh build).
- `CLAUDE_MODEL` is optional. Default **claude-opus-5-6** (highest quality).
  **claude-haiku-5-5** is ~40× cheaper and great for a high-volume support line —
  set it if cost matters.

## 4. Run the migration

Run `supabase/migrations/0025_line_chat.sql` on the Supabase project (SQL editor).
It creates `line_settings`, `line_threads`, and `line_messages`.

## 5. Configure in the app

Admin → **แชท LINE (LINE chat)** tab:

- **Enable AI auto-reply** (master switch).
- **Active window** — e.g. from `00:00` to `10:00`. The AI only replies inside
  this window; outside it, staff handle chats in the LINE OA app.
- **Delay** — how many minutes to wait after the customer's message before the AI
  answers (default 5).
- **AI instructions / persona** — optional; blank uses the built-in Dogsanook
  assistant prompt.
- Per-conversation you can **turn AI off for one person**, or tap **"I've got
  this"** to pause the AI for the current pending message.

## How it works

- LINE sends each inbound message to `/api/line/webhook`; we verify the signature
  and store it.
- A Vercel Cron hits `/api/line/ai-sweep` **every minute** (already in
  `vercel.json`). It finds customer messages that have waited past the delay, and
  — if the AI is on and we're inside the active window — asks Claude for a reply
  and pushes it back via the Messaging API. (The cron is protected by the existing
  `CRON_SECRET`.)

## Known limitation

LINE does **not** send a webhook when a human replies from the LINE OA Manager, so
the app can't detect staff replies. The **active-hours window** is what prevents
the AI from talking over a live human — keep the window to off-hours. For a
specific customer you're handling personally, use the per-conversation AI-off
toggle or "I've got this".

## Per-minute cron & plan

`/api/line/ai-sweep` runs every minute, which needs a Vercel plan that allows
sub-daily crons (Pro/Team). On Hobby, change the schedule in `vercel.json` to
`*/5 * * * *` (5-minute granularity) or use an external every-minute pinger that
sends `Authorization: Bearer <CRON_SECRET>`.
