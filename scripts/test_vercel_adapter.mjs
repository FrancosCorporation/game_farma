import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

process.env.NVIDIA_API_KEY = '';
process.env.LLAMA_BASE_URL = 'http://127.0.0.1:1/v1';
process.env.HOST = '127.0.0.1';
process.env.PORT = '4199';

const [
  { default: healthHandler },
  { default: readyHandler },
  { default: primaryModelsHandler },
  { default: primaryChatHandler },
  { default: fallbackHandler },
  { default: nextCaseHandler },
  { default: nextCaseAliasHandler },
] = await Promise.all([
  import('../api/healthz.js'),
  import('../api/readyz.js'),
  import('../api/llm/primary/models.js'),
  import('../api/llm/primary/chat/completions.js'),
  import('../api/llm/fallback.js'),
  import('../api/case/next.js'),
  import('../api/cases/next.js'),
]);

await assert.rejects(fetch('http://127.0.0.1:4199/', { signal: AbortSignal.timeout(300) }), 'importing Vercel handlers must not start the standalone server');

const routes = new Map([
  ['/healthz', healthHandler],
  ['/readyz', readyHandler],
  ['/api/llm/primary/models', primaryModelsHandler],
  ['/api/llm/primary/chat/completions', primaryChatHandler],
  ['/api/llm/fallback', fallbackHandler],
  ['/api/case/next', nextCaseHandler],
  ['/cases/next', nextCaseAliasHandler],
]);
const server = createServer((req, res) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  const handler = routes.get(pathname);
  if (handler) return handler(req, res);
  res.writeHead(404).end();
});
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const base = `http://127.0.0.1:${server.address().port}`;

try {
  const health = await fetch(`${base}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const readiness = await fetch(`${base}/readyz`);
  assert.equal(readiness.status, 200);
  assert.deepEqual(await readiness.json(), { status: 'ready' });

  const primary = await fetch(`${base}/api/llm/primary/models`);
  assert.equal(primary.status, 200);
  assert.deepEqual(await primary.json(), { data: [], available: false });

  const primaryWrongOrigin = await fetch(`${base}/api/llm/primary/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.invalid' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'test' }] }),
  });
  assert.equal(primaryWrongOrigin.status, 403, 'primary chat keeps the same-origin guard');

  for (const path of ['/api/case/next', '/cases/next']) {
    const nextCase = await fetch(`${base}${path}`, { method: 'POST' });
    assert.equal(nextCase.status, 200);
    const caseDto = await nextCase.json();
    assert.equal(typeof caseDto.id, 'string');
    assert.equal(Number.isSafeInteger(caseDto.seed), true);
    assert.deepEqual(Object.keys(caseDto).sort(), ['id', 'seed']);
  }

  const fallback = await fetch(`${base}/api/llm/fallback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'test' }] }),
  });
  assert.equal(fallback.status, 503, 'fallback fails closed without a server-side NVIDIA key');

  const proxiedFallback = await fetch(`${base}/api/llm/fallback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://francoscorporation.ddns.net',
      'X-Farma-Original-Host': 'francoscorporation.ddns.net',
    },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'test' }] }),
  });
  assert.equal(proxiedFallback.status, 503, 'fallback accepts the original public host forwarded by Caddy');

  const wrongOrigin = await fetch(`${base}/api/llm/fallback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.invalid' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'test' }] }),
  });
  assert.equal(wrongOrigin.status, 403, 'fallback keeps the same-origin guard');

  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.framework, 'vite');
  assert.equal(config.buildCommand, 'npm run build');
  assert.equal(config.outputDirectory, 'dist');
  assert.equal(config.functions['api/**/*.js'].maxDuration, 60);
  assert.equal(config.functions['api/**/*.js'].includeFiles, 'dist/index.html');
  assert.deepEqual(config.rewrites, [
    { source: '/healthz', destination: '/api/healthz' },
    { source: '/readyz', destination: '/api/readyz' },
    { source: '/cases/next', destination: '/api/cases/next' },
  ]);

  console.log('PASS Vercel adapter: isolated import, health/readiness, explicit case/LLM routes, unavailable primary, NVIDIA fail-closed, origin guards, and build config');
} finally {
  await new Promise((resolve) => server.close(resolve));
}
