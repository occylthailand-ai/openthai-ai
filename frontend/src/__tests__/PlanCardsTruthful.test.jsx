import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import PricingPage from '../pages/PricingPage';
import PaymentPage from '../pages/PaymentPage';
import { ToastProvider } from '../components/ToastContext';

const BANNED = ['TikTok', '241+', 'AI Critic', 'AI Generator', 'คอนเทนต์', 'Creator', 'White-label', 'SLA', 'Dedicated Manager', 'AI Video'];
const LINE_URL = 'https://line.me/R/ti/p/@117rouni';

describe('plan cards describe the LINE gift assistant', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', { value: vi.fn(() => true), configurable: true, writable: true });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  const pricingText = () => render(<MemoryRouter initialEntries={['/pricing']}><PricingPage /></MemoryRouter>).container.textContent;
  const paymentText = (plan) => render(
    <MemoryRouter initialEntries={[`/payment?plan=${plan}`]}><ToastProvider><PaymentPage /></ToastProvider></MemoryRouter>,
  ).container.textContent;

  it('/pricing shows LINE gift assistant copy, no old-product claims, and keeps ฿0 / ฿20 / ฿30', () => {
    const text = pricingText();
    for (const s of BANNED) expect(text, s).not.toContain(s);
    expect(text).toContain('ผู้ช่วยเลือกของขวัญใน LINE');
    expect(text).toContain('@117rouni');
    for (const p of ['฿0', '฿20', '฿30']) expect(text, p).toContain(p);
    expect(text).not.toContain('ฟรี 7 วัน');
  });

  for (const plan of ['pro', 'premier']) {
    it(`/payment?plan=${plan} shows LINE gift assistant copy, no old-product claims, and keeps ฿20 / ฿30`, () => {
      const text = paymentText(plan);
      for (const s of BANNED) expect(text, s).not.toContain(s);
      expect(text).toContain('ผู้ช่วยเลือกของขวัญใน LINE');
      expect(text).toContain('@117rouni');
      expect(text).toContain('เลือกแผนที่เหมาะกับคุณ — ยกเลิกได้ทุกเมื่อ');
      for (const p of ['฿20', '฿30']) expect(text, p).toContain(p);
    });
  }

  it('Free "ใช้ฟรีเลย" button on /pricing opens the LINE add-friend link', () => {
    const loc = { href: 'http://localhost/pricing' };
    Object.defineProperty(window, 'location', { value: loc, writable: true, configurable: true });
    render(<MemoryRouter initialEntries={['/pricing']}><PricingPage /></MemoryRouter>);
    fireEvent.click(screen.getByText('ใช้ฟรีเลย'));
    expect(loc.href).toBe(LINE_URL);
  });
});
