import type { HtmlTagDescriptor, Plugin } from 'vite';
import { site } from './src/data/profile';

/**
 * Faster opening:
 *  1. paints the name and links straight from the HTML, before any JavaScript arrives
 *     (React replaces it on mount). Very old browsers that cannot run the site, such as
 *     those on button phones, keep this page and its working links;
 *  2. preloads the fonts, the hero picture and the below-the-fold chunk, which the browser
 *     would otherwise only discover after the JavaScript had run;
 *  3. describes the page for search engines and link previews (JSON-LD, and the
 *     canonical link and share image once `site.url` is set in src/data/profile.ts).
 */

// plain CSS on purpose: old engines ignore the layered stylesheet the app uses
const style = `
.boot{position:fixed;top:0;right:0;bottom:0;left:0;overflow:auto;display:flex;flex-direction:column;padding:12px;box-sizing:border-box;background:#c8e5f2;color:#18233a;font-family:system-ui,-apple-system,'Segoe UI',Arial,sans-serif;text-align:center;line-height:1.4}
.boot>div{margin:auto;max-width:100%;word-wrap:break-word}
.boot h1{margin:0;font-size:28px;line-height:1.2}
.boot p{margin:8px 0 0;font-size:14px}
.boot a{display:inline-block;margin:4px 6px;font-size:14px;font-weight:700;color:#4c2db3}
.boot .boot-old{opacity:0;font-size:12px;animation:boot-old .3s 12s forwards}
@keyframes boot-old{to{opacity:1}}
html[data-theme=dark] .boot{background:#1f2a40;color:#eef2f8}
html[data-theme=dark] .boot a{color:#c7f04a}`;

const escape = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function splash() {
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
  return `<div class="boot"><div><h1>${escape(site.name)}</h1><p>DevOps Engineer · ${escape(site.location)}</p><p>${links}</p><p class="boot-old">Still seeing this? This browser cannot run the full animated site, but the links above work.</p></div></div>`;
}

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
            // imagesizes must match HERO_SIZES in src/sections/Hero.tsx
            attrs: { rel: 'preload', as: 'image', imagesrcset: `/${small} 480w, /${large} 736w`, imagesizes: '(min-width: 1800px) 21vw, (min-width: 1024px) 320px, 63vw', fetchpriority: 'high' },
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

        return { html: html.replace('<div id="root"></div>', `<div id="root">${splash()}</div>`), tags };
      },
    },
  };
}
