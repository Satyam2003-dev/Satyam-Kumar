// Run with: npm test   (Node's built-in test runner, no extra dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleContact, validate } from '../server/contact.ts';

const ok = { name: 'Test Visitor', email: 'visitor@example.com', subject: 'Hello there', message: 'This is a test message.' };
let ipCounter = 0;
const freshIp = () => `10.0.0.${++ipCounter}`;

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost:4173/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: 'localhost:4173', origin: 'http://localhost:4173', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}
const humanTime = 10_000; // pretend the visitor spent 10s on the form

test('validate accepts a good message and trims fields', () => {
  const r = validate({ ...ok, name: '  Test Visitor  ' });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.data.name, 'Test Visitor');
});

test('validate rejects bad email and short fields', () => {
  const r = validate({ name: 'A', email: 'nope', subject: 'Hi', message: 'short' });
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'message', 'name', 'subject']);
});

test('header injection: newlines are stripped from name and subject', () => {
  const r = validate({ ...ok, subject: 'Hi\r\nBcc: evil@example.com' });
  assert.equal(r.ok, true);
  if (r.ok) assert.ok(!/[\r\n]/.test(r.data.subject));
});

test('rejects non-POST', async () => {
  const res = await handleContact(new Request('http://localhost:4173/api/contact'), {}, freshIp());
  assert.equal(res.status, 405);
});

test('rejects cross-site posts', async () => {
  const res = await handleContact(post({ ...ok, elapsedMs: humanTime }, { origin: 'https://evil.example' }), { CONTACT_DRY_RUN: '1' }, freshIp());
  assert.equal(res.status, 403);
});

test('rejects non-JSON and oversized bodies', async () => {
  const notJson = await handleContact(post('name=x', { 'content-type': 'application/x-www-form-urlencoded' }), {}, freshIp());
  assert.equal(notJson.status, 415);
  const huge = await handleContact(post({ ...ok, message: 'x'.repeat(20_000), elapsedMs: humanTime }), {}, freshIp());
  assert.equal(huge.status, 413);
});

test('returns field errors for invalid input', async () => {
  const res = await handleContact(post({ ...ok, email: 'bad', elapsedMs: humanTime }), { CONTACT_DRY_RUN: '1' }, freshIp());
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.ok(body.fields.email);
});

test('honeypot and too-fast submissions look successful but send nothing', async () => {
  let sent = false;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => ((sent = true), new Response('{}'))) as typeof fetch;
  try {
    const env = { RESEND_API_KEY: 'k', CONTACT_TO_EMAIL: 'me@example.com' };
    const bot = await handleContact(post({ ...ok, website: 'http://spam', elapsedMs: humanTime }), env, freshIp());
    const fast = await handleContact(post({ ...ok, elapsedMs: 200 }), env, freshIp());
    assert.equal(bot.status, 200);
    assert.equal(fast.status, 200);
    assert.equal(sent, false);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('not configured → 503 (unless dry run)', async () => {
  const res = await handleContact(post({ ...ok, elapsedMs: humanTime }), {}, freshIp());
  assert.equal(res.status, 503);
  const dry = await handleContact(post({ ...ok, elapsedMs: humanTime }), { CONTACT_DRY_RUN: '1' }, freshIp());
  assert.equal(dry.status, 200);
  assert.equal((await dry.json()).dryRun, true);
});

test('sends through Resend with reply-to and escaped HTML', async () => {
  const realFetch = globalThis.fetch;
  let call: { url: string; init: RequestInit } | null = null;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    call = { url, init };
    return new Response(JSON.stringify({ id: 'abc' }), { status: 200 });
  }) as typeof fetch;
  try {
    const res = await handleContact(
      post({ ...ok, message: 'Hi <script>alert(1)</script> there', elapsedMs: humanTime }),
      { RESEND_API_KEY: 'test-key', CONTACT_TO_EMAIL: 'me@example.com' },
      freshIp()
    );
    assert.equal(res.status, 200);
    assert.ok(call);
    const c = call as unknown as { url: string; init: RequestInit };
    assert.equal(c.url, 'https://api.resend.com/emails');
    assert.equal((c.init.headers as Record<string, string>).Authorization, 'Bearer test-key');
    const sentBody = JSON.parse(String(c.init.body));
    assert.deepEqual(sentBody.to, ['me@example.com']);
    assert.equal(sentBody.reply_to, 'visitor@example.com');
    assert.ok(!sentBody.html.includes('<script>'));
    assert.ok(sentBody.html.includes('&lt;script&gt;'));
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('provider failure → 502 with a friendly message', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response('bad key', { status: 401 })) as typeof fetch;
  try {
    const res = await handleContact(post({ ...ok, elapsedMs: humanTime }), { RESEND_API_KEY: 'x', CONTACT_TO_EMAIL: 'me@example.com' }, freshIp());
    assert.equal(res.status, 502);
    assert.match((await res.json()).error, /could not be sent/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('rate limit: the 6th message from one IP within 10 minutes is refused', async () => {
  const ip = '192.0.2.77';
  let last = 0;
  for (let i = 0; i < 6; i++) last = (await handleContact(post({ ...ok, elapsedMs: humanTime }), { CONTACT_DRY_RUN: '1' }, ip)).status;
  assert.equal(last, 429);
});

// ---------- hardening ----------
const configured = { RESEND_API_KEY: 'k', CONTACT_TO_EMAIL: 'me@example.com' };

/** Runs one request with delivery stubbed; reports the status and how many emails left. */
async function attempt(request: Request, ip = freshIp()) {
  const realFetch = globalThis.fetch;
  let delivered = 0;
  globalThis.fetch = (async () => (delivered++, new Response('{}'))) as typeof fetch;
  try {
    return { status: (await handleContact(request, configured, ip)).status, delivered };
  } finally {
    globalThis.fetch = realFetch;
  }
}
const human = { ...ok, elapsedMs: humanTime };

test('malformed Origin headers are refused, not crashed on', async () => {
  for (const origin of ['null', 'not a url']) assert.deepEqual(await attempt(post(human, { origin })), { status: 403, delivered: 0 });
});

test('a cross-site request without an Origin header is refused', async () => {
  const r = await attempt(post(human, { origin: '', 'sec-fetch-site': 'cross-site' }));
  assert.deepEqual(r, { status: 403, delivered: 0 });
});

test('JSON that is not an object is a 400', async () => {
  for (const body of ['null', '[]', '"hi"', '42']) assert.deepEqual(await attempt(post(body)), { status: 400, delivered: 0 });
});

test('content type must be exactly application/json', async () => {
  const smuggled = await attempt(post(human, { 'content-type': 'text/plain; x=application/json' }));
  assert.deepEqual(smuggled, { status: 415, delivered: 0 });
  const withCharset = await attempt(post(human, { 'content-type': 'Application/JSON; charset=utf-8' }));
  assert.deepEqual(withCharset, { status: 200, delivered: 1 });
});

test('the body limit counts bytes, not characters', async () => {
  const r = await attempt(post({ ...human, padding: '漢'.repeat(11_000) }));
  assert.deepEqual(r, { status: 413, delivered: 0 });
});

test('a visitor with a wrong device clock is still delivered', async () => {
  const r = await attempt(post({ ...human, startedAt: Date.now() + 300_000 }));
  assert.deepEqual(r, { status: 200, delivered: 1 });
});

test('a submission without a fill time is treated as a bot', async () => {
  assert.deepEqual(await attempt(post(ok)), { status: 200, delivered: 0 });
});

test('flooding from many addresses does not unblock a blocked one', async () => {
  const ip = '203.0.113.9';
  for (let i = 0; i < 6; i++) await attempt(post(human), ip);
  for (let i = 0; i < 5100; i++) await handleContact(post({}), configured, `flood-${i}`);
  assert.deepEqual(await attempt(post(human), ip), { status: 429, delivered: 0 });
});

test('control characters are removed from every field', () => {
  const r = validate({ ...ok, name: 'Test\u2028Visitor', message: 'Line one\r\nLine\u0000 two here' });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.data.name, 'Test Visitor');
    assert.equal(r.data.message, 'Line one\nLine two here');
  }
});
