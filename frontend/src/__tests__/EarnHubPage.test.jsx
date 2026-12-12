import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import EarnHubPage from '../pages/EarnHubPage';

// Partner buttons on the homepage link to /earn (and /income, same page).
// The page must not show the old income-goal copy removed from the homepage in #145.
describe.each(['/earn', '/income'])('EarnHubPage partner copy (%s)', (path) => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ success: true, products: [] }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('has no daily-income goal and no "ศูนย์สร้างรายได้"', async () => {
    render(<MemoryRouter initialEntries={[path]}><EarnHubPage /></MemoryRouter>);
    await screen.findByRole('heading', { level: 1 });
    const text = document.body.textContent;
    expect(text).not.toContain('฿1,000/วัน');
    expect(text).not.toContain('ศูนย์สร้างรายได้');
    expect(text).not.toContain('/วัน');
  });

  it('shows a heading that says "พาร์ทเนอร์"', async () => {
    render(<MemoryRouter initialEntries={[path]}><EarnHubPage /></MemoryRouter>);
    const headings = await screen.findAllByRole('heading');
    expect(headings.some(h => h.textContent.includes('พาร์ทเนอร์'))).toBe(true);
  });

  it('promotes the LINE gift assistant instead of the old ฿1,000 package', async () => {
    render(<MemoryRouter initialEntries={[path]}><EarnHubPage /></MemoryRouter>);
    const line = await screen.findByRole('link', { name: /เพิ่มเพื่อน LINE @117rouni/ });
    expect(line.getAttribute('href')).toBe('https://line.me/R/ti/p/@117rouni');
    const text = document.body.textContent;
    for (const banned of ['฿1,000', 'คอนเทนต์ AI 30 ชิ้น', 'TikTok', '24/7', '50+', 'Council', 'Router', '40%', 'ทันที']) {
      expect(text).not.toContain(banned);
    }
    expect(screen.queryByRole('link', { name: /สั่งซื้อ/ })).toBeNull();
  });

  it('states the commission and payout rules the owner set', async () => {
    render(<MemoryRouter initialEntries={[path]}><EarnHubPage /></MemoryRouter>);
    await screen.findByRole('heading', { level: 1 });
    const text = document.body.textContent;
    expect(text).toContain('เริ่มต้น 20% สูงสุด 30% ตามยอดขายสะสม');
    expect(text).toContain('ทุกวันจันทร์');
    expect(text).toContain('฿100');
  });
});
