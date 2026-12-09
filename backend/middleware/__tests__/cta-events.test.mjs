// Anonymous website CTA click counter (LINE add-friend button).
// Run: node --test backend/middleware/__tests__/cta-events.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { createCtaEventStore, CTA_EVENTS, CTA_PAGES } from '../../cta-events.js';

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const env = { SUPABASE_URL: 'https://sb.example', SUPABASE_SERVICE_KEY: 'k' };

describe('cta event store', () => {
  it('accepts only whitelisted { name, page } and ignores extra fields', () => {
    const s = createCtaEventStore({ env });
    assert.deepEqual(s.parse({ name: 'line_cta_click', page: 'home' }), { name: 'line_cta_click', page: 'home' });
    assert.deepEqual(s.parse({ name: 'line_cta_click', page: 'pricing', ip: '1.2.3.4', userId: 'U1' }), { name: 'line_cta_click', page: 'pricing' });
    for (const bad of [null, [], 'x', {}, { name: 'line_cta_click' }, { name: 'other', page: 'home' }, { name: 'line_cta_click', page: 'admin' }, { name: ['line_cta_click'], page: 'home' }]) {
      assert.equal(s.parse(bad), null);
    }
  });

  it('inserts only { name, page } — no IP, user id or device id', async () => {
    const bodies = [];
    const fetchImpl = async (url, opts) => {
      assert.equal(url, 'https://sb.example/rest/v1/web_cta_events');
      bodies.push(opts.body);
      return new Response(null, { status: 201 });
    };
    const s = createCtaEventStore({ env, fetchImpl });
    for (const p of CTA_PAGES) assert.equal(await s.record(CTA_EVENTS[0], p), true);
    assert.equal(await s.record('nope', 'home'), false);
    assert.equal(bodies.length, CTA_PAGES.length);
    for (const b of bodies) assert.deepEqual(Object.keys(JSON.parse(b)).sort(), ['name', 'page']);
  });

  it('never throws on insert failure and is a no-op without Supabase env', async () => {
    const bad = createCtaEventStore({ env, fetchImpl: async () => { throw new Error('net down'); } });
    assert.equal(await bad.record('line_cta_click', 'home'), false);
    let called = false;
    const off = createCtaEventStore({ env: {}, fetchImpl: async () => { called = true; } });
    assert.equal(await off.record('line_cta_click', 'home'), false);
    assert.equal(await off.kpi(), null);
    assert.equal(called, false);
  });

  it('kpi returns aggregate counts per page for 7 and 30 days', async () => {
    const fetchImpl = async (url, opts) => {
      assert.equal(opts.method, 'HEAD');
      const n = url.includes('page=eq.home') ? 4 : 1;
      return new Response(null, { status: 200, headers: { 'content-range': `0-0/${n}` } });
    };
    const k = await createCtaEventStore({ env, fetchImpl }).kpi();
    assert.deepEqual(k.last_7_days.line_cta_click, { home: 4, pricing: 1, total: 5 });
    assert.deepEqual(k.last_30_days.line_cta_click, { home: 4, pricing: 1, total: 5 });
  });
});

function startServer(extraEnv = {}) {
  const script = `
    const { app } = await import(${JSON.stringify(pathToFileURL(join(backendDir, 'server.js')).href)});
    const srv = app.listen(0, '127.0.0.1', () => console.log('PORT=' + srv.address().port));
  `;
  const child = spawn(process.execPath, ['--input-type=module', '-e', script], {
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

describe('POST /api/events end-to-end (mocked Supabase)', () => {
  let srv;
  const realFetch = globalThis.fetch;
  before(async () => {
    srv = await startServer({ ADMIN_KEY: 'cta-admin', SUPABASE_URL: 'https://sb.example', SUPABASE_SERVICE_KEY: 'svc' });
    // The server runs in a child process pointed at a fake Supabase host, so writes fail fast (best-effort).
  });
  after(() => srv?.child.kill());

  const post = (body, type = 'application/json') => realFetch(`${srv.base}/api/events`, {
    method: 'POST', headers: { 'content-type': type }, body: typeof body === 'string' ? body : JSON.stringify(body),
  });

  it('202 for a valid click event', async () => {
    const r = await post({ name: 'line_cta_click', page: 'home' });
    assert.equal(r.status, 202);
    // stored=false here: the child points at a fake Supabase host (best-effort write)
    assert.deepEqual(await r.json(), { success: true, stored: false });
  });
  it('202 when sent as a sendBeacon text/plain blob carrying JSON', async () => {
    assert.equal((await post(JSON.stringify({ name: 'line_cta_click', page: 'pricing' }), 'text/plain;charset=UTF-8')).status, 202);
  });
  it('400 for a malformed text/plain body', async () => {
    assert.equal((await post('{bad', 'text/plain')).status, 400);
  });
  it('400 for unknown events / pages / bad JSON', async () => {
    assert.equal((await post({ name: 'x', page: 'home' })).status, 400);
    assert.equal((await post({ name: 'line_cta_click', page: 'admin' })).status, 400);
    assert.equal((await post('{bad')).status, 400);
  });
  it('admin cta-kpi requires the admin key', async () => {
    assert.equal((await realFetch(`${srv.base}/api/admin/cta-kpi`)).status, 401);
  });
  it('health still 200 and unsigned LINE webhook still 401/503', async () => {
    assert.equal((await realFetch(`${srv.base}/api/health`)).status, 200);
    const w = await realFetch(`${srv.base}/api/line/webhook`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"events":[]}' });
    assert.ok([401, 503].includes(w.status));
  });
});
