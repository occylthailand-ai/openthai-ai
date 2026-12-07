// Run: node --test backend/middleware/__tests__/gift-events.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createGiftEventStore, GIFT_EVENTS } from '../../gift-events.js';

const env = { SUPABASE_URL: 'https://sb.example', SUPABASE_SERVICE_KEY: 'k' };

describe('gift event store', () => {
  it('records only the event name — no userId or text', async () => {
    const bodies = [];
    const fetchImpl = async (url, opts) => {
      assert.equal(url, 'https://sb.example/rest/v1/line_gift_events');
      bodies.push(opts.body);
      return new Response(null, { status: 201 });
    };
    const s = createGiftEventStore({ env, fetchImpl });
    for (const e of GIFT_EVENTS) assert.equal(await s.record(e), true);
    assert.equal(await s.record('not_an_event'), false);
    assert.equal(bodies.length, GIFT_EVENTS.length);
    for (const b of bodies) {
      const row = JSON.parse(b);
      assert.deepEqual(Object.keys(row), ['event']);
      assert.ok(!/user|name|text|U[0-9a-f]{32}/i.test(b.replace(/"event":"[a-z_]+"/, '')));
    }
  });

  it('never throws on insert failure (HTTP error or network error) and warns', async () => {
    const warns = [];
    const logger = { warn: (m) => warns.push(m) };
    const bad = createGiftEventStore({ env, fetchImpl: async () => new Response(null, { status: 500 }), logger });
    assert.equal(await bad.record('follow'), false);
    const boom = createGiftEventStore({ env, fetchImpl: async () => { throw new Error('net down'); }, logger });
    assert.equal(await boom.record('follow'), false);
    assert.equal(warns.length, 2);
  });

  it('is a no-op without Supabase env', async () => {
    let called = false;
    const s = createGiftEventStore({ env: {}, fetchImpl: async () => { called = true; } });
    assert.equal(await s.record('follow'), false);
    assert.equal(await s.kpi(), null);
    assert.equal(called, false);
  });

  it('kpi returns aggregate counts for 7 and 30 days only', async () => {
    const fetchImpl = async (url, opts) => {
      assert.equal(opts.method, 'HEAD');
      const n = url.includes('event=eq.gift_ideas') ? 5 : 2;
      return new Response(null, { status: 200, headers: { 'content-range': `0-0/${n}` } });
    };
    const k = await createGiftEventStore({ env, fetchImpl }).kpi();
    assert.deepEqual(Object.keys(k), ['last_7_days', 'last_30_days']);
    for (const w of Object.values(k)) {
      assert.deepEqual(Object.keys(w), GIFT_EVENTS);
      assert.equal(w.gift_ideas, 5);
      assert.equal(w.follow, 2);
    }
  });

  it('kpi rejects on upstream error', async () => {
    const s = createGiftEventStore({ env, fetchImpl: async () => new Response(null, { status: 500 }) });
    await assert.rejects(s.kpi());
  });
});
