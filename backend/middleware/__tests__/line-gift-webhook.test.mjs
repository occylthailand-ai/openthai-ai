
// ทำแทน — Chairman order (Engineering) 8 Dec 2026 (a):
// verify the LINE webhook writes anonymous line_gift_events rows (gift_ask,
// gift_ideas / gift_fallback, 👍/👎 rating, follow) by driving the REAL Express
// webhook handler with a signed request and a MOCK Supabase REST endpoint.
// Nothing here touches production Supabase.
// Run: node --test backend/middleware/__tests__/line-gift-webhook.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SECRET = 'gift-webhook-test-secret';
const FAKE_UID = 'U' + 'b'.repeat(32); // fake 33-char LINE userId

// Mock Supabase REST: records every request; answers 201 to inserts.
function startMockSupabase() {
  const requests = [];
  const srv = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, body, headers: req.headers });
      res.statusCode = req.method === 'POST' ? 201 : 200;
      res.setHeader('content-range', '0-0/0');
      res.end(req.method === 'GET' ? '[]' : '');
    });
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({
    srv, requests, base: 'http://127.0.0.1:' + srv.address().port,
  })));
}

function startBackend(extraEnv) {
  const script = "const { app } = await import(" + JSON.stringify(pathToFileURL(join(backendDir, 'server.js')).href) + ");\n"
    + "const srv = app.listen(0, '127.0.0.1', () => console.log('PORT=' + srv.address().port));";
  const child = spawn(process.execPath, ['--input-type=module', '-e', script], {
    cwd: backendDir,
    env: { PATH: process.env.PATH, HOME: '/tmp', VERCEL: '1', DISABLE_RATE_LIMIT: '1', ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    let out = '', err = '';
    const t = setTimeout(() => { child.kill(); reject(new Error('backend did not start\n' + err)); }, 20000);
    child.stderr.on('data', (d) => { err += d; });
    child.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/PORT=(\d+)/);
      if (m) { clearTimeout(t); resolve({ child, base: 'http://127.0.0.1:' + m[1] }); }
    });
    child.on('exit', (code) => { clearTimeout(t); reject(new Error('backend exited (' + code + ')\n' + err)); });
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe('LINE webhook → line_gift_events insert path (mocked Supabase)', () => {
  let mock, backend;

  before(async () => {
    mock = await startMockSupabase();
    backend = await startBackend({
      LINE_CHANNEL_SECRET: SECRET,
      LINE_CHANNEL_TOKEN: 'dummy-line-token',
      SUPABASE_URL: mock.base,
      SUPABASE_SERVICE_KEY: 'dummy-service-key',
    });
  });
  after(() => { backend?.child.kill(); mock?.srv.close(); });

  async function signedPost(events, { sign = true } = {}) {
    const body = JSON.stringify({ destination: 'U0', events });
    const headers = { 'content-type': 'application/json' };
    if (sign) headers['x-line-signature'] = createHmac('sha256', SECRET).update(body).digest('base64');
    const r = await fetch(backend.base + '/api/line/webhook', { method: 'POST', headers, body });
    return r.status;
  }

  function giftInserts() {
    return mock.requests
      .filter((q) => q.method === 'POST' && q.url.startsWith('/rest/v1/line_gift_events'))
      .map((q) => ({ row: JSON.parse(q.body || '{}'), headers: q.headers }));
  }

  async function waitForGiftInserts(n, timeoutMs = 10000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end && giftInserts().length < n) await sleep(100);
    return giftInserts();
  }

  const source = { type: 'user', userId: FAKE_UID };

  it('records gift_ask, gift_fallback/gift_ideas, rate_up, rate_down and follow — event name only', async () => {
    assert.equal(await signedPost([{ type: 'message', replyToken: 'r1', source, message: { type: 'text', id: '1', text: 'ของขวัญให้แฟนหน่อย' } }]), 200);
    assert.equal(await signedPost([{ type: 'message', replyToken: 'r2', source, message: { type: 'text', id: '2', text: 'ของขวัญให้แม่ งบ 500 บาท วันปีใหม่' } }]), 200);
    assert.equal(await signedPost([{ type: 'postback', replyToken: 'r3', source, postback: { data: 'tt_rate=up' } }]), 200);
    assert.equal(await signedPost([{ type: 'postback', replyToken: 'r4', source, postback: { data: 'tt_rate=down' } }]), 200);
    assert.equal(await signedPost([{ type: 'follow', replyToken: 'r5', source }]), 200);

    const inserts = await waitForGiftInserts(5);
    const events = inserts.map((i) => i.row.event).sort();
    assert.deepEqual(events, ['follow', 'gift_ask', 'gift_fallback', 'rate_down', 'rate_up'],
      'expected one anonymous row per gift-picker step, got ' + JSON.stringify(events));

    for (const i of inserts) {
      assert.deepEqual(Object.keys(i.row), ['event'], 'row must contain only the event name (PDPA)');
      assert.ok(!JSON.stringify(i.row).includes(FAKE_UID), 'no LINE userId in gift event row');
      assert.equal(i.headers.apikey, 'dummy-service-key');
    }
  });

  it('does not record anything for an unsigned webhook (401)', async () => {
    const before = giftInserts().length;
    assert.equal(await signedPost([{ type: 'message', replyToken: 'r6', source, message: { type: 'text', id: '6', text: 'ของขวัญให้แม่ งบ 500 บาท วันเกิด' } }], { sign: false }), 401);
    await sleep(500);
    assert.equal(giftInserts().length, before);
  });

  it('ordinary chat does not create gift events', async () => {
    const before = giftInserts().length;
    assert.equal(await signedPost([{ type: 'message', replyToken: 'r7', source, message: { type: 'text', id: '7', text: 'สวัสดีครับ วันนี้อากาศดี' } }]), 200);
    await sleep(1500);
    assert.equal(giftInserts().length, before);
  });
});
