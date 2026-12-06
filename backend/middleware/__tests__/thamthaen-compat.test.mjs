// Backward-compat guards for the Thamthaen rename:
//  - webhook delivery sends both X-Thamthaen-* and legacy X-OpenThai-* headers
//  - SDK exports ThamthaenClient and the deprecated OpenThaiClient alias
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');

describe('webhook headers (backward compatible)', () => {
  it('sends new and legacy signature/event headers with the same values', async () => {
    const { deliverOnce } = await import(pathToFileURL(join(root, 'backend/webhook-system.js')).href);
    const realFetch = globalThis.fetch;
    let seen;
    globalThis.fetch = async (_url, init) => { seen = init.headers; return { ok: true, status: 200 }; };
    try {
      const payload = JSON.stringify({ event: 'order.created', data: {} });
      const r = await deliverOnce('http://example.invalid/hook', payload, 'sig123', 1000);
      assert.equal(r.ok, true);
    } finally { globalThis.fetch = realFetch; }
    assert.equal(seen['X-Thamthaen-Signature'], 'sig123');
    assert.equal(seen['X-OpenThai-Signature'], 'sig123');
    assert.equal(seen['X-Thamthaen-Event'], 'order.created');
    assert.equal(seen['X-OpenThai-Event'], 'order.created');
    assert.match(seen['User-Agent'], /^Thamthaen-Webhook\/2\.0/);
    assert.match(seen['User-Agent'], /Openthai\.ai-Webhook\/2\.0/);
  });
});

describe('SDK class rename keeps old name as alias', () => {
  for (const rel of ['frontend/src/sdk/openthaiClient.js', 'backend/sdk-gen.js']) {
    it(`${rel} exports ThamthaenClient and deprecated OpenThaiClient`, () => {
      const src = readFileSync(join(root, rel), 'utf8');
      assert.match(src, /export class ThamthaenClient/);
      assert.match(src, /export const OpenThaiClient = ThamthaenClient/);
    });
  }
});
