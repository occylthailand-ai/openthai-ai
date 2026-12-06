// Guards the Thamthaen (ทำแทน) assistant voice: polite particle is ครับ, never ค่ะ/คะ.
// Run: node --test backend/middleware/__tests__/assistant-voice.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');

const PARTICLE_RE = /นะคะ|ไหมคะ|เหรอคะ|สวัสดีค่ะ|เลยค่า|ค่ะ/;
const ALLOW_LINE = /ห้ามใช้/;

const FILES = [
  'server.js',
  'voice-commander.js',
  '../frontend/src/pages/AssistantPage.jsx',
  '../frontend/src/pages/AdminPage.jsx',
  '../frontend/src/pages/AffiliateDashboard.jsx',
];

describe('Thamthaen assistant voice uses ครับ', () => {
  const chat = read('server.js');

  it('CHAT_SYSTEM requires ครับ and forbids ค่ะ/คะ', () => {
    const m = chat.match(/const CHAT_SYSTEM = `([\s\S]*?)`;/);
    assert.ok(m, 'CHAT_SYSTEM not found');
    assert.match(m[1], /ลงท้ายประโยคด้วย "ครับ"/);
    assert.match(m[1], /ห้ามใช้ "ค่ะ"/);
  });

  it('mock /api/chat/stream reply ends in ครับ, not ค่ะ', () => {
    assert.match(chat, /ขอบคุณที่ถามเรื่อง "\$\{q\}" นะครับ/);
    assert.match(chat, /อยากให้ช่วยด้านไหนเพิ่มเติมไหมครับ\?/);
    assert.doesNotMatch(chat, /ขอบคุณที่ถามเรื่อง "\$\{q\}" นะคะ/);
  });

  it('canned assistant UI copy uses ครับ', () => {
    const ui = read('../frontend/src/pages/AssistantPage.jsx');
    assert.match(ui, /สวัสดีครับ! ถามเรื่องธุรกิจได้เลยครับ/);
    assert.match(ui, /ลองใหม่อีกครั้งนะครับ/);
    assert.doesNotMatch(ui, /สวัสดีค่ะ|นะคะ/);
  });

  it('source files have no leftover female particles outside "do not use" rules', () => {
    const hits = [];
    for (const rel of FILES) {
      const lines = read(rel).split('\n');
      lines.forEach((line, i) => {
        if (ALLOW_LINE.test(line)) return;
        if (line.includes("ราคาเท่าไหร่คะ/ครับ?")) return; // customer question, both particles
        if (PARTICLE_RE.test(line)) hits.push(`${rel}:${i + 1}: ${line.trim().slice(0, 120)}`);
      });
    }
    assert.deepEqual(hits, []);
  });
});
