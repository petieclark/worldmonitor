import express from 'express';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const app = express();
const PORT = Number(process.env.PORT || 19200);

function toNodeHeaders(req) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (value != null) {
      headers.set(key, value);
    }
  }
  return headers;
}

async function readBody(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return undefined;
  return Buffer.concat(chunks);
}

async function sendWebResponse(nodeRes, webRes) {
  nodeRes.status(webRes.status);
  webRes.headers.forEach((value, key) => nodeRes.setHeader(key, value));
  if (!webRes.body) {
    nodeRes.end();
    return;
  }
  const buf = Buffer.from(await webRes.arrayBuffer());
  nodeRes.end(buf);
}

async function invokeApiHandler(req, res, modulePath) {
  const mod = await import(pathToFileURL(modulePath).href);
  const handler = mod.default;
  if (typeof handler !== 'function') {
    res.status(500).json({ error: 'API handler missing default export' });
    return;
  }

  const body = await readBody(req);
  const request = new Request(new URL(req.originalUrl || req.url, `${req.protocol}://${req.get('host')}`), {
    method: req.method,
    headers: toNodeHeaders(req),
    body,
    duplex: body ? 'half' : undefined,
  });

  const result = await handler(request);
  if (result instanceof Response) {
    await sendWebResponse(res, result);
    return;
  }

  return handler(req, res);
}

const apiDir = path.join(rootDir, 'api');
const apiFiles = (await fs.readdir(apiDir)).filter((name) => name.endsWith('.js') && !name.startsWith('_'));

for (const file of apiFiles) {
  const routePath = `/api/${file.replace(/\.js$/, '')}`;
  const modulePath = path.join(apiDir, file);
  app.all(routePath, async (req, res) => {
    try {
      await invokeApiHandler(req, res, modulePath);
    } catch (error) {
      console.error(`[worldmonitor] API error for ${routePath}`, error);
      if (!res.headersSent) res.status(500).json({ error: 'Internal Server Error' });
    }
  });
}

app.use(express.static(distDir));
app.use(express.static(publicDir));
app.get('/healthz', (_req, res) => {
  res.json({ ok: true });
});
app.get(/^(?!\/api\/).*/, (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[worldmonitor] listening on http://0.0.0.0:${PORT}`);
});
