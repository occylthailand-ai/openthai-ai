// Run: node --test backend/middleware/__tests__/gift-assistant.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isGiftIntent, parseGiftRequest, giftReply, ratingQuickReply, parseRatingPostback } from '../../gift-assistant.js';

describe('LINE gift assistant', () => {
  it('recognizes Chinese New Year and family/work recipients, and ignores ให้ตาม/ให้ป้าย', () => {
    assert.deepEqual(parseGiftRequest('ของขวัญตรุษจีนให้อาม่า งบ 1,000 บาท'), { recipient: 'อาม่า', budget: 1000, occasion: 'ตรุษจีน' });
    assert.equal(parseGiftRequest('ของขวัญตรุษจีนให้อากง งบ 800').recipient, 'อากง');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้ลูกน้อง งบ 300 บาท').recipient, 'ลูกน้อง');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้เจ้านาย งบ 1500 บาท').recipient, 'เจ้านาย');
    assert.equal(parseGiftRequest('ของฝากให้ป้า งบ 500 บาท').recipient, 'ป้า');
    assert.equal(parseGiftRequest('ของขวัญวันเกิดให้ลุง งบ 700 บาท').recipient, 'ลุง');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้ผู้ใหญ่ งบ 1000 บาท').recipient, 'ผู้ใหญ่');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้ตา งบ 500 บาท').recipient, 'ตา');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ งบ 500 ช่วยแนะนำให้ตามงบ').recipient, null);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ งบ 500 ช่วยทำให้ป้ายสวยๆ').recipient, null);
    assert.equal(isGiftIntent('ให้อาม่า 1000 บาท ตรุษจีน'), true);
    assert.equal(giftReply('ของขวัญตรุษจีนให้อาม่า งบ 1,000 บาท').kind, 'ideas');
  });
  it('detects gift intent and ignores other text', () => {
    assert.equal(isGiftIntent('อยากได้ไอเดียของขวัญ'), true);
    assert.equal(isGiftIntent('สวัสดีครับ'), false);
    assert.equal(giftReply('สวัสดีครับ'), null);
  });
  it('keeps short follow-ups with budget plus occasion or "ให้" recipient in the gift flow', () => {
    assert.equal(isGiftIntent('งบ 500 วันเกิด'), true);
    assert.equal(isGiftIntent('ให้แม่ 1000 บาท ปีใหม่'), true);
    assert.equal(isGiftIntent('งบ 500 บาท'), false);
    assert.equal(isGiftIntent('สวัสดีครับ'), false);
    assert.equal(isGiftIntent('แม่ให้เงิน 500 บาท'), false);
  });
  it('parses who / budget / occasion from one message', () => {
    assert.deepEqual(parseGiftRequest('ของขวัญให้แม่ งบ 500 บาท วันปีใหม่'), { recipient: 'แม่', budget: 500, occasion: 'ปีใหม่' });
    assert.deepEqual(parseGiftRequest('ของขวัญจับฉลาก ไม่เกิน 1,000'), { recipient: null, budget: 1000, occasion: 'ปีใหม่' });
    assert.equal(parseGiftRequest('ของขวัญวันเกิดให้เพื่อนร่วมงาน 300 บาท').recipient, 'เพื่อนร่วมงาน');
    assert.equal(parseGiftRequest('ของขวัญตามงบ 300').recipient, null);
  });
  it('parses budgets with Thai digits, multipliers, commas and ranges', () => {
    assert.equal(parseGiftRequest('งบ 1.5k').budget, 1500);
    assert.equal(parseGiftRequest('งบ 3 พัน').budget, 3000);
    assert.equal(parseGiftRequest('งบ 2 หมื่น').budget, 20000);
    assert.equal(parseGiftRequest('๕๐๐ บาท').budget, 500);
    assert.equal(parseGiftRequest('งบ 500-800').budget, 800);
    assert.equal(parseGiftRequest('งบ 1,000 บาท').budget, 1000);
    assert.equal(isGiftIntent('แม่ให้เงิน 500 บาท'), false);
  });
  it('does not treat ordinary chat with numbers or polite ขอบคุณ as gift intent', () => {
    assert.equal(isGiftIntent('ขอบคุณครับ ส่งภายในไม่เกิน 3 วันนะ'), false);
    assert.equal(isGiftIntent('วันเกิดผมอีกประมาณ 20 วัน'), false);
    assert.equal(isGiftIntent('ประมาณ 2 ชั่วโมงก่อนปีใหม่'), false);
    assert.equal(isGiftIntent('ปีใหม่นี้ไปเที่ยวประมาณ 3 คน'), false);
    assert.equal(isGiftIntent('ขอบคุณที่ช่วยครับ เดี๋ยวโอน 300 บาท'), false);
    assert.equal(isGiftIntent('อีก 5 นาทีถึงนะครับ'), false);
    assert.equal(isGiftIntent('สั่งมา 2 ชิ้นพอครับ'), false);
    assert.equal(isGiftIntent('อยู่ห่างประมาณ 3 กม'), false);
    assert.equal(isGiftIntent('รอมาได้ 2 ชั่วโมงแล้วครับ'), false);
    assert.equal(isGiftIntent('มากันประมาณ 4 คนครับ'), false);
  });
  it('treats ขอบคุณ as an occasion only in the gift sense', () => {
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500 ขอบคุณครับ').occasion, null);
    assert.equal(parseGiftRequest('ของขวัญขอบคุณหัวหน้า งบ 800 บาท').occasion, 'ขอบคุณ');
  });
  it('reads a bare trailing amount after a gift keyword as the budget (Chairman order b)', () => {
    assert.deepEqual(parseGiftRequest('ของขวัญวันเด็กให้หลาน 300'), { recipient: 'หลาน', budget: 300, occasion: 'วันเด็ก' });
    assert.equal(giftReply('ของขวัญวันเด็กให้หลาน 300').kind, 'ideas');
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 300 ครับ').budget, 300);
    assert.equal(parseGiftRequest('ของขวัญให้เพื่อน 500 วันเกิด').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 1.5k').budget, 1500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 500-800').budget, 800);
    // Not a budget: campaign codes, quantities
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ 12.12').budget, null);
    assert.equal(parseGiftRequest('ของขวัญ 1212').budget, null);
    assert.equal(parseGiftRequest('ของขวัญวันเด็กให้หลาน 3 ชิ้น').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้ลูก 2 คน').budget, null);
  });
  it('parses English gift requests: "for mom" recipient and "budget N" (Chairman order b)', () => {
    const r = parseGiftRequest('gift for mom budget 500');
    assert.equal(r.recipient, 'แม่');
    assert.equal(r.budget, 500);
    assert.deepEqual(parseGiftRequest('gift for my mom, budget 500 baht, birthday'), { recipient: 'แม่', budget: 500, occasion: 'วันเกิด' });
    assert.equal(parseGiftRequest('gift for dad 1000').recipient, 'พ่อ');
    assert.equal(parseGiftRequest('gift for dad 1000').budget, 1000);
    assert.equal(parseGiftRequest('gift for my girlfriend budget 800 birthday').recipient, 'แฟน');
    assert.equal(parseGiftRequest('gift for my best friend 200').recipient, 'เพื่อน');
    assert.equal(parseGiftRequest('I want a gift for dad, budget of 1,500').budget, 1500);
    assert.equal(isGiftIntent('for more info'), false);
  });
  it('multiplies ร้อย/แสน/ล้าน and ignores a bare trailing calendar year', () => {
    assert.equal(parseGiftRequest('ของขวัญวันเกิดให้แม่ งบ 5 ร้อย').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้พ่อ งบ 2 ร้อย').budget, 200);
    assert.equal(parseGiftRequest('งบ 1 แสน').budget, 100000);
    assert.equal(parseGiftRequest('งบ 2 ล้าน').budget, 2000000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 5 ร้อยบาท ปีใหม่').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ปีใหม่ 2026').budget, null);
    assert.equal(giftReply('ของขวัญให้แม่ปีใหม่ 2026').kind, 'ask');
    assert.equal(parseGiftRequest('ของขวัญคริสต์มาสให้แฟน 2025').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ปีใหม่ ๒๐๒๖').budget, null);
    assert.equal(parseGiftRequest('ของขวัญวันเด็ก 2569').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ปีใหม่ 2026 บาท').budget, 2026);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2026 ปีใหม่').budget, 2026);
    assert.equal(parseGiftRequest('ของขวัญวันเด็กให้หลาน 300').budget, 300);
    assert.equal(parseGiftRequest('งบ 1.5k').budget, 1500);
    assert.equal(parseGiftRequest('งบ 3 พัน').budget, 3000);
    assert.equal(parseGiftRequest('ของขวัญ 1212').budget, null);
    assert.equal(isGiftIntent('แม่ให้เงิน 500 บาท'), false);
  });

  it('adds up Thai place-value chains and ignores a งบ + campaign code (12.12)', () => {
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน 5 ร้อย วันเกิด').budget, 2500);
    assert.equal(giftReply('ของขวัญให้แม่ งบ 2 พัน 5 ร้อย วันเกิด').kind, 'ideas');
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ2พัน5ร้อยวันเกิด').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 2 พัน 5 ร้อย ปีใหม่').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ๒ พัน ๕ ร้อย ปีใหม่').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 1 หมื่น 2 พัน ปีใหม่').budget, 12000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 1 พัน 2 ร้อย 3 สิบ').budget, 1230);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 3 ร้อย 50').budget, 350);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 ล้าน 5 แสน').budget, 2500000);
    // Not a chain: ranges, repeated places, quantities, words containing a unit
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 1 พัน - 2 พัน').budget, 2000);
    assert.equal(parseGiftRequest('งบ 500-800').budget, 800);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 5 ร้อย 5 ร้อย').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 3 ร้อย 2 คน').budget, 300);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน ร้อยละ 5').budget, 2000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 1,000 บาท 500').budget, 1000);
    // "งบ 12.12" is the campaign code, not a 12-baht budget; explicit บาท keeps it
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 12.12 ปีใหม่').budget, null);
    assert.equal(giftReply('ของขวัญให้แม่ งบ 12.12 ปีใหม่').kind, 'ask');
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 11.11 ปีใหม่').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 12.12 บาท').budget, 12);
    assert.equal(parseGiftRequest('งบ 1.5k').budget, 1500);
    assert.equal(isGiftIntent('แม่ให้เงิน 500 บาท'), false);
    // 9.9 campaign code after a budget keyword
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 9.9 ปีใหม่').budget, null);
    assert.equal(giftReply('ของขวัญให้แม่ งบ 9.9 ปีใหม่').kind, 'ask');
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบประมาณ 12.12').budget, null);
    assert.equal(parseGiftRequest('gift for mom budget 12.12').budget, null);
    // A range whose upper end is a campaign-looking decimal keeps the old behaviour
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500-12.12').budget, 12);
    // Keyword amount out of range still falls through to a later "… บาท" amount
    assert.equal(parseGiftRequest('งบ 20 ล้าน 500 บาท').budget, 500);
    // Chain that ends in บาท with no งบ: the บาท pattern lands on the last place
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 2 พัน 5 ร้อย บาท ปีใหม่').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 1 หมื่น 2 พัน บาท ปีใหม่').budget, 12000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 2 ล้าน 5 แสน บาท ปีใหม่').budget, 2500000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 2 ล้าน 5 พัน 3 ร้อย บาท ปีใหม่').budget, 2005300);
    // Comma-grouped or decimal numbers are not split into a bare remainder / previous place
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 3 ร้อย 2,026').budget, 300);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 1,000 5 ร้อย ปีใหม่').budget, 500);
    // Compound place followed by a quantity unit, or the lower end of a range
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน 5 ร้อย คน').budget, 2000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน 5 ร้อย - 3 พัน').budget, 2000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน 5 ร้อย ถึง 3 พัน').budget, 2000);
    // #131 whole-word multipliers
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 5 ร้อยละ 10').budget, 5);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 แสนสุข ปีใหม่').budget, 2);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 3 ล้านนา').budget, 3);
  });
  it('keeps the full budget before วันปีใหม่ / วันที่ and ignores a bare trailing date', () => {
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ งบ 500 วันปีใหม่').budget, 500);
    assert.equal(giftReply('ของขวัญปีใหม่ให้แม่ งบ 500 วันปีใหม่').kind, 'ideas');
    assert.equal(parseGiftRequest('งบ 1,500 วันปีใหม่').budget, 1500);
    assert.equal(parseGiftRequest('งบ 2 พัน วันปีใหม่').budget, 2000);
    assert.equal(parseGiftRequest('งบ 5 ร้อย วันปีใหม่').budget, 500);
    assert.equal(parseGiftRequest('งบ 1.5k วันปีใหม่').budget, 1500);
    assert.equal(parseGiftRequest('งบ 500-800 วันปีใหม่').budget, 800);
    assert.equal(parseGiftRequest('งบ 2 พัน 5 ร้อย วันปีใหม่').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญวันเกิดให้แม่ งบ 1,000 วันที่ 20').budget, 1000);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ งบ 12.12 วันปีใหม่').budget, null);
    assert.equal(giftReply('ของขวัญปีใหม่ให้แม่ งบ 12.12 วันปีใหม่').kind, 'ask');
    // Bare trailing calendar date is not a budget
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ปีใหม่ วันที่ 20').budget, null);
    assert.equal(giftReply('ของขวัญให้แม่ ปีใหม่ วันที่ 20').kind, 'ask');
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ปีใหม่ ส่งวันที่ 25').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ปีใหม่ วันที่ ๒๐').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ปีใหม่ วันที่ 20-25').budget, null);
    // Weekday words after a keyword budget (same backtracking bug); ranges keep the upper value
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500 วันศุกร์').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 2 พัน วันศุกร์').budget, 2000);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500-800 วันศุกร์').budget, 800);
    assert.equal(parseGiftRequest('งบ 7 วันเสาร์อาทิตย์').budget, null);
    // Unchanged
    assert.equal(parseGiftRequest('งบ 500 วันเกิด').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญวันเด็กให้หลาน 300').budget, 300);
    assert.equal(isGiftIntent('ขอบคุณครับ ส่งภายในไม่เกิน 3 วันนะ'), false);
    assert.equal(parseGiftRequest('ประมาณ 5 วันที่แล้ว').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ปีใหม่ 2026').budget, null);
    assert.equal(parseGiftRequest('วันที่ 20 บาท').budget, 20);
  });
  it('does not shorten a keyword budget when a quantity/duration word follows (วันอาทิตย์, คน, คนละ)', () => {
    // Wrong ideas before: the regex backtracked into the number or dropped the multiplier/upper range end
    for (const c of [
      'ของขวัญปีใหม่ให้แม่ งบ 500 วันอาทิตย์',
      'ของขวัญปีใหม่ให้แม่ งบ 2 พัน วันอาทิตย์',
      'ของขวัญปีใหม่ให้แม่ งบ 500-800 วันอาทิตย์',
      'ของขวัญปีใหม่ให้แม่ งบ 1.5k วันอาทิตย์',
      'ของขวัญให้แม่ งบ 500 คนละ ปีใหม่',
      'ของขวัญให้แม่ งบ 500 คน ปีใหม่',
      'ของขวัญให้แม่ งบ 1,500 ชิ้น ปีใหม่',
    ]) {
      assert.equal(parseGiftRequest(c).budget, null, c);
      assert.equal(giftReply(c).kind, 'ask', c);
    }
    // An explicit later "… บาท" amount is still used
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500 คน 300 บาท ปีใหม่').budget, 300);
    // Unchanged: occasion days and weekdays already excepted, explicit บาท, quantities in chains
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500 วันปีใหม่').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500-800 วันศุกร์').budget, 800);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 500 บาท วันอาทิตย์ ปีใหม่').budget, 500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ งบ 3 ร้อย 2 คน').budget, 300);
    assert.equal(parseGiftRequest('งบ 7 วันเสาร์อาทิตย์').budget, null);
    assert.equal(isGiftIntent('ปีใหม่นี้ไปเที่ยวประมาณ 3 คน'), false);
  });
  it('adds a bare trailing remainder to the ร้อย/สิบ place before it (no งบ)', () => {
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 3 ร้อย 50').budget, 350);
    assert.equal(giftReply('ของขวัญปีใหม่ให้แม่ 3 ร้อย 50').kind, 'ideas');
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 3 ร้อย 50 บาท').budget, 350);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 5 ร้อย 20 ปีใหม่').budget, 520);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 1 พัน 2 ร้อย 30').budget, 1230);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 2 พัน 3 ร้อย 40 บาท').budget, 2340);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ ๓ ร้อย ๕๐').budget, 350);
    // Unchanged: bare remainder only right after ร้อย/สิบ; quantities, years, dates
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 2 พัน 50').budget, 50);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 2 ล้าน 50').budget, 50);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 3 ร้อยคน 50').budget, 50);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 3 ร้อย 50 คน').budget, null);
    assert.equal(parseGiftRequest('ของขวัญปีใหม่ให้แม่ 3 ร้อย 2026').budget, null);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ ปีใหม่ วันที่ 20').budget, null);
    assert.equal(parseGiftRequest('ของขวัญ 1212').budget, null);
    assert.equal(parseGiftRequest('งบ 3 ร้อย 50').budget, 350);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ 2 พัน 5 ร้อย ปีใหม่').budget, 2500);
    assert.equal(parseGiftRequest('ของขวัญให้แม่ปีใหม่ 2026').budget, null);
  });
  it('asks only for missing fields', () => {
    const r = giftReply('ช่วยเลือกของขวัญให้แฟนหน่อย');
    assert.equal(r.kind, 'ask');
    assert.ok(r.text.includes('งบประมาณ'));
    assert.ok(r.text.includes('โอกาส'));
    assert.ok(!r.text.includes('ให้ใคร'));
    assert.ok(r.text.trim().endsWith('ครับ'));
  });
  it('builds a compliant prompt and a fallback when complete', () => {
    const r = giftReply('ของขวัญให้พ่อ งบ 800 บาท วันเกิด');
    assert.equal(r.kind, 'ideas');
    assert.ok(r.prompt.includes('ไอเดียของขวัญ 3 อย่าง'));
    assert.ok(r.prompt.includes('ห้ามอ้างสรรพคุณทางการแพทย์'));
    assert.ok(r.prompt.includes('ห้ามแต่งตัวเลข'));
    assert.equal((r.fallback.match(/^\d\. /gm) || []).length, 3);
    assert.ok(r.fallback.trim().endsWith('ครับ'));
  });
});

describe('gift rating quick reply', () => {
  it('offers 👍/👎 postback items', () => {
    const q = ratingQuickReply();
    assert.deepEqual(q.items.map((i) => [i.action.type, i.action.data, i.action.label]), [
      ['postback', 'tt_rate=up', '👍 ถูกใจ'],
      ['postback', 'tt_rate=down', '👎 ยังไม่ใช่'],
    ]);
  });
  it('parses rating postbacks strictly', () => {
    assert.equal(parseRatingPostback('tt_rate=up'), 'up');
    assert.equal(parseRatingPostback('tt_rate=down'), 'down');
    for (const bad of ['tt_rate=sideways', 'x=tt_rate=up', 'tt_rate=up&a=1', '', null, undefined, 5]) assert.equal(parseRatingPostback(bad), null);
  });
});

describe('12.12 campaign keyword entry (exact whole-message match)', () => {
  it('replies to a bare "1212" / "12.12" / "๑๒๑๒" with the 12.12 draft text and budget buttons', async () => {
    const { campaignKeywordReply } = await import('../../gift-assistant.js');
    const expected = 'สวัสดีครับ 🎁 12.12 นี้ ให้ทำแทนช่วยเลือกของขวัญตามงบครับ\n\nแตะเลือกงบด้านล่างได้เลย\nหรือพิมพ์บอกว่าให้ใคร งบเท่าไร และโอกาสอะไร\nเช่น "ของขวัญให้แม่ งบ 500 บาท วันปีใหม่"\nแล้วรับไอเดียของขวัญ 3 แบบ พร้อมคำอวยพรสั้น ๆ ครับ\n\n👉 พิมพ์ 1212 ที่ LINE @117rouni เมื่อไรก็ได้ครับ\n🌐 https://openthai-ai.vercel.app\n\n*ราคาที่แนะนำเป็นราคาประมาณการ ราคาจริงเปลี่ยนได้ เช็กราคาที่ร้านอีกครั้งนะครับ';
    for (const t of ['1212', '12.12', '๑๒๑๒', '  1212  ', '\n๑๒๑๒\n']) {
      const r = campaignKeywordReply(t);
      assert.equal(r?.keyword, '1212', JSON.stringify(t));
      assert.equal(r.text, expected);
      assert.deepEqual(r.quickReply.items.map((i) => i.action.label), ['งบ 100 บาท', 'งบ 300 บาท', 'งบ 500 บาท', 'งบ 1,000 บาท']);
    }
  });
  it('replies to a bare "ปีใหม่" with the New Year draft text and จับฉลาก budget buttons', async () => {
    const { campaignKeywordReply } = await import('../../gift-assistant.js');
    const expected = 'สวัสดีครับ 🎉 หาของขวัญปีใหม่ หรือของจับฉลากอยู่ใช่ไหมครับ?\n\nให้ทำแทนช่วยคิดได้ครับ แตะเลือกงบด้านล่าง\nหรือพิมพ์บอกว่าให้ใครและงบเท่าไร\nเช่น "ของขวัญปีใหม่ให้เพื่อน งบ 300 บาท" ครับ\nแล้วรับไอเดียของขวัญ 3 แบบ พร้อมคำอวยพรสั้น ๆ ครับ\n\n👉 พิมพ์ 1212 ที่ LINE @117rouni\n🌐 https://openthai-ai.vercel.app\n\n*ราคาที่แนะนำเป็นราคาประมาณการ เช็กราคาจริงที่ร้านอีกครั้งนะครับ';
    const r = campaignKeywordReply(' ปีใหม่ ');
    assert.equal(r?.keyword, 'newyear');
    assert.equal(r.text, expected);
    assert.deepEqual(r.quickReply.items.map((i) => i.action.label), ['จับฉลาก งบ 100', 'จับฉลาก งบ 300', 'จับฉลาก งบ 500', 'จับฉลาก งบ 1,000']);
  });
  it('does not treat a keyword inside a longer sentence as a campaign entry', async () => {
    const { campaignKeywordReply } = await import('../../gift-assistant.js');
    for (const t of ['ของขวัญ 1212', '1212 ครับ', 'โปร 12.12 มีอะไรบ้าง', 'ปีใหม่นี้ไปไหนดี', 'สวัสดีปีใหม่', '12121', '12,12', '๑๒.๑๒', '', '   ', null, undefined]) {
      assert.equal(campaignKeywordReply(t), null, String(t));
    }
    // Existing gift flow unchanged for partial matches.
    assert.equal(giftReply('ของขวัญ 1212').kind, 'ask');
    assert.equal(parseGiftRequest('ของขวัญ 1212').budget, null);
    assert.equal(giftReply('ของขวัญปีใหม่ให้แม่ งบ 500 บาท').kind, 'ideas');
  });
  it('every budget button is a LINE message action whose text starts the gift picker with the right budget', async () => {
    const { budgetQuickReply, giftEntryQuickReply } = await import('../../gift-assistant.js');
    const seg = new Intl.Segmenter('th', { granularity: 'grapheme' });
    const expected = [
      ['ของขวัญปีใหม่ งบ 100 บาท', 100],
      ['ของขวัญปีใหม่ งบ 300 บาท', 300],
      ['ของขวัญปีใหม่ งบ 500 บาท', 500],
      ['ของขวัญปีใหม่ งบ 1,000 บาท', 1000],
    ];
    const variants = [budgetQuickReply('1212'), budgetQuickReply('newyear'), giftEntryQuickReply('ของขวัญ')];
    for (const q of variants) {
      assert.ok(q.items.length <= 13);
      assert.equal(q.items.length, 4);
      q.items.forEach((item, i) => {
        assert.equal(item.type, 'action');
        assert.equal(item.action.type, 'message');
        assert.equal(item.action.text, expected[i][0]);
        assert.ok([...seg.segment(item.action.label)].length <= 20, item.action.label);
        assert.equal(isGiftIntent(item.action.text), true, item.action.text);
        const r = giftReply(item.action.text);
        assert.equal(r.kind, 'ask');
        assert.deepEqual(r.request, { recipient: null, budget: expected[i][1], occasion: 'ปีใหม่' });
      });
    }
    assert.deepEqual(giftEntryQuickReply('ของขวัญ').items.map((i) => i.action.label),
      ['จับฉลากปีใหม่ งบ 100', 'จับฉลากปีใหม่ งบ 300', 'จับฉลากปีใหม่ งบ 500', 'จับฉลากปีใหม่ งบ 1,000']);
    assert.equal(giftEntryQuickReply('ของขวัญให้แม่'), null);
  });
});
