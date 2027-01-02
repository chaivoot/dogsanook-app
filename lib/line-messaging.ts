import crypto from 'crypto';

// LINE Messaging API helpers. Uses the *Messaging API* channel's credentials,
// which are DIFFERENT from the LINE Login channel used for sign-in:
//   LINE_MESSAGING_TOKEN  — long-lived channel access token (to send messages)
//   LINE_MESSAGING_SECRET — the Messaging API channel secret (to verify webhooks)

const API = 'https://api.line.me/v2/bot';

export function lineMessagingConfigured(): boolean {
  return (
    !!process.env.LINE_MESSAGING_TOKEN?.trim() &&
    !!process.env.LINE_MESSAGING_SECRET?.trim()
  );
}

/** Verify the X-Line-Signature header against the raw request body. */
export function verifyLineSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.LINE_MESSAGING_SECRET?.trim();
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('base64');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

function authHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${process.env.LINE_MESSAGING_TOKEN!.trim()}`,
    'Content-Type': 'application/json',
  };
}

/** Push a text message to a LINE user. Best-effort; returns ok/false. */
export async function pushLineText(to: string, text: string): Promise<boolean> {
  if (!lineMessagingConfigured()) return false;
  try {
    const res = await fetch(`${API}/message/push`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ to, messages: [{ type: 'text', text }] }),
    });
    if (!res.ok) {
      console.error('[line push] failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error('[line push] error:', e);
    return false;
  }
}

/** Push an image message (originalContentUrl/previewImageUrl must be public https). */
export async function pushLineImage(
  to: string,
  imageUrl: string,
  previewUrl?: string,
): Promise<boolean> {
  if (!lineMessagingConfigured()) return false;
  try {
    const res = await fetch(`${API}/message/push`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        to,
        messages: [
          {
            type: 'image',
            originalContentUrl: imageUrl,
            previewImageUrl: previewUrl || imageUrl,
          },
        ],
      }),
    });
    if (!res.ok) {
      console.error('[line push image] failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error('[line push image] error:', e);
    return false;
  }
}

/** Reply using a short-lived reply token (used within the webhook). */
export async function replyLineText(replyToken: string, text: string): Promise<boolean> {
  if (!lineMessagingConfigured()) return false;
  try {
    const res = await fetch(`${API}/message/reply`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ replyToken, messages: [{ type: 'text', text }] }),
    });
    if (!res.ok) {
      console.error('[line reply] failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error('[line reply] error:', e);
    return false;
  }
}

export interface LineProfile {
  displayName: string | null;
  pictureUrl: string | null;
}

/** Fetch a LINE user's profile (display name + picture). */
export async function getLineProfile(userId: string): Promise<LineProfile> {
  if (!lineMessagingConfigured()) return { displayName: null, pictureUrl: null };
  try {
    const res = await fetch(`${API}/profile/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${process.env.LINE_MESSAGING_TOKEN!.trim()}` },
      cache: 'no-store',
    });
    if (!res.ok) return { displayName: null, pictureUrl: null };
    const json = (await res.json()) as { displayName?: string; pictureUrl?: string };
    return {
      displayName: json.displayName ?? null,
      pictureUrl: json.pictureUrl ?? null,
    };
  } catch {
    return { displayName: null, pictureUrl: null };
  }
}
