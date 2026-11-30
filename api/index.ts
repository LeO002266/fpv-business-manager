import type { IncomingMessage, ServerResponse } from 'node:http';
import { app } from '../server/src/index.js';
import { createAdapter } from '../server/src/db/index.js';

let adapterPromise: Promise<unknown> | null = null;

function ensureAdapter(): Promise<unknown> {
  if (!adapterPromise) {
    adapterPromise = createAdapter().catch((err) => {
      adapterPromise = null;
      throw err;
    });
  }
  return adapterPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await ensureAdapter();
  } catch (err) {
    console.error('[FPV] Database initialization failed:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      const message = err instanceof Error ? err.message : 'Database connection failed';
      res.end(JSON.stringify({ error: 'Database connection failed', details: message }));
    }
    return;
  }

  // Restore the real requested API path if rewritten by Vercel
  const parsedUrl = new URL(req.url || '/', 'http://localhost');
  const pathParam = parsedUrl.searchParams.get('path') || parsedUrl.searchParams.get('__path');
  const matchedPath = (req.headers['x-matched-path'] as string) ||
                      (req.headers['x-forwarded-uri'] as string) ||
                      (req.headers['x-real-path'] as string);

  if (pathParam) {
    // If vercel.json passed ?path=auth/login, restore /api/auth/login
    const cleanPath = pathParam.replace(/^\/+/, '');
    req.url = '/api/' + cleanPath;
  } else if (matchedPath && (matchedPath.startsWith('/api') || matchedPath.startsWith('/auth'))) {
    req.url = matchedPath;
  }

  await app(req, res);
}
