import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import LineAddFriendCta, { LINE_ADD_FRIEND_URL, trackLineCtaClick } from '../components/LineAddFriendCta';
import LandingPage from '../pages/LandingPage';
import PricingPage from '../pages/PricingPage';
import App from '../App';
import { LanguageProvider } from '../i18n';

const HREF = 'https://line.me/R/ti/p/@117rouni';

function expectCta(page) {
  const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
  expect(link).toHaveAttribute('href', HREF);
  expect(screen.getByText('เลือกของขวัญให้คนสำคัญใน LINE — ลองฟรี')).toBeInTheDocument();
  fireEvent.click(link);
  return link;
}

describe('LINE add-friend CTA', () => {
  let beacon;
  beforeEach(() => {
    beacon = vi.fn(() => true);
    Object.defineProperty(navigator, 'sendBeacon', { value: beacon, configurable: true, writable: true });
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 200 }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('uses the LINE OA id @117rouni', () => {
    expect(LINE_ADD_FRIEND_URL).toBe(HREF);
  });

  it('renders the button with the right href and copy', () => {
    render(<LineAddFriendCta page="home" />);
    expectCta('home');
  });

  it('home page (/) shows the button linking to LINE @117rouni', () => {
    render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    expectCta('home');
    expect(beacon).toHaveBeenCalledTimes(1);
    const [url, blob] = beacon.mock.calls[0];
    expect(url).toBe('/api/events');
    expect(blob.type.toLowerCase()).toBe('text/plain;charset=utf-8');
  });

  it('pricing page (/pricing) shows the button linking to LINE @117rouni', () => {
    render(<MemoryRouter initialEntries={['/pricing']}><PricingPage /></MemoryRouter>);
    expectCta('pricing');
  });

  it('sends only { name, page } — no user id, device id or cookie', async () => {
    trackLineCtaClick('pricing');
    const blob = beacon.mock.calls[0][1];
    const text = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsText(blob); });
    expect(JSON.parse(text)).toEqual({ name: 'line_cta_click', page: 'pricing' });
  });

  it('home page does not auto-open the welcome spin wheel over the LINE CTA', () => {
    vi.useFakeTimers();
    try {
      // Node 25+ ships a built-in localStorage accessor that is undefined unless
      // --localstorage-file is set. Vitest 1 does not copy jsdom's Storage over it,
      // so the scheduled Drive Report (node-version: lts/* -> Node 26) threw here.
      try { globalThis.localStorage?.removeItem('otai_growth'); } catch { /* storage unavailable in this runtime */ }
      render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
      vi.advanceTimersByTime(2500);
      expect(screen.queryByText(/หมุนรับของขวัญต้อนรับ/)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'หมุนเลย!' })).not.toBeInTheDocument();
      const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
      expect(link).toHaveAttribute('href', HREF);
    } finally {
      vi.useRealTimers();
    }
  });

  it('home page does not open the exit-intent popup over the LINE CTA after 60 s', () => {
    vi.useFakeTimers();
    try {
      // Same guard as #140: Node 25+ built-in session/localStorage accessors can be undefined.
      try { globalThis.sessionStorage?.removeItem('otai_exit'); } catch { /* storage unavailable in this runtime */ }
      window.__otaiModalOpen = false;
      render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
      // act() flushes the state update from the 60 s timer; without it the popup
      // would not be in the DOM yet and this check would pass even if mounted.
      act(() => { vi.advanceTimersByTime(60000); });
      expect(screen.queryByText(/รับส่วนลด 50% เดือนแรก/)).not.toBeInTheDocument();
      expect(screen.queryByText(/เดี๋ยวก่อน/)).not.toBeInTheDocument();
      const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
      expect(link).toHaveAttribute('href', HREF);
    } finally {
      vi.useRealTimers();
    }
  });

  it('home page does not show the fabricated live social-proof toast after 5 s', () => {
    vi.useFakeTimers();
    try {
      render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
      // act() flushes the state update from the toast's 4 s start timer.
      act(() => { vi.advanceTimersByTime(5000); });
      expect(screen.queryByText(/เพิ่งสร้างคอนเทนต์/)).not.toBeInTheDocument();
      expect(screen.queryByText(/กำลังใช้งานสด/)).not.toBeInTheDocument();
      const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
      expect(link).toHaveAttribute('href', HREF);
    } finally {
      vi.useRealTimers();
    }
  });

  it('home page places the LINE CTA link before the hero h1 in DOM order', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
    expect(link).toHaveAttribute('href', HREF);
    const h1 = container.querySelector('h1');
    expect(h1).not.toBeNull();
    // eslint-disable-next-line no-bitwise
    expect(link.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('home hero and document title use the LINE gift-assistant copy, not TikTok content', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    const h1 = container.querySelector('h1');
    expect(h1).not.toBeNull();
    expect(h1.textContent).toContain('เลือกของขวัญให้คนสำคัญ');
    expect(h1.textContent).toContain('ใน LINE');
    expect(h1.textContent).not.toMatch(/TikTok/);
    expect(container.textContent).toContain('บอกว่าให้ใคร งบเท่าไร โอกาสอะไร');
    expect(container.textContent).toContain('แล้วรับไอเดียของขวัญพร้อมข้อความอวยพร');
    expect(document.title).toBe('Thamthaen | ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ');
    expect(document.title).not.toMatch(/TikTok/);
    const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
    expect(link).toHaveAttribute('href', HREF);
  });

  it('home hero h1 has no typewriter line with old product names after 3 s', () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
      act(() => { vi.advanceTimersByTime(3000); });
      const h1 = container.querySelector('h1');
      expect(h1).not.toBeNull();
      expect(h1.textContent).not.toContain('"');
      for (const name of ['ผ้าไหมอุบล', 'น้ำพริกป้าแดง', 'เซรั่มข้าวหอม', 'กาแฟดอยช้าง', 'สบู่มะขาม']) {
        expect(h1.textContent).not.toContain(name);
      }
      expect(h1.textContent).toContain('เลือกของขวัญให้คนสำคัญ');
      expect(h1.textContent).toContain('ใน LINE');
      const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
      expect(link).toHaveAttribute('href', HREF);
    } finally {
      vi.useRealTimers();
    }
  });

  it('home page has no "฿1,000/วัน" earn claim and the nav says "พาร์ทเนอร์"', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    expect(container.textContent).not.toContain('฿1,000/วัน');
    const partner = [...container.querySelectorAll('button')].filter((b) => /พาร์ทเนอร์/.test(b.textContent));
    expect(partner.length).toBeGreaterThanOrEqual(2); // nav "พาร์ทเนอร์" + hero "ร่วมเป็นพาร์ทเนอร์ทำแทน"
    for (const b of partner) {
      expect(b.textContent).not.toMatch(/฿|\/วัน|\/day|每天|\d/);
    }
    const link = screen.getByRole('link', { name: /เพิ่มเพื่อน LINE แล้วพิมพ์ 1212/ });
    expect(link).toHaveAttribute('href', HREF);
  });

  it('home footer tagline has no "TikTok" and no platform count', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><LandingPage /></MemoryRouter>);
    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();
    expect(footer.textContent).not.toMatch(/TikTok/i);
    expect(footer.textContent).not.toContain('241');
    expect(footer.textContent).toContain('ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ');
  });

  it('renders exactly one cookie consent banner (the kept ConsentBanner)', async () => {
    // Same guard as #140: Node 25+ built-in localStorage accessor can be undefined.
    try { globalThis.localStorage?.removeItem('openthai_consent_v1.0.0'); } catch { /* storage unavailable */ }
    try { globalThis.localStorage?.removeItem('openthai_consent_v1'); } catch { /* storage unavailable */ }
    try { globalThis.localStorage?.removeItem('auth_token'); } catch { /* storage unavailable */ }
    const { container } = render(<LanguageProvider><App /></LanguageProvider>);
    await screen.findAllByText(/คุกกี้/, {}, { timeout: 4000 });
    const banners = [...container.querySelectorAll('[data-testid="consent-banner"]')];
    const cookieTexts = screen.queryAllByText(/เราใช้คุกกี้|คุกกี้และข้อมูลตาม/);
    expect(banners.length).toBe(1);
    expect(cookieTexts.length).toBe(1);
    // PDPABanner's own copy must not render
    expect(screen.queryByText(/ยอมรับทั้งหมด ✓/)).not.toBeInTheDocument();
  });

  it('falls back to fetch keepalive when sendBeacon is unavailable', () => {
    Object.defineProperty(navigator, 'sendBeacon', { value: undefined, configurable: true, writable: true });
    trackLineCtaClick('home');
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, opts] = fetch.mock.calls[0];
    expect(url).toBe('/api/events');
    expect(opts.keepalive).toBe(true);
    expect(opts.credentials).toBe('omit');
    expect(JSON.parse(opts.body)).toEqual({ name: 'line_cta_click', page: 'home' });
  });
});
