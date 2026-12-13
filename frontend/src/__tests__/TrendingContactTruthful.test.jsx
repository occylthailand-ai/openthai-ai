import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import TrendingPage from '../pages/TrendingPage';
import ContactPage from '../pages/ContactPage';
import { ToastProvider } from '../components/ToastContext';

const BANNED = ['TikTok', 'สร้างคอนเทนต์', 'Business', 'ภายิน'];
const TRENDING = {
  hashtags: [{ tag: '#ของขวัญ' }, { tag: '#ไอเดียของขวัญ' }],
  topics: [{ topic: 'ไอเดียของขวัญปีใหม่ตามงบ' }],
  sounds: [],
  ts: '2026-12-13T00:00:00.000Z',
  source: 'curated',
};

describe('/trending and /contact match the LINE gift assistant', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(TRENDING), { status: 200, headers: { 'Content-Type': 'application/json' } }))));
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('/trending has no old content-generator framing and links to the LINE assistant', async () => {
    const { container, getByText } = render(
      <MemoryRouter initialEntries={['/trending']}><ToastProvider><TrendingPage /></ToastProvider></MemoryRouter>,
    );
    await waitFor(() => expect(container.textContent).toContain('#ของขวัญ'));
    // visit every tab so tab-only copy is checked too
    for (const tab of ['📈 Topics', '🎵 Sounds', '#️⃣ Hashtags']) {
      const btn = [...container.querySelectorAll('button')].find((b) => b.textContent.trim() === tab);
      if (btn) fireEvent.click(btn);
      for (const s of BANNED) expect(container.textContent, `${tab}: ${s}`).not.toContain(s);
    }
    expect(container.textContent).toContain('เทรนด์ของขวัญ');
    const cta = getByText('ให้ผู้ช่วยใน LINE ช่วยเลือก');
    const link = cta.closest('a');
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe('https://line.me/R/ti/p/@117rouni');
  });

  it('/contact has no Business plan and no typo', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/contact']}><ToastProvider><ContactPage /></ToastProvider></MemoryRouter>,
    );
    const options = [...container.querySelectorAll('option')].map((o) => o.textContent).join(' | ');
    const text = container.textContent + ' ' + options;
    for (const s of BANNED) expect(text, s).not.toContain(s);
    expect(text).toContain('แผน Pro / Premier');
  });
});
