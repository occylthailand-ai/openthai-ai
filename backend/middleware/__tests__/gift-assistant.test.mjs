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
