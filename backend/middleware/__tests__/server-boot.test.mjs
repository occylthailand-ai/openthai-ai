// Boots the real Express app with NO env vars (like a fresh Vercel deploy) and
// checks /api/health and the LINE webhook signature gate end-to-end.
// Run: node --test backend/middleware/__tests__/server-boot.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SECRET = 'boot-test-secret';

function startServer(extraEnv = {}) {
  const script = `
    const { app } = await import(${JSON.stringify(pathToFileURL(join(backendDir, 'server.js')).href)});
    const srv = app.listen(0, '127.0.0.1', () => console.log('PORT=' + srv.address().port));
  `;
  const child = spawn(process.execPath, ['--input-type=module', '-e', script], {
    cwd: backendDir,
    // Minimal env: VERCEL=1 so server.js does not call listen() itself and writes to /tmp.
    env: { PATH: process.env.PATH, HOME: process.env.HOME || '/tmp', VERCEL: '1', DISABLE_RATE_LIMIT: '1', ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    let out = '', err = '';
    const t = setTimeout(() => { child.kill(); reject(new Error('server did not start\n' + err)); }, 20000);
    child.stderr.on('data', d => { err += d; });
    child.stdout.on('data', d => {
      out += d;
      const m = out.match(/PORT=(\d+)/);
      if (m) { clearTimeout(t); resolve({ child, base: `http://127.0.0.1:${m[1]}` }); }
    });
    child.on('exit', code => { clearTimeout(t); reject(new Error(`server exited (${code}) before listening\n${err}`)); });
  });
}

describe('server boots without any env vars', () => {
  let srv;
  before(async () => { srv = await startServer(); });
  after(() => srv?.child.kill());

  it('GET /api/health → 200 JSON, no secret values', async () => {
    const r = await fetch(`${srv.base}/api/health`);
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.status, 'ok');
    assert.equal(typeof d.line_webhook_secret, 'boolean');
  });

  it('LINE webhook → 503 when LINE_CHANNEL_SECRET is unset', async () => {
    const r = await fetch(`${srv.base}/api/line/webhook`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"events":[]}',
    });
    assert.equal(r.status, 503);
  });
});

describe('LINE webhook with secret configured', () => {
  let srv;
  before(async () => { srv = await startServer({ LINE_CHANNEL_SECRET: SECRET }); });
  after(() => srv?.child.kill());
  const body = '{"destination":"U0","events":[]}';
  const post = headers => fetch(`${srv.base}/api/line/webhook`, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body,
  });

  it('401 without X-Line-Signature', async () => {
    assert.equal((await post({})).status, 401);
  });
  it('401 with a wrong signature', async () => {
    assert.equal((await post({ 'x-line-signature': 'AAAA' })).status, 401);
  });
  it('200 with a valid signature', async () => {
    const sig = createHmac('sha256', SECRET).update(body).digest('base64');
    assert.equal((await post({ 'x-line-signature': sig })).status, 200);
  });
});
