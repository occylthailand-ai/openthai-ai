// Guards the owner's affiliate commission rule (12 Dec 2026): start 20%, cap 30%,
// tier basis = cumulative sales (aff.total_sales). No elite / 40% tier.
// Run: node --test backend/middleware/__tests__/affiliate-tiers.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const server = readFileSync(join(here, '..', '..', 'server.js'), 'utf8');

function loadTiers() {
  const m = server.match(/const AFFILIATE_TIERS = (\[[\s\S]*?\]);/);
  assert.ok(m, 'AFFILIATE_TIERS constant not found in server.js');
  // eslint-disable-next-line no-new-func
  return Function('"use strict"; return (' + m[1] + ');')();
}
const tierFor = (tiers, sales) => tiers.find(t => (sales || 0) >= t.min) || tiers[tiers.length - 1];

describe('AFFILIATE_TIERS', () => {
  const tiers = loadTiers();

  it('caps every tier at 30%', () => {
    for (const t of tiers) assert.ok(t.rate <= 0.30, t.tier + ' rate ' + t.rate + ' exceeds 30%');
    assert.equal(Math.max(...tiers.map(t => t.rate)), 0.30);
  });

  it('has no elite tier', () => {
    assert.equal(tiers.some(t => t.tier === 'elite'), false);
  });

  it('starts at 20% and moves to 30% at 10 cumulative sales', () => {
    assert.equal(tierFor(tiers, 0).rate, 0.20);
    assert.equal(tierFor(tiers, 9).rate, 0.20);
    assert.equal(tierFor(tiers, 10).rate, 0.30);
    assert.equal(tierFor(tiers, 500).rate, 0.30);
  });

  it('promotes from cumulative total_sales', () => {
    assert.match(server, /tierForSales\(aff\.total_sales\)/);
  });

  it('welcome email does not advertise 40%', () => {
    assert.equal(/สูงสุด Elite/.test(server), false);
  });
});
