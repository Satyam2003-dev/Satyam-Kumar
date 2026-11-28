// Live sky: online readings map to the right animation, and every failure falls back (null).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchLiveSky } from '../src/components/liveSky.ts';

const place = { lat: 28.61, lng: 77.21 };
const realFetch = globalThis.fetch;

function mockFetch(handler: (url: string) => Response | Promise<Response>) {
  // newer Node versions ship sessionStorage: drop the 30-minute cache between cases
  try {
    globalThis.sessionStorage?.clear();
  } catch {
    /* no storage */
  }
  let calls = 0;
  let lastUrl = '';
  globalThis.fetch = (async (url: string) => {
    calls++;
    lastUrl = String(url);
    return handler(lastUrl);
  }) as typeof fetch;
  return { calls: () => calls, url: () => lastUrl };
}

const reply = (code: number, isDay = 1) =>
  new Response(JSON.stringify({ current: { weather_code: code, is_day: isDay }, daily: { sunrise: [1795656138], sunset: [1795694070] } }));

test('maps live weather codes to animations', async (t) => {
  t.after(() => (globalThis.fetch = realFetch));
  const cases: [number, string][] = [
    [0, 'clear'],
    [3, 'cloudy'],
    [45, 'fog'],
    [53, 'drizzle'],
    [63, 'rain'],
    [81, 'rain'],
    [73, 'snow'],
    [95, 'storm'],
  ];
  for (const [code, want] of cases) {
    mockFetch(() => reply(code));
    const live = await fetchLiveSky(place);
    assert.equal(live?.weather, want, `code ${code}`);
  }
});

test('uses real sunrise/sunset and day flag from the service', async (t) => {
  t.after(() => (globalThis.fetch = realFetch));
  const m = mockFetch(() => reply(0, 0));
  const live = await fetchLiveSky(place);
  assert.equal(live?.isDay, false);
  assert.equal(live?.sunrise.getTime(), 1795656138000);
  assert.equal(live?.sunset.getTime(), 1795694070000);
  assert.match(m.url(), /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?latitude=28\.61&longitude=77\.21&/);
});

test('falls back (null) when offline, on HTTP errors and on bad data', async (t) => {
  t.after(() => (globalThis.fetch = realFetch));
  mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
  assert.equal(await fetchLiveSky(place), null);
  mockFetch(() => new Response('nope', { status: 500 }));
  assert.equal(await fetchLiveSky(place), null);
  mockFetch(() => new Response('{"current":{}}'));
  assert.equal(await fetchLiveSky(place), null);
  mockFetch(() => new Response('not json'));
  assert.equal(await fetchLiveSky(place), null);
});
