// Live sky data for the hero animation.
//
// Online: real current weather, day/night and today's sunrise/sunset from Open-Meteo
// (free, no API key, no cookies). Location is the approximate city for the browser's
// time zone: no location prompt (the site's Permissions-Policy blocks geolocation anyway).
// Offline, or if anything fails: returns null and the sky falls back to the device's
// own clock, date and time zone.

export type Weather = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export type LiveSky = {
  weather: Weather;
  isDay: boolean;
  sunrise: Date;
  sunset: Date;
  /** when this reading was taken (ms) */
  at: number;
};

const CACHE_KEY = 'live-sky-v1';
const MAX_AGE = 30 * 60 * 1000; // refresh at most every 30 minutes

/** WMO weather code → the animation we draw. */
function weatherFromCode(code: number): Weather {
  if (code >= 95) return 'storm';
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) return 'snow';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code === 45 || code === 48) return 'fog';
  if (code === 2 || code === 3) return 'cloudy';
  return 'clear';
}

function readCache(): LiveSky | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as { weather: Weather; isDay: boolean; sunrise: number; sunset: number; at: number };
    if (Date.now() - c.at > MAX_AGE) return null;
    return { ...c, sunrise: new Date(c.sunrise), sunset: new Date(c.sunset) };
  } catch {
    return null;
  }
}

function writeCache(s: LiveSky) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ...s, sunrise: s.sunrise.getTime(), sunset: s.sunset.getTime() }));
  } catch {
    /* storage blocked: fine, we just fetch again next time */
  }
}

/** Fetch live conditions. Resolves to null when offline or on any error. */
export async function fetchLiveSky(fallback: { lat: number; lng: number }): Promise<LiveSky | null> {
  const cached = readCache();
  if (cached) return cached;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const { lat, lng } = fallback;
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}` +
    '&current=weather_code,is_day&daily=sunrise,sunset&forecast_days=1&timezone=auto&timeformat=unixtime';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!res.ok) return null;
    const d = (await res.json()) as {
      current?: { weather_code?: number; is_day?: number };
      daily?: { sunrise?: number[]; sunset?: number[] };
    };
    const code = d.current?.weather_code;
    const rise = d.daily?.sunrise?.[0];
    const set = d.daily?.sunset?.[0];
    if (typeof code !== 'number' || typeof rise !== 'number' || typeof set !== 'number') return null;
    const live: LiveSky = {
      weather: weatherFromCode(code),
      isDay: d.current?.is_day === 1,
      sunrise: new Date(rise * 1000),
      sunset: new Date(set * 1000),
      at: Date.now(),
    };
    writeCache(live);
    return live;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
