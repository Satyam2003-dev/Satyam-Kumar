import type { HtmlTagDescriptor, Plugin } from 'vite';
import { site } from './src/data/profile';

/**
 * Faster opening:
 *  1. paints the name and links straight from the HTML, before any JavaScript arrives
 *     (React replaces it on mount). Very old browsers that cannot run the site, such as
 *     those on button phones, keep this page and its working links;
 *  2. preloads the fonts and hero picture, which the browser would otherwise only
 *     discover after the JavaScript had run.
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
            attrs: { rel: 'preload', as: 'image', imagesrcset: `/${small} 480w, /${large} 736w`, imagesizes: '(min-width: 1800px) 23vw, (min-width: 1024px) 350px, 70vw', fetchpriority: 'high' },
            injectTo: 'head',
          });
        }
        return { html: html.replace('<div id="root"></div>', `<div id="root">${splash()}</div>`), tags };
      },
    },
  };
}
