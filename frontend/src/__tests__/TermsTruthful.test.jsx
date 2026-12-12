import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import TermsPage from '../pages/TermsPage';

describe('terms of service match the LINE gift assistant and live prices', () => {
  const renderTerms = () => render(<MemoryRouter initialEntries={['/terms']}><TermsPage /></MemoryRouter>).container.textContent;

  it('describes the LINE gift assistant, not the old TikTok content generator', () => {
    const text = renderTerms();
    expect(text).toContain('ผู้ช่วยใน LINE');
    expect(text).toContain('@117rouni');
    expect(text).not.toContain('TikTok');
    expect(text).not.toContain('AI Content Generator');
  });

  it('lists the plans and prices shown on /pricing (Free, Pro ฿20, Premier ฿30)', () => {
    const text = renderTerms();
    expect(text).toContain('Pro (20 บาท/เดือน)');
    expect(text).toContain('Premier (30 บาท/เดือน)');
    expect(text).toContain('Free / Pro / Premier');
    for (const stale of ['149', '299', 'Business']) {
      expect(text, stale).not.toContain(stale);
    }
  });
});
