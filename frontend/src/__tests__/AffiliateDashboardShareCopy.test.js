
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Affiliate dashboard share texts (LINE share button + Marketing Kit) must
// describe ทำแทน as the LINE gift assistant, not the old TikTok content product.
const src = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../pages/AffiliateDashboard.jsx'),
  'utf8',
);

function shareSnippets(source) {
  const line = source.match(/encodeURIComponent\(`([\s\S]*?)`\)/);
  const kit = [...source.matchAll(/text: `([\s\S]*?)`, key: '(script|fb|tw|line)'/g)].map((m) => m[1]);
  return { line: line ? line[1] : '', kit };
}

const BANNED = ['TikTok', '฿', 'วินาที', '10 วิ', 'สร้างคอนเทนต์'];

describe('affiliate dashboard share copy', () => {
  const { line, kit } = shareSnippets(src);

  it('finds the LINE share text and four marketing-kit texts', () => {
    expect(line.length).toBeGreaterThan(0);
    expect(kit).toHaveLength(4);
  });

  it.each(BANNED)('share texts do not contain %s', (bad) => {
    for (const text of [line, ...kit]) {
      expect(text).not.toContain(bad);
    }
  });

  it('share texts describe the LINE gift assistant and keep the affiliate ref link', () => {
    for (const text of [line, ...kit]) {
      expect(text).toContain('ผู้ช่วยใน LINE');
      expect(text).toContain('ของขวัญ');
      expect(text).toContain('${refLink}');
    }
  });
});
