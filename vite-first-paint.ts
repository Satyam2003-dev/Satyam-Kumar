import type { HtmlTagDescriptor, Plugin } from 'vite';
import { hero, site } from './src/data/profile';

/**
 * Faster opening:
 *  1. the first screen is written into the HTML at build time: the opening curtain and,
 *     under it, a still copy of the hero (name, role, intro text, portrait). It paints as
 *     soon as the stylesheet arrives, before any JavaScript, so on a slow connection the
 *     visitor is reading while the app is still downloading. React then replaces the copy
 *     with the live hero (see hooks/intro.ts for how the two hand over).
 *     KEEP THE COPY IN STEP WITH src/sections/Hero.tsx: same elements, same classes, or the
 *     page shifts when React takes over. No test covers this: compare the two by eye.
 *     If the app never starts (very old browser, blocked script) this page and its links stay;
 *  2. preloads the fonts, the hero picture and the below-the-fold chunk, which the browser
 *     would otherwise only discover after the JavaScript had run;
 *  3. describes the page for search engines and link previews (JSON-LD, and the
 *     canonical link and share image once `site.url` is set in src/data/profile.ts).
 */

// Plain CSS on purpose: the curtain must cover the page even where the app's layered
// stylesheet is ignored (old engines) or late. Timings are mirrored in hooks/intro.ts.
const style = `
.boot-curtain{position:fixed;top:0;right:0;bottom:0;left:0;z-index:200;display:flex;align-items:center;justify-content:center;background:#9edcff;color:#18233a;animation:boot-lift .55s cubic-bezier(.76,0,.24,1) .35s forwards}
html[data-theme=dark] .boot-curtain{background:#1f2a40;color:#eef2f8}
@keyframes boot-lift{to{transform:translateY(-101%)}}
.boot-old{position:fixed;left:0;right:0;bottom:0;z-index:201;margin:0;padding:10px 12px;background:#9edcff;color:#18233a;font:700 13px/1.4 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;text-align:center;opacity:0;pointer-events:none;animation:boot-old .3s 12s forwards}
.boot-old a{margin:0 6px;color:#4c2db3}
@keyframes boot-old{to{opacity:1;pointer-events:auto}}
@media (prefers-reduced-motion:reduce){.boot-curtain{display:none}}
/* development only: the small centred card shown while Vite compiles */
.boot{position:fixed;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;background:#9edcff;color:#18233a;font:700 28px/1.2 system-ui,sans-serif}
html[data-theme=dark] .boot{background:#1f2a40;color:#eef2f8}`;

const escape = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const sparkle = (cls: string) =>
  `<svg aria-hidden="true" viewBox="0 0 40 40" class="${cls}"><path d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z" fill="currentColor" stroke="var(--border)" stroke-width="2.5" stroke-linejoin="round"></path></svg>`;
const star = (cls: string) =>
  `<svg aria-hidden="true" viewBox="0 0 48 48" class="${cls}"><path d="M24 3 L29.5 17.5 L45 18 L33 27.6 L37.2 43 L24 34.2 L10.8 43 L15 27.6 L3 18 L18.5 17.5 Z" fill="currentColor" stroke="var(--border)" stroke-width="3" stroke-linejoin="round"></path></svg>`;
const letters = (text: string, cls = '') =>
  `<span class="inline-flex ${cls}" aria-hidden="true">${text
    .split('')
    .map((ch) => `<span class="inline-block">${ch}</span>`)
    .join('')}</span>`;

/** The logo exactly as components/Logo.tsx draws it at size "lg" (the curtain shows it). */
function logo() {
  const tilt = [-6, 4, -3, 5, -4, 3];
  const chars = site.brand
    .split('')
    .map((ch, i) => `<span class="inline-block" style="transform:rotate(${tilt[i % tilt.length]}deg)${i === 3 ? ';color:var(--logo-accent)' : ''}">${escape(ch)}</span>`)
    .join('');
  return `<span class="display relative inline-flex select-none items-end text-5xl md:text-6xl">${chars}<span class="mb-[0.12em] ml-[0.06em] inline-block h-[0.32em] w-[0.32em] rounded-full border-2 border-border bg-lime"></span><svg viewBox="0 0 20 20" class="absolute -right-3 -top-2 h-[0.45em] w-[0.45em] text-coral"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="currentColor"/></svg></span>`;
}

const oldBrowserNote = () => {
  const links = (
    [
      ['GitHub', site.links.github],
      ['LinkedIn', site.links.linkedin],
      ['TryHackMe', site.links.tryhackme],
      ['Medium', site.links.medium],
    ] as const
  )
    .filter(([, href]) => href)
    .map(([label, href]) => `<a href="${escape(href)}" rel="noreferrer">${label}</a>`)
    .join('');
  return `<p class="boot-old">The animated site has not loaded yet. Try reloading, or visit: ${links}</p>`;
};

/** Still copy of the first screen. Mirrors the markup of src/sections/Hero.tsx. */
function staticHero(small: string, large: string, sizes: string) {
  const [first, ...rest] = site.name.toUpperCase().split(' ');
  const strip = `<span class="display flex items-center gap-6 px-6 text-xl md:text-2xl">${escape(site.tagline)}${sparkle('h-6 w-6 text-lime')}<span class="font-hand text-2xl text-pink">${escape(site.altTagline)}</span>${star('h-6 w-6 text-lime')}</span>`;
  return `<main><section id="home" class="boot-hero relative flex min-h-[100svh] flex-col overflow-clip pt-28 md:pt-32">
<div class="container-x relative z-10 grid flex-1 items-center gap-10 pb-10 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
<div class="relative order-1 min-w-0">
<div class="mb-3 flex items-center gap-3"><span aria-hidden="true" class="relative inline-grid h-[4.25rem] w-28 shrink-0 -rotate-3 place-items-center overflow-hidden rounded-2xl border-[2.5px] border-border bg-white px-1 shadow-[4px_4px_0_var(--shadow)] md:h-20 md:w-32" style="transform:rotate(-3deg)"></span><span aria-hidden="true" class="font-hand text-[clamp(1.7rem,3vw,2.2rem)] font-bold leading-none text-purple [[data-theme=dark]_&]:text-lime">I&#39;m</span></div>
<h1 class="display text-[clamp(2.5rem,12.5vw,7.6rem)] text-ink lg:text-[clamp(3.5rem,7.6vw,6.4rem)]" aria-label="${escape(site.name)}"><span class="block overflow-hidden pb-1">${letters(first)}</span><span class="relative block overflow-hidden pb-3">${letters(rest.join(' '), 'text-purple [text-shadow:5px_5px_0_var(--lime)] [[data-theme=dark]_&]:text-lav')}</span></h1>
<div class="-mt-1 h-5 w-56 text-coral"><svg aria-hidden="true" viewBox="0 0 140 24" class="h-full w-full" fill="none"><path d="M3 14 C13 2 21 2 29 12 C37 22 45 22 53 12 C61 2 69 2 77 12 C85 22 93 22 101 12 C109 2 117 2 125 12 C129 17 133 18 137 16" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"></path></svg></div>
<div><p class="mt-5 inline-flex flex-wrap items-center gap-2 text-[clamp(1rem,1.8vw,1.2rem)] font-extrabold"><span class="chip !bg-lime !text-charcoal">DevOps Engineer @ Kimbal</span><span aria-hidden="true" class="hidden text-purple sm:inline">•</span><span class="chip !bg-lav !text-charcoal">DevSecOps · Cybersecurity</span></p>
<p class="mt-5 max-w-xl text-[1.08rem] text-ink-soft md:text-lg">${escape(hero.description)}</p>
<div class="mt-8 flex flex-wrap gap-3 sm:gap-4"><span class="btn btn-primary"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path><path d="M20 2v4"></path><path d="M22 4h-4"></path><circle cx="4" cy="20" r="2"></circle></svg>Explore my world</span><span class="btn btn-ghost">View my projects</span></div>
<div class="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3"><span class="chip"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg> ${escape(site.location)}</span><span class="font-hand text-xl font-bold text-ink-soft">${escape(site.altTagline)}</span></div></div>
</div>
<div class="relative order-2 mx-auto w-full min-w-0 max-w-[min(21.875rem,70vw)] pt-10 sm:pt-12 lg:pt-6"><div class="relative">
<span aria-hidden="true" class="absolute inset-0 rounded-[2rem] border-[2.5px] border-border bg-lav" style="transform:rotate(7deg)"></span><span aria-hidden="true" class="absolute inset-0 rounded-[2rem] border-[2.5px] border-border bg-lime" style="transform:rotate(-5deg)"></span>
<figure class="relative m-0 -rotate-2 rounded-[2rem] border-[2.5px] border-border bg-surface p-3 shadow-[8px_8px_0_var(--shadow)] sm:p-3.5" style="transform:rotate(-2deg)"><span aria-hidden="true" class="absolute -top-4 left-1/2 z-20 h-8 w-28 -translate-x-1/2 rotate-[-4deg] rounded-sm bg-pink/90 shadow-sm"></span><div class="relative overflow-hidden rounded-[1.4rem] border-2 border-border"><img src="/${large}" srcset="/${small} 480w, /${large} 736w" sizes="${sizes}" width="736" height="1104" alt="Anime-style portrait of Satyam smiling and waving, wearing a red jacket over a white hoodie with headphones around his neck" fetchpriority="high" class="block aspect-[2/3] w-full object-cover"></div><figcaption class="flex items-center justify-center px-2 pb-0.5 pt-2.5"><span class="font-hand text-[1.6rem] font-bold leading-none text-ink">hi, I&#39;m Satyam!</span></figcaption></figure>
</div></div>
</div>
<div aria-hidden="true" class="relative z-10 mx-auto mb-4 flex flex-col items-center gap-0 text-ink"><div class="h-14 w-14"></div><span class="flex items-center gap-1 text-xs font-extrabold tracking-[0.25em]">SCROLL TO EXPLORE <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"></svg></span></div>
<div aria-hidden="true" class="relative z-10 -mx-[4vw] mb-4 mt-2 w-[calc(100%+8vw)] -rotate-1 overflow-hidden border-y-[2.5px] border-border bg-purple py-3 text-white"><div class="flex w-max"><div class="flex shrink-0 items-center">${strip.repeat(6)}</div></div></div>
</section></main>`;
}

// must match HERO_SIZES in src/sections/Hero.tsx
const HERO_SIZES = '(min-width: 1800px) 21vw, (min-width: 1024px) 320px, 63vw';

export function firstPaint(): Plugin {
  return {
    name: 'first-paint',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}); // empty on the dev server
        const find = (re: RegExp) => files.find((f) => re.test(f));
        const tags: HtmlTagDescriptor[] = [{ tag: 'style', children: style, injectTo: 'head' }];
        for (const font of [/dela-gothic-one-latin-400-normal-[\w-]+\.woff2$/, /nunito-latin-wght-normal-[\w-]+\.woff2$/]) {
          const file = find(font);
          if (file) tags.push({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: true }, injectTo: 'head' });
        }
        const small = find(/satyam-hero-480-[\w-]+\.webp$/);
        const large = find(/satyam-hero-736-[\w-]+\.webp$/);
        if (small && large) {
          tags.push({
            tag: 'link',
            attrs: { rel: 'preload', as: 'image', imagesrcset: `/${small} 480w, /${large} 736w`, imagesizes: HERO_SIZES, fetchpriority: 'high' },
            injectTo: 'head',
          });
        }
        // rendered straight after the hero, so fetch it alongside the main script, not after it
        const below = find(/BelowFold-[\w-]+\.js$/);
        if (below) tags.push({ tag: 'link', attrs: { rel: 'modulepreload', href: `/${below}`, crossorigin: true }, injectTo: 'head' });

        const sameAs = Object.values(site.links).filter(Boolean);
        const person = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: site.name,
          jobTitle: 'DevOps Engineer',
          worksFor: { '@type': 'Organization', name: 'Kimbal' },
          address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
          knowsAbout: ['DevOps', 'DevSecOps', 'Cloud security', 'AWS', 'CI/CD', 'Linux', 'Cybersecurity'],
          sameAs,
          ...(site.url ? { url: site.url, image: `${site.url}/og.png` } : {}),
        };
        // a data block, not a script the browser runs, so the Content Security Policy is unaffected
        tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(person).replace(/</g, '\\u003c'), injectTo: 'head' });
        if (site.url) {
          tags.push({ tag: 'link', attrs: { rel: 'canonical', href: `${site.url}/` }, injectTo: 'head' });
          tags.push({ tag: 'meta', attrs: { property: 'og:url', content: `${site.url}/` }, injectTo: 'head' });
          tags.push({ tag: 'meta', attrs: { property: 'og:image', content: `${site.url}/og.png` }, injectTo: 'head' });
          tags.push({ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' });
          tags.push({ tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' });
          tags.push({ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' });
        }

        // the production build has the hashed picture names; the dev server gets a plain card
        const root =
          small && large
            ? `<div id="root">${staticHero(small, large, HERO_SIZES)}</div><div class="boot-curtain" aria-hidden="true">${logo()}</div>${oldBrowserNote()}`
            : `<div id="root"><div class="boot">${escape(site.name)}</div></div>`;
        return { html: html.replace('<div id="root"></div>', root), tags };
      },
    },
  };
}
