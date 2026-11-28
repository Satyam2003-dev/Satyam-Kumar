// Contact form backend, shared by Vercel (api/contact.ts)
// and the local Vite dev/preview server.
//
// Delivery: Resend (https://resend.com) HTTP API, no SDK needed.
// Required environment variables in production:
//   RESEND_API_KEY      Resend API key (keep it secret, set it in the host dashboard)
//   CONTACT_TO_EMAIL    the inbox that receives messages (never sent to the browser)
// Optional:
//   CONTACT_FROM_EMAIL  verified sender, e.g. "Portfolio <hello@yourdomain.com>"
//                       (defaults to Resend's test sender onboarding@resend.dev)
//   ALLOWED_ORIGIN      e.g. https://satyam.dev, rejects posts from other sites
//   CONTACT_DRY_RUN=1   validate and log, but do not send (local testing)

export type Env = Record<string, string | undefined>;

export type ContactFields = { name: string; email: string; subject: string; message: string };

type Result = { status: number; body: Record<string, unknown> };

const LIMITS = { name: [2, 80], email: [5, 254], subject: [3, 120], message: [10, 4000] } as const;
const MAX_BODY = 12_000; // bytes
const MIN_FILL_MS = 2500; // humans take longer than this to fill the form
const RATE = { max: 5, windowMs: 10 * 60 * 1000 }; // per IP
const MAX_TRACKED_IPS = 5000;
const SEND_TIMEOUT_MS = 10_000;

const hits = new Map<string, number[]>();

/** Best-effort rate limit (per running instance). */
export function rateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE.windowMs);
  recent.push(now);
  hits.set(ip, recent.slice(-(RATE.max + 1))); // a flood from one address cannot grow its list
  if (hits.size > MAX_TRACKED_IPS) trimHits();
  return recent.length > RATE.max;
}

/**
 * Keeps memory bounded without forgetting who is blocked: addresses under the limit
 * go first, so flooding from many addresses cannot reset a blocked one.
 */
function trimHits() {
  for (const [ip, times] of hits) {
    if (hits.size <= MAX_TRACKED_IPS * 0.9) return;
    if (times.length <= RATE.max) hits.delete(ip);
  }
  for (const ip of hits.keys()) {
    if (hits.size <= MAX_TRACKED_IPS) return;
    hits.delete(ip);
  }
}

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
// control characters and Unicode line separators out: blocks header injection
const oneLine = (v: string) => v.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').trim();
// the message keeps its line breaks and tabs, no other control characters
const multiLine = (v: string) => v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, '').trim();
const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function validate(input: unknown): { ok: true; data: ContactFields } | { ok: false; errors: Partial<Record<keyof ContactFields, string>> } {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const str = (k: string) => (typeof src[k] === 'string' ? (src[k] as string) : '');
  const data: ContactFields = {
    name: oneLine(str('name')),
    email: oneLine(str('email')).toLowerCase(),
    subject: oneLine(str('subject')),
    message: multiLine(str('message')),
  };
  const errors: Partial<Record<keyof ContactFields, string>> = {};
  for (const key of Object.keys(LIMITS) as (keyof ContactFields)[]) {
    const [min, max] = LIMITS[key];
    if (data[key].length < min) errors[key] = `Please enter at least ${min} characters.`;
    else if (data[key].length > max) errors[key] = `Please keep this under ${max} characters.`;
  }
  if (!errors.email && !EMAIL.test(data.email)) errors.email = 'Please enter a valid email address.';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

async function deliver(data: ContactFields, env: Env): Promise<Result> {
  const key = env.RESEND_API_KEY;
  const to = env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    if (env.CONTACT_DRY_RUN === '1') {
      console.info('[contact] dry run, not sent:', { from: data.email, subject: data.subject, chars: data.message.length });
      return { status: 200, body: { ok: true, dryRun: true } };
    }
    console.error('[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set');
    return { status: 503, body: { ok: false, error: 'The contact form is not configured yet. Please try again later.' } };
  }

  const html = `<h2>New message from your portfolio</h2>
<p><strong>Name:</strong> ${escapeHtml(data.name)}<br><strong>Email:</strong> ${escapeHtml(data.email)}<br><strong>Subject:</strong> ${escapeHtml(data.subject)}</p>
<p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;
  const text = `New message from your portfolio\n\nName: ${data.name}\nEmail: ${data.email}\nSubject: ${data.subject}\n\n${data.message}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS), // never leave the visitor waiting forever
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>',
        to: [to],
        reply_to: data.email,
        subject: `[Portfolio] ${data.subject}`,
        text,
        html,
      }),
    });
    if (!res.ok) {
      console.error('[contact] Resend error', res.status, (await res.text()).slice(0, 300));
      return { status: 502, body: { ok: false, error: 'Your message could not be sent right now. Please try again in a few minutes.' } };
    }
    return { status: 200, body: { ok: true } };
  } catch (err) {
    console.error('[contact] network error', err);
    return { status: 502, body: { ok: false, error: 'Your message could not be sent right now. Please try again in a few minutes.' } };
  }
}

/** True when the browser says the post comes from this site (or there is no browser). */
function sameSite(request: Request, env: Env): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') !== 'cross-site';
  const allowed = env.ALLOWED_ORIGIN?.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (allowed?.length) return allowed.includes(origin);
  try {
    // "null" (sandboxed frames) and other junk are not URLs: refuse instead of crashing
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

/** Reads the body, giving up as soon as it passes the limit (counted in bytes). */
async function readBody(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get('content-length')) > limit) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Framework-neutral handler: Web Request in, Web Response out. */
export async function handleContact(request: Request, env: Env, ip = 'unknown'): Promise<Response> {
  const reply = (r: Result, extra: Record<string, string> = {}) =>
    new Response(JSON.stringify(r.body), {
      status: r.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
    });

  if (request.method !== 'POST') return reply({ status: 405, body: { ok: false, error: 'Method not allowed.' } }, { Allow: 'POST' });

  // only accept posts from this site
  if (!sameSite(request, env)) return reply({ status: 403, body: { ok: false, error: 'Forbidden.' } });

  // the exact media type: a substring match would let a "simple" cross-site request through
  if ((request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply({ status: 415, body: { ok: false, error: 'Please send JSON.' } });
  }
  const raw = await readBody(request, MAX_BODY);
  if (raw === null) return reply({ status: 413, body: { ok: false, error: 'Message is too long.' } });

  let payload: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    payload = parsed as Record<string, unknown>;
  } catch {
    return reply({ status: 400, body: { ok: false, error: 'Invalid request.' } });
  }

  if (rateLimited(ip)) return reply({ status: 429, body: { ok: false, error: 'Too many messages. Please try again a little later.' } });

  // spam traps: a hidden field humans never fill, and forms submitted impossibly fast.
  // The browser measures the fill time itself, so a wrong device clock cannot matter.
  // Bots get a normal-looking success so they do not retry.
  const elapsed = payload.elapsedMs;
  if ((typeof payload.website === 'string' && payload.website.trim() !== '') || typeof elapsed !== 'number' || !(elapsed >= MIN_FILL_MS)) {
    return reply({ status: 200, body: { ok: true } });
  }

  const checked = validate(payload);
  if (!checked.ok) return reply({ status: 422, body: { ok: false, error: 'Please check the highlighted fields.', fields: checked.errors } });

  return reply(await deliver(checked.data, env));
}

/** First address in X-Forwarded-For, the usual proxy header. */
export const clientIp = (headers: Headers) => headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown';
