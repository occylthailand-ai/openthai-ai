// Lives here so `npm run test:backend` (backend/middleware/__tests__/*.mjs) picks it up.
// Run: node --test backend/middleware/__tests__/learning-store.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createLearningStore, aggregate } from '../../learning-store.js';

const tmp = () => mkdtempSync(join(tmpdir(), 'learning-'));
const quiet = { warn: () => {} };

describe('learning store — file fallback (no Supabase env)', () => {
  it('records ratings and aggregates patterns', async () => {
    const dir = tmp();
    const s = createLearningStore({ dataDir: dir, env: {}, logger: quiet });
    assert.equal(s.mode, 'file');
    await s.rate({ content_type: 'caption', platform: 'tiktok', tone: 'fun', rating: 5 });
    const r = await s.rate({ content_type: 'caption', platform: 'tiktok', tone: 'calm', rating: 3 });
    assert.deepEqual([r.total, r.pattern_avg, r.mode], [2, 4, 'file']);
    assert.ok(existsSync(join(dir, 'learning-patterns.json')));
    const d = await createLearningStore({ dataDir: dir, env: {}, logger: quiet }).load();
    assert.equal(d.total, 2);
    assert.equal(d.patterns['caption|tiktok'].count, 2);
  });
});

describe('learning store — Supabase mode', () => {
  const env = { SUPABASE_URL: 'https://sb.example', SUPABASE_SERVICE_KEY: 'k' };

  it('writes to feedback_events and reads aggregates back', async () => {
    const rows = [];
    const fetchImpl = async (url, opts) => {
      assert.ok(url.startsWith('https://sb.example/rest/v1/feedback_events'));
      if (opts.method === 'POST') {
        for (const r of JSON.parse(opts.body)) rows.push({ ...r, created_at: new Date().toISOString() });
        return new Response(null, { status: 201 });
      }
      return new Response(JSON.stringify([...rows].reverse()), { status: 200 });
    };
    const dir = tmp();
    const s = createLearningStore({ dataDir: dir, env, fetchImpl, logger: quiet });
    assert.equal(s.mode, 'supabase');
    await s.rate({ content_type: 'post', platform: 'line', rating: 4 });
    const r = await s.rate({ content_type: 'post', platform: 'line', rating: 2 });
    assert.deepEqual([r.total, r.pattern_avg, r.mode], [2, 3, 'supabase']);
    assert.equal(rows[0].tone, 'ทั่วไป');
    assert.equal(existsSync(join(dir, 'learning-patterns.json')), false, 'no file write in Supabase mode');
  });

  it('falls back to the file when Supabase errors', async () => {
    const fetchImpl = async () => new Response(JSON.stringify({ message: 'relation does not exist' }), { status: 404 });
    const dir = tmp();
    const s = createLearningStore({ dataDir: dir, env, fetchImpl, logger: quiet });
    const r = await s.rate({ content_type: 'ad', rating: 5 });
    assert.equal(r.mode, 'file');
    const d = await s.load(); // read also falls back
    assert.equal(d.total, 1);
  });
});

describe('aggregate', () => {
  it('computes avg + top tones per content_type|platform', () => {
    const d = aggregate([
      { content_type: 'a', platform: 'x', tone: 't1', rating: 5 },
      { content_type: 'a', platform: 'x', tone: 't1', rating: 4 },
      { content_type: 'a', platform: 'x', tone: 't2', rating: 3 },
    ]);
    assert.equal(d.total, 3);
    assert.equal(d.patterns['a|x'].avg, 4);
    assert.equal(d.patterns['a|x'].top_tones.t1, 2);
  });
});
