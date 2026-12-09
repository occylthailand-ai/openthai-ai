import React from 'react';
import { apiUrl } from '../apiBase';

// ทำแทน — LINE add-friend CTA for the home page (/) and the pricing page (/pricing).
// LINE OA id @117rouni (docs/BRAND.md). Clicks are counted anonymously:
// POST /api/events { name: 'line_cta_click', page } — no user id, device id or cookie is sent.
export const LINE_ADD_FRIEND_URL = 'https://line.me/R/ti/p/@117rouni';
export const LINE_CTA_TEXT = 'เพิ่มเพื่อน LINE แล้วพิมพ์ 1212';
export const LINE_CTA_COPY = 'เลือกของขวัญให้คนสำคัญใน LINE — ลองฟรี';

export function trackLineCtaClick(page) {
  try {
    const url = apiUrl('/api/events');
    const body = JSON.stringify({ name: 'line_cta_click', page });
    // text/plain keeps the beacon a CORS-"simple" request (no preflight); the server parses it.
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
    }
    if (typeof fetch === 'function') {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {});
    }
  } catch (_) {
    // counting must never block the link
  }
}

export default function LineAddFriendCta({ page }) {
  return (
    <div data-testid="line-add-friend-cta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, margin: '0 auto', textAlign: 'center' }}>
      <a
        href={LINE_ADD_FRIEND_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackLineCtaClick(page)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#06C755', color: '#fff', borderRadius: 50, padding: '14px 30px', fontSize: 16, fontWeight: 800, textDecoration: 'none', boxShadow: '0 8px 24px rgba(6,199,85,0.3)' }}
      >
        <span aria-hidden="true">💬</span> {LINE_CTA_TEXT}
      </a>
      <p style={{ margin: 0, fontSize: 14, color: '#94a3b8' }}>{LINE_CTA_COPY}</p>
    </div>
  );
}
