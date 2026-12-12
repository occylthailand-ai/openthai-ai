import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';

const OLD = ['AI Generator', 'AI 生成器', 'ร้านค้า', 'ตลาดสินค้าไทย', 'Powered by Gemini'];
const OLD_ROUTES = ['/ai-generator', '/store', '/catalog'];

function LocationProbe() {
  const loc = useLocation();
  return <div data-testid="loc">{loc.pathname}</div>;
}

describe('homepage footer matches the LINE gift assistant', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', { value: vi.fn(() => true), configurable: true, writable: true });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  const renderHome = () => render(
    <MemoryRouter initialEntries={['/']}><LandingPage /><LocationProbe /></MemoryRouter>,
  );

  it('footer has no old-product labels', () => {
    const { container } = renderHome();
    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();
    for (const s of OLD) expect(footer.textContent, s).not.toContain(s);
  });

  it('nothing in the footer navigates to /ai-generator, /store or /catalog', () => {
    const { container, getByTestId } = renderHome();
    const footer = container.querySelector('footer');
    for (const a of footer.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      for (const r of OLD_ROUTES) expect(href === r || href.startsWith(r + '/') || href.startsWith(r + '?'), href).toBe(false);
    }
    const clickable = [...footer.querySelectorAll('div, span, button')].filter((el) => el.style && el.style.cursor === 'pointer');
    expect(clickable.length).toBeGreaterThan(0);
    for (const el of clickable) {
      fireEvent.click(el);
      expect(OLD_ROUTES, el.textContent).not.toContain(getByTestId('loc').textContent);
    }
  });

  it('footer keeps pricing, Affiliate, privacy, terms and the tagline', () => {
    const { container } = renderHome();
    const footer = container.querySelector('footer');
    const text = footer.textContent;
    for (const s of ['ราคา', 'Affiliate', 'นโยบายความเป็นส่วนตัว', 'ข้อกำหนดการใช้งาน', 'ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ']) {
      expect(text, s).toContain(s);
    }
    // privacy / terms links still navigate
    const clickable = [...footer.querySelectorAll('div')].filter((el) => el.style && el.style.cursor === 'pointer');
    const labels = clickable.map((el) => el.textContent);
    expect(labels).toContain('ราคา');
    expect(labels).toContain('Affiliate');
  });
});
