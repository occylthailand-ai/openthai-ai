// LINE Messaging API webhook signature verification.
// LINE signs every webhook with base64(HMAC-SHA256(channelSecret, rawRequestBody))
// in the `X-Line-Signature` header. The check MUST run on the exact raw bytes and
// MUST NOT be skipped — an unsigned request is indistinguishable from a forged one.
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Normalise an incoming body into the raw bytes that were signed.
 * express.raw() gives a Buffer; some runtimes hand over a string.
 * Returns null when the raw bytes are not available.
 * @param {unknown} body
 * @returns {Buffer|null}
 */
export function toRawBuffer(body) {
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  if (body instanceof Uint8Array) return Buffer.from(body);
  return null;
}

/**
 * Timing-safe check of an X-Line-Signature value.
 * @param {Buffer} rawBody   exact request body bytes
 * @param {string} signature header value (base64)
 * @param {string} secret    LINE channel secret
 * @returns {boolean}
 */
export function isValidLineSignature(rawBody, signature, secret) {
  if (!secret || !signature || typeof signature !== 'string' || !Buffer.isBuffer(rawBody)) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  let given;
  try { given = Buffer.from(signature, 'base64'); } catch { return false; }
  if (given.length !== expected.length) return false;
  return timingSafeEqual(given, expected);
}

/**
 * Decide what to do with a webhook request.
 * @param {{ body: unknown, signature: string|string[]|undefined, secret: string|undefined }} input
 * @returns {{ ok: true, rawBody: Buffer } | { ok: false, status: number, error: string }}
 */
export function checkLineWebhook({ body, signature, secret }) {
  if (!secret) return { ok: false, status: 503, error: 'line_webhook_not_configured' };
  if (!signature) return { ok: false, status: 401, error: 'missing_signature' };
  const rawBody = toRawBuffer(body);
  if (!rawBody) return { ok: false, status: 400, error: 'raw_body_unavailable' };
  if (!isValidLineSignature(rawBody, String(signature), secret)) {
    return { ok: false, status: 401, error: 'invalid_signature' };
  }
  return { ok: true, rawBody };
}
