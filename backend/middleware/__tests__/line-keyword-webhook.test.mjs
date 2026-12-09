
// ทำแทน — 12.12 campaign keyword entry in the REAL LINE webhook handler.
// Outbound calls (LINE reply API, Supabase REST) are intercepted by a preload,
// so nothing leaves the machine. Run: node --test backend/middleware/__tests__/line-keyword-webhook.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { campaignKeywordReply, giftReply, giftEntryQuickReply } from '../../gift-assistant.js';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const preload = pathToFileURL(join(backendDir, 'middleware/__tests__/helpers/mock-outbound-fetch.mjs')).href;
const SECRET = 'keyword-webhook-test-secret';
const FAKE_UID = 'U' + 'c'.repeat(32);
const MOCK_SUPABASE = 'http://mock-supabase.invalid';

function startCapture() {
  const calls = [];
  const srv = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => { calls.push(JSON.parse(body || '{}')); res.statusCode = 200; res.end(''); });
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ srv, calls, base: 'http://127.0.0.1:' + srv.address().port })));
}

function startBackend(extraEnv) {
  const script = "const { app } = await import(" + JSON.stringify(pathToFileURL(join(backendDir, 'server.js')).href) + ");\n"
    + "const srv = app.listen(0, '127.0.0.1', () => console.log('PORT=' + srv.address().port));";
  const child = spawn(process.execPath, ['--import', preload, '--input-type=module', '-e', script], {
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

describe('LINE webhook → 12.12 / ปีใหม่ keyword entry', () => {
  let cap, backend;
  before(async () => {
    cap = await startCapture();
    backend = await startBackend({
      LINE_CHANNEL_SECRET: SECRET,
      LINE_CHANNEL_TOKEN: 'dummy-line-token',
      SUPABASE_URL: MOCK_SUPABASE,
      SUPABASE_SERVICE_KEY: 'dummy-service-key',
      MOCK_CAPTURE_URL: cap.base,
      MOCK_SUPABASE_URL: MOCK_SUPABASE,
    });
  });
  after(() => { backend?.child.kill(); cap?.srv.close(); });

  let n = 0;
  async function send(text, { sign = true } = {}) {
    n++;
    const body = JSON.stringify({ destination: 'U0', events: [{ type: 'message', replyToken: 'rt' + n, source: { type: 'user', userId: FAKE_UID }, message: { type: 'text', id: String(n), text } }] });
    const headers = { 'content-type': 'application/json' };
    if (sign) headers['x-line-signature'] = createHmac('sha256', SECRET).update(body).digest('base64');
    return (await fetch(backend.base + '/api/line/webhook', { method: 'POST', headers, body })).status;
  }
  const replies = () => cap.calls.filter((c) => c.url === 'https://api.line.me/v2/bot/message/reply').map((c) => JSON.parse(c.body).messages);
  const giftRows = () => cap.calls.filter((c) => c.url.startsWith(MOCK_SUPABASE + '/rest/v1/line_gift_events') && c.method === 'POST').map((c) => JSON.parse(c.body));
  async function waitFor(fn, count, timeoutMs = 8000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end && fn().length < count) await sleep(50);
    return fn();
  }

  it('bare "1212", "12.12", "๑๒๑๒" and "ปีใหม่" get the keyword reply + budget buttons, logged as gift_ask', async () => {
    const cases = ['1212', ' 12.12 ', '๑๒๑๒', 'ปีใหม่'];
    for (const t of cases) assert.equal(await send(t), 200);
    const r = await waitFor(replies, cases.length);
    assert.equal(r.length, cases.length);
    cases.forEach((t, i) => {
      const k = campaignKeywordReply(t);
      assert.equal(r[i].length, 1);
      assert.equal(r[i][0].type, 'text');
      assert.equal(r[i][0].text, k.text, t);
      assert.deepEqual(r[i][0].quickReply, k.quickReply, t);
    });
    const rows = await waitFor(giftRows, cases.length);
    assert.deepEqual(rows, cases.map(() => ({ event: 'gift_ask' })));
  });

  it('bare "ของขวัญ" keeps its existing text and gains the budget buttons', async () => {
    const before = replies().length;
    assert.equal(await send('ของขวัญ'), 200);
    const r = await waitFor(replies, before + 1);
    const msg = r[before][0];
    assert.equal(msg.text, giftReply('ของขวัญ').text);
    assert.deepEqual(msg.quickReply, giftEntryQuickReply('ของขวัญ'));
  });

  it('partial matches keep the existing flow (no keyword reply, no buttons)', async () => {
    for (const t of ['ของขวัญ 1212', 'ปีใหม่นี้ไปเที่ยวไหนดี', 'สวัสดีครับ วันนี้อากาศดี']) {
      const before = replies().length;
      const rowsBefore = giftRows().length;
      assert.equal(await send(t), 200);
      const r = await waitFor(replies, before + 1);
      const msg = r[before][0];
      const g = giftReply(t);
      if (g?.kind === 'ask') assert.equal(msg.text, g.text);
      else assert.ok(!msg.text.includes('12.12 นี้ ให้ทำแทน'), t);
      assert.equal(msg.quickReply, undefined, t);
      await sleep(300);
      assert.equal(giftRows().length - rowsBefore, g?.kind === 'ask' ? 1 : 0, t);
    }
  });

  it('unsigned webhook is still rejected (401) and sends nothing', async () => {
    const before = replies().length;
    assert.equal(await send('1212', { sign: false }), 401);
    await sleep(500);
    assert.equal(replies().length, before);
  });
});
