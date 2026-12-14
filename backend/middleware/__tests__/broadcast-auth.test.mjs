// Locks on endpoints that can send/broadcast LINE messages.
// Boots the real Express app like server-boot.test.mjs and stubs outbound LINE calls
// via helpers/mock-outbound-fetch.mjs, so nothing leaves the machine.
// Uses test-only dummy key values, never real secrets.
// Run: node --test backend/middleware/__tests__/broadcast-auth.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const preload = pathToFileURL(join(backendDir, 'middleware/__tests__/helpers/mock-outbound-fetch.mjs')).href;

const ADMIN = 'broadcast-test-admin-key';
const CRON = 'broadcast-test-cron-secret';
const DUMMY_LINE = 'dummy-line-token-for-tests';

function startCapture() {
  const calls = [];
  const srv = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => { calls.push(JSON.parse(body || '{}')); res.statusCode = 200; res.end(''); });
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ srv, calls, base: 'http://127.0.0.1:' + srv.address().port })));
}

function startServer(extraEnv = {}) {
  const script = `
    const { app } = await import(${JSON.stringify(pathToFileURL(join(backendDir, 'server.js')).href)});
    const srv = app.listen(0, '127.0.0.1', () => console.log('PORT=' + srv.address().port));
  `;
  const child = spawn(process.execPath, ['--import', preload, '--input-type=module', '-e', script], {
    cwd: backendDir,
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

const CONTENT = { content: 'test message', platform: 'line', scheduled_at: '2099-01-01T00:00:00Z', to: 'Udummy', message: 'test message' };

// [method, path, cron?]
const ENDPOINTS = [
  ['POST', '/api/integrations/line/publish', false],
  ['POST', '/api/scheduler/create', false],
  ['GET', '/api/scheduler/process', true],
  ['POST', '/api/scheduler/process', true],
  ['POST', '/api/scheduler/execute/sch_none', false],
  ['GET', '/api/autopost/process', true],
  ['POST', '/api/line/send', false],
];

const isSend = (c) => /api\.line\.me\/v2\/bot\/message\/(broadcast|push|multicast|narrowcast)/.test(c.url);

function call(base, method, path, headers = {}, body) {
  const h = { ...headers };
  const opts = { method, headers: h };
  if (method !== 'GET') {
    h['content-type'] = 'application/json';
    opts.body = JSON.stringify(body ?? CONTENT);
  }
  return fetch(base + path, opts);
}

describe('broadcast/send endpoints are locked (ADMIN_KEY + CRON_SECRET set)', () => {
  let srv, cap;
  before(async () => {
    cap = await startCapture();
    srv = await startServer({ ADMIN_KEY: ADMIN, CRON_SECRET: CRON, LINE_CHANNEL_TOKEN: DUMMY_LINE, MOCK_CAPTURE_URL: cap.base });
  });
  after(() => { srv?.child.kill(); cap?.srv.close(); });

  for (const [method, path] of ENDPOINTS) {
    it(`${method} ${path} → 401 without key, no LINE call`, async () => {
      const before = cap.calls.filter(isSend).length;
      const r = await call(srv.base, method, path);
      assert.equal(r.status, 401);
      await new Promise(r => setTimeout(r, 100));
      assert.equal(cap.calls.filter(isSend).length, before, 'no LINE send/broadcast call');
    });
    it(`${method} ${path} → 401 with wrong key, no LINE call`, async () => {
      const before = cap.calls.filter(isSend).length;
      const r = await call(srv.base, method, path, { 'x-admin-key': 'wrong', authorization: 'Bearer wrong' });
      assert.equal(r.status, 401);
      await new Promise(r => setTimeout(r, 100));
      assert.equal(cap.calls.filter(isSend).length, before);
    });
    it(`${method} ${path} passes the guard with x-admin-key`, async () => {
      const r = await call(srv.base, method, path, { 'x-admin-key': ADMIN });
      assert.notEqual(r.status, 401);
    });
  }

  for (const [method, path, cron] of ENDPOINTS) {
    it(`${method} ${path} ${cron ? 'passes' : 'rejects'} Bearer CRON_SECRET`, async () => {
      const r = await call(srv.base, method, path, { authorization: `Bearer ${CRON}` });
      if (cron) assert.notEqual(r.status, 401);
      else assert.equal(r.status, 401);
    });
  }

  it('POST /api/autopost/queue still requires auth (401)', async () => {
    const r = await call(srv.base, 'POST', '/api/autopost/queue', {}, CONTENT);
    assert.equal(r.status, 401);
  });
});

describe('guard fails closed when secrets are unset', () => {
  let srv, cap;
  before(async () => {
    cap = await startCapture();
    srv = await startServer({ LINE_CHANNEL_TOKEN: DUMMY_LINE, MOCK_CAPTURE_URL: cap.base });
  });
  after(() => { srv?.child.kill(); cap?.srv.close(); });

  for (const [method, path] of ENDPOINTS) {
    it(`${method} ${path} → 401 with no key / empty key / empty Bearer`, async () => {
      assert.equal((await call(srv.base, method, path)).status, 401);
      assert.equal((await call(srv.base, method, path, { 'x-admin-key': '' })).status, 401);
      assert.equal((await call(srv.base, method, path, { authorization: 'Bearer ' })).status, 401);
      assert.equal((await call(srv.base, method, path, { authorization: 'Bearer undefined' })).status, 401);
    });
  }
  it('no LINE send/broadcast call was made', async () => {
    await new Promise(r => setTimeout(r, 150));
    assert.equal(cap.calls.filter(isSend).length, 0);
  });
});
