import { describe, it, expect } from 'vitest';
import { AF } from '../i18n/affiliate';

// Chairman order (Sat 12 Dec 2026): the /affiliate "ready-to-share" templates must
// describe ทำแทน as the LINE gift assistant, not the old TikTok content product.
const LINE_LINK = 'https://line.me/R/ti/p/@117rouni';
const BANNED = ['TikTok', '฿', 'วินาที', '10 seconds', '10 秒', 'openthai-ai.com', '241'];

describe.each(['th', 'en', 'zh'])('/affiliate share templates (%s)', (lang) => {
  const tpls = AF[lang].tpls;

  it('has the three share templates', () => {
    expect(tpls.map((t) => t.key)).toEqual(['tiktok', 'fb', 'x']);
  });

  it.each(BANNED)('template text does not contain %s', (bad) => {
    for (const t of tpls) {
      expect(t.text.toLowerCase()).not.toContain(bad.toLowerCase());
    }
  });

  it('template text links to the LINE OA', () => {
    for (const t of tpls) {
      expect(t.text).toContain(LINE_LINK);
    }
  });
});
