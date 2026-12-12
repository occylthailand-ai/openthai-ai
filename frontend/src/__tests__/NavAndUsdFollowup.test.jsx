import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import PricingPage from '../pages/PricingPage';

describe('follow-ups 12 Dec', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'sendBeacon', { value: vi.fn(() => true), configurable: true, writable: true });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('homepage nav can wrap on mobile so the language switcher does not cover the logo', () => {
    const { container } = render(<MemoryRouter><LandingPage /></MemoryRouter>);
    expect(container.querySelector('nav.landing-nav .landing-nav-brand')).not.toBeNull();
    expect(container.querySelector('nav.landing-nav .landing-nav-actions')).not.toBeNull();
    const css = [...container.querySelectorAll('style')].map((s) => s.textContent).join('');
    expect(css).toMatch(/\.landing-nav \{ flex-wrap: wrap/);
    expect(css).toMatch(/@media \(max-width: 640px\) \{\s*\.landing-nav-actions \{ flex: 1 1 100%/);
  });

  it('pricing shows no ≈ $ USD estimate and keeps ฿ prices', () => {
    const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
    const text = container.textContent;
    expect(text).not.toContain('USD');
    for (const p of ['฿0', '฿20', '฿30']) expect(text).toContain(p);
  });
});
