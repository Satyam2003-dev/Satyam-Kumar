import { defineConfig, loadEnv, type Plugin, type Connect } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { clientIp, handleContact } from './server/contact';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { firstPaint } from './vite-first-paint';
import { existsSync } from 'node:fs';
import { site } from './src/data/profile';

/**
 * Your newest Medium posts, read from the public RSS feed when the site is built
 * (so visitors never wait on Medium, and the Content Security Policy is unchanged).
 * If the feed cannot be reached the module exports null and the hand-written list in
 * src/data/profile.ts is shown instead. Each Vercel deploy refreshes the list.
 */
function mediumPosts(): Plugin {
  const id = 'virtual:medium-posts';
  const resolved = '\0' + id;
  let cached: Promise<string> | null = null;
  // Medium tags are lower case: spell the usual ones the way they are written
  const NAMES: Record<string, string> = { devops: 'DevOps', devsecops: 'DevSecOps', aws: 'AWS', ai: 'AI', 'cyber security': 'Cybersecurity', cybersecurity: 'Cybersecurity', linux: 'Linux', 'ci cd': 'CI/CD' };
  const decode = (s = '') =>
    s
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .trim();
  const load = async () => {
    const handle = site.links.medium.match(/medium\.com\/(@[\w.-]+)/)?.[1];
    if (!handle || process.env.SKIP_MEDIUM) return null;
    try {
      const res = await fetch(`https://medium.com/feed/${handle}`, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return null;
      const xml = await res.text();
      const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
        .map(([, item]) => {
          const get = (tag: string) => decode(item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]);
          const tag = get('category').replace(/-/g, ' ');
          return {
            title: get('title'),
            url: get('link').split('?')[0],
            tag: tag ? (NAMES[tag] ?? tag.replace(/\b\w/g, (c) => c.toUpperCase())) : 'Article',
          };
        })
        .filter((p) => p.title && p.url.startsWith('https://medium.com/'))
        .slice(0, 3);
      return posts.length ? posts : null;
    } catch {
      return null;
    }
  };
  return {
    name: 'medium-posts',
    resolveId: (source) => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      cached ??= load().then((posts) => {
        this.info(posts ? `Medium: ${posts.length} latest posts` : 'Medium feed unavailable: using the list in profile.ts');
        return `export default ${JSON.stringify(posts)};`;
      });
      return cached;
    },
  };
}

// Same policy as vercel.json, applied to `npm run preview`
// so the production build is tested under the real Content Security Policy.
// If you edit the inline theme script in index.html, update the sha256 hash here and in both host configs.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'sha256-Egssb8iCKMMUqfnhJL4NekXsWlkbc09RpmxnLOxN2cU='",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' https://api.open-meteo.com",
  "media-src 'self'",
  "worker-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  // vercel.json also sends `upgrade-insecure-requests` and HSTS preload;
  // they are left out here because the local preview runs on plain http://localhost.
].join('; ');

/**
 * Serves /api/contact from the dev and preview servers with the same handler the
 * Vercel function uses. Without RESEND_API_KEY it runs in dry-run mode
 * (validates and logs to this terminal, sends nothing).
 */
function contactApi(env: Record<string, string>): Plugin {
  const middleware: Connect.NextHandleFunction = async (req: IncomingMessage, res: ServerResponse, next) => {
    if (!req.url?.startsWith('/api/contact')) return next();
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const c of req) {
      size += (c as Buffer).length;
      // the handler refuses anything over 12 KB; never buffer an endless upload
      if (size > 64_000) return void res.writeHead(413).end();
      chunks.push(c as Buffer);
    }
    const headers = new Headers();
    for (const [k, val] of Object.entries(req.headers)) if (typeof val === 'string') headers.set(k, val);
    const request = new Request(`http://${req.headers.host}${req.url}`, {
      method: req.method,
      headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    });
    const localEnv = { ...process.env, ...env, CONTACT_DRY_RUN: env.RESEND_API_KEY ? env.CONTACT_DRY_RUN : '1' };
    const response = await handleContact(request, localEnv, clientIp(headers) === 'unknown' ? req.socket.remoteAddress ?? 'local' : clientIp(headers));
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(await response.text());
  };
  // one bad request must never take the local server down
  const safe: Connect.NextHandleFunction = (req, res, next) =>
    void Promise.resolve(middleware(req, res, next)).catch((err) => {
      console.error('[contact] request failed', err);
      if (!res.headersSent) res.writeHead(400);
      res.end();
    });
  return {
    name: 'contact-api',
    configureServer: (server) => void server.middlewares.use(safe),
    configurePreviewServer: (server) => void server.middlewares.use(safe),
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), firstPaint(), mediumPosts(), contactApi(loadEnv(mode, process.cwd(), ''))],
  define: {
    // the hero shows a "Download résumé" button once public/resume.pdf exists
    __RESUME__: JSON.stringify(existsSync('public/resume.pdf') ? '/resume.pdf' : ''),
  },
  server: { port: 5173 },
  preview: {
    headers: {
      'Content-Security-Policy': CSP,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
    },
  },
  build: {
    // the oldest browsers Tailwind v4 supports; also sets the CSS syntax level and prefixes
    target: ['chrome111', 'edge111', 'firefox128', 'safari16.4'],
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 520,
  },
}));
