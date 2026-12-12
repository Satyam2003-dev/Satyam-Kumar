import { defineConfig, loadEnv, type Plugin, type Connect } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { clientIp, handleContact } from './server/contact';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { firstPaint } from './vite-first-paint';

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
  plugins: [react(), tailwindcss(), firstPaint(), contactApi(loadEnv(mode, process.cwd(), ''))],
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
