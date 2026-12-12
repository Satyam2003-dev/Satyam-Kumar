import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { fetchLiveSky, type LiveSky, type Weather } from './liveSky';

// A sky that follows the real sun and weather where the VISITOR is.
// Online: live weather + real sunrise/sunset from Open-Meteo (see liveSky.ts).
// Offline / on any failure: the device's own clock, date and time zone, with
// sunrise/sunset computed locally (the classic NOAA/suncalc approximation).

/** Approximate coordinates for common browser time zones. */
const ZONES: Record<string, [number, number]> = {
  'Asia/Kolkata': [28.61, 77.21], 'Asia/Calcutta': [28.61, 77.21], 'Asia/Dubai': [25.2, 55.27], 'Asia/Karachi': [24.86, 67.0],
  'Asia/Dhaka': [23.81, 90.41], 'Asia/Kathmandu': [27.72, 85.32], 'Asia/Colombo': [6.93, 79.86], 'Asia/Singapore': [1.35, 103.82],
  'Asia/Tokyo': [35.68, 139.69], 'Asia/Seoul': [37.57, 126.98], 'Asia/Shanghai': [31.23, 121.47], 'Asia/Hong_Kong': [22.32, 114.17],
  'Asia/Bangkok': [13.76, 100.5], 'Asia/Jakarta': [-6.2, 106.85], 'Europe/London': [51.51, -0.13], 'Europe/Berlin': [52.52, 13.4],
  'Europe/Paris': [48.86, 2.35], 'Europe/Amsterdam': [52.37, 4.9], 'Europe/Madrid': [40.42, -3.7], 'Europe/Rome': [41.9, 12.5],
  'Europe/Moscow': [55.76, 37.62], 'America/New_York': [40.71, -74.0], 'America/Chicago': [41.88, -87.63], 'America/Denver': [39.74, -104.99],
  'America/Los_Angeles': [34.05, -118.24], 'America/Toronto': [43.65, -79.38], 'America/Sao_Paulo': [-23.55, -46.63],
  'America/Mexico_City': [19.43, -99.13], 'Australia/Sydney': [-33.87, 151.21], 'Australia/Melbourne': [-37.81, 144.96],
  'Africa/Lagos': [6.52, 3.38], 'Africa/Cairo': [30.04, 31.24], 'Africa/Johannesburg': [-26.2, 28.05], 'Pacific/Auckland': [-36.85, 174.76],
};

function viewerPlace() {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    /* very old browser */
  }
  const known = ZONES[tz];
  // fallback: longitude from the UTC offset (15° per hour), a mid-northern latitude
  const lng = known ? known[1] : -new Date().getTimezoneOffset() / 4;
  const lat = known ? known[0] : 30;
  // modern names for legacy time-zone aliases
  const renamed: Record<string, string> = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh City', Rangoon: 'Yangon', Katmandu: 'Kathmandu' };
  const raw = tz ? tz.split('/').pop()!.replace(/_/g, ' ') : 'your sky';
  const name = renamed[raw] ?? raw;
  return { lat, lng, name, tz };
}
const PLACE = viewerPlace();

import { seasonOn, SEASONS, type Season } from '../data/seasons';
export type { Season };

function seasonAt(now: Date): Season {
  const forced = new URLSearchParams(location.search).get('season') as Season | null;
  if (forced && SEASONS.includes(forced)) return forced;
  return seasonOn(now.getMonth(), now.getDate());
}

/** Season for the visitor right now (browser date + region). */
export const currentSeason = () => seasonAt(new Date());

const rad = Math.PI / 180;
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;

function sunTimes(date: Date, lat: number, lng: number) {
  const toJulian = (d: Date) => d.valueOf() / DAY_MS - 0.5 + J1970;
  const fromJulian = (j: number) => new Date((j + 0.5 - J1970) * DAY_MS);
  const e = rad * 23.4397;
  const d = toJulian(date) - J2000;
  const lw = rad * -lng;
  const phi = rad * lat;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
  const ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = rad * (357.5291 + 0.98560028 * ds);
  const C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + rad * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const w = Math.acos((Math.sin(rad * -0.833) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
  const a = 0.0009 + (w + lw) / (2 * Math.PI) + n;
  const set = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const rise = noon - (set - noon);
  return { sunrise: fromJulian(rise), sunset: fromJulian(set) };
}

export type Phase = 'night' | 'dawn' | 'morning' | 'noon' | 'afternoon' | 'golden' | 'dusk';

/** weather is null when there is no live reading (offline): the season decides the effects. */
type SkyState = { phase: Phase; season: Season; progress: number; now: Date; sunrise: Date; sunset: Date; weather: Weather | null };

const WEATHERS: Weather[] = ['clear', 'cloudy', 'fog', 'drizzle', 'rain', 'snow', 'storm'];

const MIN = 60000;

function skyAt(now: Date, live: LiveSky | null): SkyState {
  // live sunrise/sunset when they belong to today, otherwise the local calculation
  const fresh = live && Math.abs(now.getTime() - live.sunrise.getTime()) < DAY_MS;
  const { sunrise, sunset } = fresh ? live : sunTimes(now, PLACE.lat, PLACE.lng);
  const t = now.getTime();
  const rise = sunrise.getTime();
  const set = sunset.getTime();
  const dayLen = set - rise;
  let phase: Phase;
  if (t < rise - 40 * MIN) phase = 'night';
  else if (t < rise + 40 * MIN) phase = 'dawn';
  else if (t < rise + dayLen * 0.38) phase = 'morning';
  else if (t < rise + dayLen * 0.62) phase = 'noon';
  else if (t < set - 70 * MIN) phase = 'afternoon';
  else if (t < set + 15 * MIN) phase = 'golden';
  else if (t < set + 45 * MIN) phase = 'dusk';
  else phase = 'night';

  let progress: number;
  if (t >= rise && t <= set) progress = (t - rise) / (set - rise); // sun arc
  else if (phase === 'dawn') progress = 0; // sun waiting at the eastern horizon
  else if (phase === 'golden' || phase === 'dusk') progress = 1; // just set in the west
  else {
    // moon arc across the night: from today's/yesterday's sunset to the next sunrise
    const prevSet = t < rise ? set - DAY_MS : set;
    const nextRise = t < rise ? rise : rise + DAY_MS;
    progress = (t - prevSet) / (nextRise - prevSet);
  }
  // preview any phase with ?sky=dawn|morning|noon|afternoon|golden|dusk|night (for checking the design)
  const forced = new URLSearchParams(location.search).get('sky') as Phase | null;
  if (forced && forced in skies) {
    phase = forced;
    progress = { night: 0.5, dawn: 0.03, morning: 0.22, noon: 0.5, afternoon: 0.72, golden: 0.93, dusk: 0.99 }[forced];
  }
  // preview weather with ?weather=clear|cloudy|fog|drizzle|rain|snow|storm
  const forcedWeather = new URLSearchParams(location.search).get('weather') as Weather | null;
  // the calendar decides the weather; a live reading is not used (only ?weather= for previews)
  const weather = forcedWeather && WEATHERS.includes(forcedWeather) ? forcedWeather : null;
  return { phase, season: seasonAt(now), progress: Math.min(1, Math.max(0, progress)), now, sunrise, sunset, weather };
}

export function useViewerSky() {
  const [live, setLive] = useState<LiveSky | null>(null);
  const [now, setNow] = useState(() => new Date());
  // clock tick
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  // live weather: on load, every 30 minutes, and when the connection comes back
  useEffect(() => {
    let alive = true;
    const load = () => void fetchLiveSky(PLACE).then((l) => alive && l && setLive(l));
    load();
    const id = setInterval(load, 30 * 60 * 1000);
    addEventListener('online', load);
    return () => {
      alive = false;
      clearInterval(id);
      removeEventListener('online', load);
    };
  }, []);
  return skyAt(now, live);
}



/** Gradients per phase. Light theme = pastel versions, dark theme = deep versions. */
const skies: Record<Phase, { light: string; dark: string }> = {
  night: {
    light: 'linear-gradient(180deg, #927DFF 0%, #AD9EFF 45%, #D9CCFF 75%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #171519 0%, #28262a 45%, #272629 75%, var(--bg) 100%)',
  },
  dawn: {
    light: 'linear-gradient(180deg, #FF9F80 0%, #FF9EC2 40%, #B3E1FF 75%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #343236 0%, #494548 40%, #353336 70%, var(--bg) 100%)',
  },
  morning: {
    light: 'linear-gradient(180deg, #62C6FF 0%, #8FD7FF 40%, #FFE8BC 72%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #353238 0%, #433f46 40%, #353336 72%, var(--bg) 100%)',
  },
  noon: {
    light: 'linear-gradient(180deg, #2FAEFF 0%, #7FD0FF 40%, #BBE7FF 75%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #36323a 0%, #423d47 40%, #2a282c 75%, var(--bg) 100%)',
  },
  afternoon: {
    light: 'linear-gradient(180deg, #4CB8FF 0%, #89D1FF 40%, #FFD996 72%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #353138 0%, #424044 40%, #39383a 72%, var(--bg) 100%)',
  },
  golden: {
    light: 'linear-gradient(180deg, #FF8A4C 0%, #FF84A2 38%, #D5B2FF 72%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #302c31 0%, #534d4f 35%, #302e30 70%, var(--bg) 100%)',
  },
  dusk: {
    light: 'linear-gradient(180deg, #9F7CFF 0%, #FF84B4 45%, #D9C5FF 75%, var(--bg) 100%)',
    dark: 'linear-gradient(180deg, #302d33 0%, #413e44 45%, #312f33 75%, var(--bg) 100%)',
  },
};

const waters: Record<Phase, { light: string; dark: string }> = {
  night: { light: 'linear-gradient(180deg, #8E79FD, #B7A6FF)', dark: 'linear-gradient(180deg, #201d22, #252327)' },
  dawn: { light: 'linear-gradient(180deg, #FF9F85, #B6E0FF)', dark: 'linear-gradient(180deg, #383539, #2a282c)' },
  morning: { light: 'linear-gradient(180deg, #4DBDFF, #9ADAFF)', dark: 'linear-gradient(180deg, #36323a, #2e2c30)' },
  noon: { light: 'linear-gradient(180deg, #1FA4FF, #8FD5FF)', dark: 'linear-gradient(180deg, #39343e, #312e34)' },
  afternoon: { light: 'linear-gradient(180deg, #46B4FF, #FFD296)', dark: 'linear-gradient(180deg, #37333a, #363437)' },
  golden: { light: 'linear-gradient(180deg, #FF8F5C, #FF9EBF)', dark: 'linear-gradient(180deg, #403a3d, #2d2c2e)' },
  dusk: { light: 'linear-gradient(180deg, #9A78FF, #FF9ECA)', dark: 'linear-gradient(180deg, #39353c, #2b292c)' },
};
const ripples = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 31) % 92}%`,
  top: `${12 + ((i * 19) % 70)}%`,
  w: 30 + (i % 4) * 18,
  dur: `${3.5 + (i % 5) * 0.9}s`,
  delay: `${-(i * 0.6)}s`,
}));
const rings = Array.from({ length: 9 }, (_, i) => ({ left: `${(i * 37 + 7) % 95}%`, top: `${20 + ((i * 23) % 60)}%`, delay: `${-(i * 0.35)}s` }));

/** Anime lake along the horizon: mirrors the sky, reflects the sun or moon, ripples drift by. */
function Water({ phase, rainy, theme, x }: { phase: Phase; rainy: boolean; theme: 'light' | 'dark'; x: number }) {
  const isNight = phase === 'night';
  const glint = isNight ? 'rgba(255,246,216,.75)' : phase === 'golden' || phase === 'dawn' ? 'rgba(255,190,140,.85)' : 'rgba(255,250,220,.9)';
  return (
    <div className="absolute inset-x-0 bottom-[3.25rem] h-16 overflow-hidden md:h-20" style={{ background: waters[phase][theme] }}>
      {/* shoreline highlight */}
      <span className="absolute inset-x-0 top-0 h-[2px] bg-white/60" />
      {/* reflection column under the sun / moon */}
      <span className="water-glint absolute top-0 h-full w-16 -translate-x-1/2 md:w-24" style={{ left: `${x}%`, background: `linear-gradient(180deg, ${glint}, transparent 85%)` }} />
      {ripples.map((r, i) => (
        <span key={i} className="water-ripple absolute h-[2px] rounded-full bg-white/70" style={{ left: r.left, top: r.top, width: r.w, animationDuration: r.dur, animationDelay: r.delay }} />
      ))}
      {rainy &&
        rings.map((r, i) => <span key={i} className="rain-ring absolute h-3 w-6 rounded-[50%] border border-white/70" style={{ left: r.left, top: r.top, animationDelay: r.delay }} />)}
    </div>
  );
}

const stars = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 23) % 55}%`,
  size: 1.5 + (i % 3),
  delay: `${-(i % 7) * 0.6}s`,
}));

const flakes = Array.from({ length: 42 }, (_, i) => ({
  left: `${(i * 23.7) % 100}%`,
  size: 8 + (i % 4) * 4,
  dur: `${9 + (i % 6) * 2.2}s`,
  delay: `${-(i * 0.9) % 14}s`,
  sway: `${(i % 2 ? 1 : -1) * (14 + (i % 3) * 10)}px`,
}));
const drops = Array.from({ length: 60 }, (_, i) => ({ left: `${(i * 17.3) % 104 - 2}%`, dur: `${0.55 + (i % 5) * 0.12}s`, delay: `${-(i * 0.13) % 1.2}s`, h: 14 + (i % 4) * 6 }));
const flies = Array.from({ length: 18 }, (_, i) => ({ left: `${8 + ((i * 29) % 84)}%`, top: `${30 + ((i * 17) % 55)}%`, dur: `${5 + (i % 4) * 1.6}s`, delay: `${-(i * 0.7)}s` }));
const skyLeaves = Array.from({ length: 10 }, (_, i) => ({ top: `${6 + ((i * 13) % 50)}%`, dur: `${(16 + (i % 4) * 4) * 2}s`, delay: `${-i * 5.2}s`, size: Math.round((18 + (i % 3) * 5) / 2) + 2, color: ['#FF4F3D', '#E4553F', '#F2A65A', '#F2C14E'][i % 4] }));

function Snowflake({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <g stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
        <path d="M12 5.5 9.8 3.4M12 5.5l2.2-2.1M12 18.5l-2.2 2.1M12 18.5l2.2 2.1" />
      </g>
    </svg>
  );
}

/**
 * Weather drawn over the sky.
 * With a live reading (online) it shows what is really happening outside: rain, drizzle,
 * thunderstorm, snow, fog or clouds; on clear days the season adds its gentle touch
 * (fireflies, autumn leaves, spring petals). Offline, the season decides everything.
 */
function effectsFor(season: Season, phase: Phase, weather: Weather | null) {
  // The calendar decides the season. Its particles (snow, rain, petals, fireflies) now fall over
  // the whole site, drawn by SakuraWind, so this sky only adds its backdrop: haze and clouds.
  // The particles are drawn here only for a ?weather= preview.
  const live = weather && weather !== 'clear' && weather !== 'cloudy' ? weather : null;
  const wet = season === 'monsoon';
  return {
    snow: live === 'snow',
    rain: live === 'rain' || live === 'storm' || live === 'drizzle',
    drizzle: live === 'drizzle',
    storm: live === 'storm',
    mist: live ? live === 'fog' : season === 'winter' && (phase === 'morning' || phase === 'dawn'),
    overcast: weather === 'cloudy' || (!live && wet),
    fireflies: false,
    leaves: false,
    petals: false,
  };
}

function WeatherLayer({ season, phase, weather }: { season: Season; phase: Phase; weather: Weather | null }) {
  const fx = effectsFor(season, phase, weather);
  return (
    <div className="weather absolute inset-0">
      {fx.overcast && <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(120,130,150,.28),transparent_75%)]" />}
      {fx.snow &&
        flakes.map((f, i) => (
          <span key={i} className="snowflake" style={{ left: f.left, animationDuration: f.dur, animationDelay: f.delay, ['--sway' as string]: f.sway }}>
            <Snowflake size={f.size} />
          </span>
        ))}
      {fx.mist && <div className="winter-mist absolute inset-x-0 bottom-0 h-2/3" />}
      {fx.rain && (
        <>
          <div className={`absolute inset-0 ${fx.storm ? 'bg-[linear-gradient(180deg,rgba(40,45,70,.5),transparent_75%)]' : 'bg-[linear-gradient(180deg,rgba(70,85,110,.35),transparent_70%)]'}`} />
          {(fx.drizzle ? drops.filter((_, i) => i % 3 === 0) : drops).map((d, i) => (
            <span key={i} className="raindrop" style={{ left: d.left, height: fx.drizzle ? d.h * 0.6 : d.h, animationDuration: d.dur, animationDelay: d.delay }} />
          ))}
          {fx.storm && <div className="lightning absolute inset-0" />}
        </>
      )}
      {fx.fireflies && flies.map((f, i) => <span key={i} className="firefly" style={{ left: f.left, top: f.top, animationDuration: f.dur, animationDelay: f.delay }} />)}
      {fx.leaves &&
        skyLeaves.map((l, i) => (
          <svg key={i} viewBox="0 0 24 24" className="sky-leaf" style={{ top: l.top, width: l.size, height: l.size, animationDuration: l.dur, animationDelay: l.delay }}>
            <path
              d="M12 1 L13.6 6 L17.2 4 L16.3 8.4 L21.5 7.2 L18.8 11.2 L22.5 13.2 L17.2 14.2 L18.2 18.4 L13.2 16.4 L12.6 21 L11.4 21 L10.8 16.4 L5.8 18.4 L6.8 14.2 L1.5 13.2 L5.2 11.2 L2.5 7.2 L7.7 8.4 L6.8 4 L10.4 6 Z"
              fill={l.color}
            />
          </svg>
        ))}
      {fx.petals &&
        skyLeaves.map((l, i) => (
          <svg key={i} viewBox="0 0 24 24" className="sky-leaf" style={{ top: l.top, width: l.size - 4, height: l.size - 4, animationDuration: l.dur, animationDelay: l.delay }}>
            <path d="M12 22.5 C6 16.5 4 9.5 7.6 4 C9.2 2.2 10.9 2.8 12 5 C13.1 2.8 14.8 2.2 16.4 4 C20 9.5 18 16.5 12 22.5 Z" fill="#F7A9C0" stroke="#E9779B" strokeWidth=".6" />
          </svg>
        ))}
    </div>
  );
}

/** The anime sky layer. Sits behind the hero content. */
export function AnimeSky({ theme }: { theme: 'light' | 'dark' }) {
  const { phase, progress, season, weather } = useViewerSky();
  const rainy = weather ? weather === 'rain' || weather === 'drizzle' || weather === 'storm' : season === 'monsoon';
  const grey = weather === 'rain' || weather === 'storm' || weather === 'cloudy';
  // keep the previous sky underneath so a phase change crossfades instead of snapping
  const [layers, setLayers] = useState<Phase[]>([phase]);
  useEffect(() => {
    setLayers((l) => (l[l.length - 1] === phase ? l : [l[l.length - 1], phase]));
  }, [phase]);
  const isNight = phase === 'night';
  const showStars = phase === 'night' || phase === 'dusk' || (phase === 'dawn' && progress < 0.02);
  // The sun / moon is drawn in its own layer ABOVE the hero content (see SkyBody), in the empty lane
  // between the nav and the headline, so nothing can ever cover it.
  const x = 24 + progress * 22; // desktop position in %, also where the lake reflects it
  const bodyVars = {
    '--bx-m': `${62 + progress * 20}%`,
    '--bx-d': `${x}%`,
    '--by': `${150 - Math.sin(progress * Math.PI) * 24}px`,
  } as React.CSSProperties;
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById('sky-body-slot')), []);
  const glow = {
    dawn: 'rgba(255,190,160,.7)',
    morning: 'rgba(255,240,190,.75)',
    noon: 'rgba(255,245,200,.85)',
    afternoon: 'rgba(255,225,160,.8)',
    golden: 'rgba(255,170,110,.75)',
    dusk: 'rgba(220,170,240,.6)',
    night: 'rgba(230,225,255,.5)',
  }[phase];
  // golden all day long, a little deeper at the edges of the day
  const sunFill = { dawn: '#FFB347', morning: '#FFD04A', noon: '#FFC83A', afternoon: '#FFC03A', golden: '#FFA53A', dusk: '#FF9A4A', night: '#FFF6D8' }[phase];
  const cloudFill = { dawn: '#FFE6EC', morning: '#FFFFFF', noon: '#FFFFFF', afternoon: '#FFF6E5', golden: '#FFE0CC', dusk: '#E9DDF8', night: '#FFFFFF' }[phase];

  const sunMoon: ReactNode = (
      <div className={`absolute left-[var(--bx-m)] top-[var(--by)] -translate-x-1/2 -translate-y-1/2 transition-[left,top,opacity] duration-1000 md:left-[var(--bx-d)] ${grey ? 'opacity-70' : 'opacity-100'}`} style={bodyVars}>
        {isNight ? (
          <div className="moon-sway relative h-16 w-16 md:h-20 md:w-20">
            <span className="moon-halo absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(230,225,255,.6),transparent_65%)]" />
            <svg viewBox="0 0 64 64" className="relative h-full w-full overflow-visible">
              <defs>
                <radialGradient id="moon-shade" cx="38%" cy="35%" r="70%">
                  <stop offset="0" stopColor="#FFFBEA" />
                  <stop offset=".7" stopColor="#FFF0C2" />
                  <stop offset="1" stopColor="#F2D98F" />
                </radialGradient>
              </defs>
              <circle cx="32" cy="32" r="22" fill="url(#moon-shade)" stroke="#25354D" strokeWidth="2.5" />
              {/* soft craters */}
              <circle cx="44" cy="22" r="3.2" fill="#F1DFA6" />
              <circle cx="47" cy="38" r="2" fill="#F1DFA6" />
              <circle cx="20" cy="22" r="1.8" fill="#F1DFA6" />
              {/* anime sleepy face */}
              <path d="M21 31 q3.5 3 7 0 M36 31 q3.5 3 7 0" stroke="#25354D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <ellipse cx="20" cy="37" rx="3.6" ry="2" fill="#F59FA8" opacity=".7" />
              <ellipse cx="44" cy="37" rx="3.6" ry="2" fill="#F59FA8" opacity=".7" />
              <path d="M30 39 q2 2 4 0" stroke="#25354D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              {/* tiny night-cap */}
              <path d="M18 16 Q30 2 46 12 Q40 14 36 20 Q27 13 18 16 Z" fill="#5A1FFF" stroke="#25354D" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="47" cy="12" r="3" fill="#fff" stroke="#25354D" strokeWidth="1.5" />
            </svg>
            {/* drifting z's and twinkles */}
            <span className="moon-z absolute -right-3 -top-3 font-hand text-lg font-bold text-[#5A1FFF] [[data-theme=dark]_&]:text-[#E6E1FF]">z</span>
            <span className="moon-z absolute -right-7 -top-8 font-hand text-sm font-bold text-[#5A1FFF] [animation-delay:-1.2s] [[data-theme=dark]_&]:text-[#E6E1FF]">z</span>
            <span className="sky-star absolute -left-6 top-2 h-1.5 w-1.5 rounded-full bg-white" />
            <span className="sky-star absolute -bottom-3 left-10 h-1 w-1 rounded-full bg-white [animation-delay:-1s]" />
          </div>
        ) : (
          <div className="sun-bob relative h-16 w-16 md:h-20 md:w-20">
            <span className="absolute -inset-10 rounded-full" style={{ background: `radial-gradient(circle, ${glow}, transparent 65%)` }} />
            <svg viewBox="0 0 64 64" className="sun-rays absolute -inset-5 h-[calc(100%+2.5rem)] w-[calc(100%+2.5rem)]">
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x="31" y="1" width="2" height="8" rx="1" fill={phase === 'dawn' || phase === 'dusk' ? '#FFB347' : '#FFC21F'} transform={`rotate(${i * 30} 32 32)`} />
              ))}
            </svg>
            <svg viewBox="0 0 64 64" className="relative h-full w-full">
              <circle cx="32" cy="32" r="22" fill={sunFill} stroke="#25354D" strokeWidth="2.5" />
              {/* a golden shine, then the happy face: smiling eyes that blink, blush, open grin */}
              <ellipse cx="24" cy="22" rx="7" ry="4" fill="#fff" opacity=".4" transform="rotate(-30 24 22)" />
              <g className="sun-eyes">
                <path d="M21 30 q3.5 -5 7 0 M36 30 q3.5 -5 7 0" stroke="#25354D" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              </g>
              <ellipse cx="21" cy="37.5" rx="3.6" ry="2.1" fill="#FF8FA3" opacity=".8" />
              <ellipse cx="43" cy="37.5" rx="3.6" ry="2.1" fill="#FF8FA3" opacity=".8" />
              <path d="M26.5 36.5 Q32 46.5 37.5 36.5 Z" fill="#7A2A1E" stroke="#25354D" strokeWidth="2" strokeLinejoin="round" />
              <path d="M29.5 41 Q32 38.8 34.5 41 Q32 43.6 29.5 41 Z" fill="#FF7A8A" />
            </svg>
            {/* little sparkles of sunshine */}
            <span className="sky-star absolute -left-7 top-1 h-2 w-2 rounded-full bg-[#FFE066]" />
            <span className="sky-star absolute -right-6 bottom-2 h-1.5 w-1.5 rounded-full bg-[#FFE066] [animation-delay:-1.3s]" />
          </div>
        )}
      </div>
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {layers.map((p, i) => (
        <div key={p} className={`absolute inset-0 ${i === layers.length - 1 && layers.length > 1 ? 'sky-fade-in' : ''}`} style={{ background: skies[p][theme] }} />
      ))}

      {/* stars */}
      {showStars && (
        <div className="absolute inset-0">
          {stars.map((s, i) => (
            <span
              key={i}
              className="sky-star absolute rounded-full"
              style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay, background: theme === 'dark' ? '#fff' : '#5A1FFF' }}
            />
          ))}
        </div>
      )}

      {slot && createPortal(sunMoon, slot)}

      {/* drifting anime clouds, tinted by the time of day */}
      {[
        { top: '14%', w: 180, d: '58s', delay: '-8s', o: 0.9 },
        { top: '30%', w: 120, d: '74s', delay: '-30s', o: 0.75 },
        { top: '8%', w: 140, d: '90s', delay: '-55s', o: 0.6 },
      ].map((c, i) => (
        <svg key={i} viewBox="0 0 120 50" className="sky-cloud absolute" style={{ top: c.top, width: c.w, animationDuration: c.d, animationDelay: c.delay, opacity: isNight ? c.o * 0.35 : c.o }}>
          <path
            d="M14 40 Q2 40 4 30 Q6 21 17 23 Q20 9 36 11 Q46 0 62 8 Q76 2 84 14 Q100 12 102 25 Q116 26 114 36 Q112 42 102 41 Z"
            fill={cloudFill}
            stroke={theme === 'dark' ? 'rgba(255,255,255,.25)' : 'rgba(37,53,77,.25)'}
            strokeWidth="1.5"
          />
        </svg>
      ))}

      <Water phase={phase} rainy={rainy} theme={theme} x={x} />
      <WeatherLayer season={season} phase={phase} weather={weather} />

      {/* distant hills silhouette for an anime horizon */}
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[7.15rem] h-14 w-full opacity-50 md:bottom-[8.15rem] md:h-16">
        <path
          d="M0 120 L0 70 Q120 30 240 60 T480 55 T720 40 T960 62 T1200 45 T1440 58 L1440 120 Z"
          fill={weather === 'snow' || (!weather && season === 'winter' && (phase === 'night' || phase === 'dusk')) ? (theme === 'dark' ? '#2a2a2e' : '#EEF1FB') : theme === 'dark' ? '#1c1c20' : phase === 'golden' ? '#FF9EA6' : '#8FD0F5'}
        />
      </svg>
    </div>
  );
}
