import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import PrivacyPage from '../pages/PrivacyPage';

describe('privacy policy matches the LINE gift assistant', () => {
  const renderPrivacy = () => render(<MemoryRouter initialEntries={['/privacy']}><PrivacyPage /></MemoryRouter>).container.textContent;

  it('describes the LINE gift assistant, not the old AI Generator', () => {
    const text = renderPrivacy();
    expect(text).toContain('ผู้ช่วยเลือกของขวัญใน LINE');
    expect(text).toContain('@117rouni');
    expect(text).not.toContain('AI Generator');
    expect(text).not.toContain('AI Content Generator');
  });
});
