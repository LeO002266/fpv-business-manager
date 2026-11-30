import type { IncomingMessage, ServerResponse } from 'node:http';

let adapterPromise: Promise<unknown> | null = null;
let cachedApp: ((req: IncomingMessage, res: ServerResponse) => unknown) | null = null;

async function getServerApp() {
  if (!cachedApp) {
    const serverMod = await import('../dist-server/index.js');
    cachedApp = serverMod.app;
  }
  if (!adapterPromise) {
    const dbMod = await import('../dist-server/db/index.js');
    adapterPromise = dbMod.createAdapter().catch((err: unknown) => {
      adapterPromise = null;
      throw err;
    });
  }
  await adapterPromise;
  return cachedApp;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const app = await getServerApp();

    // Restore the real requested API path if rewritten by Vercel
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const pathParam = parsedUrl.searchParams.get('path') || parsedUrl.searchParams.get('__path');
    const matchedPath = (req.headers['x-matched-path'] as string) ||
                        (req.headers['x-forwarded-uri'] as string) ||
                        (req.headers['x-real-path'] as string);

    if (pathParam) {
      const cleanPath = pathParam.replace(/^\/+/, '');
      req.url = '/api/' + cleanPath;
    } else if (matchedPath && (matchedPath.startsWith('/api') || matchedPath.startsWith('/auth'))) {
      req.url = matchedPath;
    }

    await app(req, res);
  } catch (err) {
    console.error('[FPV] Serverless handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      const message = err instanceof Error ? err.message : 'Internal server error';
      res.end(JSON.stringify({ error: 'Server initialization failed', details: message }));
    }
  }
}
