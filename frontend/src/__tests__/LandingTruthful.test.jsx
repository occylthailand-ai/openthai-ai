import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import PricingPage from '../pages/PricingPage';
import NotFoundPage from '../pages/NotFoundPage';

const HREF = 'https://line.me/R/ti/p/@117rouni';

describe('homepage copy is truthful (ประธาน 12 ธ.ค.)', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', { value: vi.fn(() => true), configurable: true, writable: true });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('hero CTA opens the LINE gift assistant (no login wall)', () => {
    render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    const cta = screen.getByTestId('hero-line-cta');
    expect(cta).toHaveAttribute('href', HREF);
    expect(cta.textContent).toContain('LINE');
  });

  it('drops unsupported claims and invented figures', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    const text = container.textContent;
    for (const banned of ['UNESCO', 'ส่งฟรี', '9.2', '10 วินาที', 'ไทยแท้ 100%', 'Critic 9.0', '241+', '40%', '18 Skills', 'ฟรี 7 วัน']) {
      expect(text, banned).not.toContain(banned);
    }
    expect(text).toContain('ภาพจำลอง');
    expect(text).toContain('เริ่มต้น 20% สูงสุด 30% ตามยอดขายสะสม');
  });

  it('does not mount the StreakToast over the header', () => {
    localStorage.setItem('streak_last', '2000-01-01');
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    expect(container.textContent).not.toMatch(/Streak|วันติด/);
  });

  it('pricing keeps prices but drops unsupported Premier perks and ≈ $1 on ฿30', () => {
    const { container } = render(<MemoryRouter initialEntries={['/pricing']}><PricingPage /></MemoryRouter>);
    const text = container.textContent;
    expect(text).toContain('฿20');
    expect(text).toContain('฿30');
    for (const banned of ['SLA 99.9%', 'White-label', 'Dedicated Manager', '40%']) expect(text, banned).not.toContain(banned);
    expect(text.match(/≈ \$1 USD/g) || []).toHaveLength(1); // เหลือเฉพาะ Pro (ไม่เปลี่ยนราคา)
  });

  it('404 page points to LINE instead of the AI Generator', () => {
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>);
    expect(screen.getByRole('link', { name: /LINE/ })).toHaveAttribute('href', HREF);
    expect(screen.queryByText(/AI Generator/)).toBeNull();
  });
});
