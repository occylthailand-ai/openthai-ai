// Run: node --test backend/middleware/__tests__/openrouter-client.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createOpenRouterClient, mapOpenRouterModel } from '../../openrouter-client.js';

const fakeFetch = (payload, status = 200, capture = {}) => async (url, init) => {
  capture.url = url; capture.body = JSON.parse(init.body);
  return { status, json: async () => payload };
};

describe('openrouter-client', () => {
  it('maps Claude model ids', () => {
    assert.equal(mapOpenRouterModel('claude-haiku-4-5-20251001'), 'anthropic/claude-haiku-4-5');
    assert.equal(mapOpenRouterModel('claude-foo'), 'anthropic/claude-foo');
    assert.equal(mapOpenRouterModel('google/gemini'), 'google/gemini');
  });

  it('non-stream returns Anthropic-shaped content', async () => {
    const cap = {};
    const c = createOpenRouterClient({ apiKey: 'k', fetchImpl: fakeFetch({ choices: [{ message: { content: 'สวัสดีครับ' } }] }, 200, cap) });
    const r = await c.messages.create({ model: 'claude-haiku-4-5-20251001', max_tokens: 10, system: 'sys', messages: [{ role: 'user', content: 'hi' }] });
    assert.equal(r.content[0].text, 'สวัสดีครับ');
    assert.equal(cap.body.messages[0].role, 'system');
    assert.equal(cap.body.model, 'anthropic/claude-haiku-4-5');
  });

  it('stream:true returns an async iterable of text deltas', async () => {
    const c = createOpenRouterClient({ apiKey: 'k', fetchImpl: fakeFetch({ choices: [{ message: { content: 'ตอบภาษาไทย' } }] }) });
    const stream = await c.messages.create({ model: 'claude-haiku-4-5', max_tokens: 10, stream: true, messages: [{ role: 'user', content: 'hi' }] });
    let text = '';
    for await (const ev of stream) if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') text += ev.delta.text;
    assert.equal(text, 'ตอบภาษาไทย');
  });

  it('throws on provider error and on empty response', async () => {
    const e1 = createOpenRouterClient({ apiKey: 'k', fetchImpl: fakeFetch({ error: { message: 'no credits' } }, 402) });
    await assert.rejects(() => e1.messages.create({ model: 'x', messages: [] }), /no credits/);
    const e2 = createOpenRouterClient({ apiKey: 'k', fetchImpl: fakeFetch({ choices: [] }) });
    await assert.rejects(() => e2.messages.create({ model: 'x', messages: [] }), /empty response/);
  });
});
