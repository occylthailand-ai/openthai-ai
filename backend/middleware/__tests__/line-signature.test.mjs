// Run: node --test backend/middleware/__tests__/line-signature.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { checkLineWebhook, isValidLineSignature, toRawBuffer } from '../line-signature.js';

const SECRET = 'test-channel-secret';
const RAW = Buffer.from(JSON.stringify({ destination: 'U1', events: [{ type: 'message', message: { text: 'สวัสดี' } }] }), 'utf8');
const sign = (buf, secret = SECRET) => createHmac('sha256', secret).update(buf).digest('base64');

describe('isValidLineSignature', () => {
  it('accepts a correct signature', () => {
    assert.equal(isValidLineSignature(RAW, sign(RAW), SECRET), true);
  });
  it('rejects a signature made with another secret', () => {
    assert.equal(isValidLineSignature(RAW, sign(RAW, 'other'), SECRET), false);
  });
  it('rejects when the body was tampered with', () => {
    const tampered = Buffer.from(RAW.toString().replace('สวัสดี', 'hacked'));
    assert.equal(isValidLineSignature(tampered, sign(RAW), SECRET), false);
  });
  it('rejects empty / malformed signatures without throwing', () => {
    assert.equal(isValidLineSignature(RAW, '', SECRET), false);
    assert.equal(isValidLineSignature(RAW, 'not-base64-!!', SECRET), false);
    assert.equal(isValidLineSignature(RAW, sign(RAW), ''), false);
  });
});

describe('checkLineWebhook', () => {
  it('503 when LINE_CHANNEL_SECRET is not configured', () => {
    const r = checkLineWebhook({ body: RAW, signature: sign(RAW), secret: undefined });
    assert.deepEqual([r.ok, r.status], [false, 503]);
  });
  it('401 when X-Line-Signature header is missing', () => {
    const r = checkLineWebhook({ body: RAW, signature: undefined, secret: SECRET });
    assert.deepEqual([r.ok, r.status], [false, 401]);
  });
  it('401 when signature is invalid', () => {
    const r = checkLineWebhook({ body: RAW, signature: sign(RAW, 'x'), secret: SECRET });
    assert.deepEqual([r.ok, r.status], [false, 401]);
  });
  it('400 when raw bytes are unavailable (pre-parsed object)', () => {
    const r = checkLineWebhook({ body: { events: [] }, signature: sign(RAW), secret: SECRET });
    assert.deepEqual([r.ok, r.status], [false, 400]);
  });
  it('ok with the exact raw body', () => {
    const r = checkLineWebhook({ body: RAW, signature: sign(RAW), secret: SECRET });
    assert.equal(r.ok, true);
    assert.ok(r.rawBody.equals(RAW));
  });
  it('toRawBuffer handles string bodies', () => {
    assert.ok(toRawBuffer(RAW.toString()).equals(RAW));
  });
});
