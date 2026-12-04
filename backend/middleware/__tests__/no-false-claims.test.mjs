// Guards against fabricated social proof / promos in built-in mock & template copy.
// Run: node --test backend/middleware/__tests__/no-false-claims.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../server.js'), 'utf8');
const BANNED = ['รีวิวจริงกว่า 5,000', 'รีวิว 4.9/5 ไม่แต่งเติม', 'ลูกค้ากว่า 50,000 คน', 'ขายดีที่สุดในไทย'];

describe('mock/template copy has no fabricated claims', () => {
  for (const phrase of BANNED) {
    it(`does not contain "${phrase}"`, () => assert.ok(!src.includes(phrase)));
  }
  it('generation prompt carries the compliance rules', () => {
    assert.ok(src.includes('ห้ามแต่งตัวเลขยอดขาย/รีวิว/คะแนน'));
  });
});
