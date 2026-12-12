import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiUrl } from '../apiBase';

// ── หน้าพาร์ทเนอร์ทำแทน (Partner / Affiliate Hub) ──────────────────────────────
// ชวนคนช่วยแนะนำผู้ช่วยเลือกของขวัญใน LINE (@117rouni) + สมัครพันธมิตร
// รองรับ ?ref=CODE — นับคลิกให้พันธมิตร
// ไม่โปรโมตแพ็กเกจ/ลิงก์จ่ายเงินในหน้านี้ (โค้ดชำระเงินยังอยู่ที่ /pay ตามเดิม)

export const LINE_OA_URL = 'https://line.me/R/ti/p/@117rouni';

export default function EarnHubPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ref = (searchParams.get('ref') || '').replace(/[^A-Z0-9a-z_-]/g, '').slice(0, 40);
  const [copied, setCopied] = useState('');

  // นับคลิกลิงก์ ref (ครั้งเดียวต่อการเข้าหน้า)
  useEffect(() => {
    if (!ref) return;
    const source = searchParams.get('utm_source') || searchParams.get('source') || '';
    fetch(apiUrl('/api/affiliate/click'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref, source }),
    }).catch(() => {});
  }, [ref]);

  const shareLink = `https://www.openthai-ai.com/earn${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`;

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key); setTimeout(() => setCopied(''), 2000);
  };

  const bg = 'linear-gradient(135deg, #0f0f1a 0%, #1a0a2e 50%, #0a1628 100%)';
  const card = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '18px', padding: '24px' };
  const btnLine = { display: 'block', width: '100%', boxSizing: 'border-box', textAlign: 'center', padding: '16px', borderRadius: '12px', border: 'none', background: '#06c755', color: '#fff', fontSize: '16px', fontWeight: 800, cursor: 'pointer', textDecoration: 'none' };
  const btnGhost = { display: 'block', width: '100%', boxSizing: 'border-box', textAlign: 'center', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#e5e7eb', fontSize: '15px', fontWeight: 700, cursor: 'pointer', textDecoration: 'none' };

  return (
    <div style={{ minHeight: '100vh', background: bg, color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>← หน้าหลัก</button>
        <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}>🤝 พาร์ทเนอร์ทำแทน</h1>
      </div>

      <div style={{ maxWidth: '560px', margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* HERO — พาร์ทเนอร์ทำแทน */}
        <div style={{ ...card, textAlign: 'center', border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.06)' }}>
          <div style={{ fontSize: '13px', color: '#a5b4fc', fontWeight: 700, letterSpacing: '1px' }}>THAMTHAEN · PARTNER</div>
          <h2 style={{ fontSize: '30px', fontWeight: 900, margin: '8px 0 4px' }}>ร่วมเป็นพาร์ทเนอร์ทำแทน</h2>
          <div style={{ fontSize: '15px', color: '#d0d0e0' }}>ช่วยบอกต่อผู้ช่วยเลือกของขวัญใน LINE ให้คนที่กำลังหาของขวัญอยู่</div>
          {ref && <div style={{ marginTop: '12px', fontSize: '12px', color: '#6ee7b7', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '20px', padding: '6px 14px', display: 'inline-block' }}>🤝 ลิงก์พันธมิตร: {ref}</div>}
        </div>

        {/* LINE CTA */}
        <div style={card} data-testid="earn-line-cta">
          <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>💬 ลองผู้ช่วยเลือกของขวัญใน LINE</div>
          <div style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '14px', lineHeight: 1.6 }}>
            เพิ่มเพื่อน LINE @117rouni แล้วพิมพ์บอกว่าจะให้ใคร งบเท่าไร และโอกาสอะไร ผู้ช่วยจะเสนอไอเดียของขวัญพร้อมคำอวยพรสั้น ๆ
          </div>
          <a href={LINE_OA_URL} target="_blank" rel="noopener noreferrer" style={btnLine}>💬 เพิ่มเพื่อน LINE @117rouni</a>
          <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', marginTop: '10px' }}>ลองให้รู้จักก่อน จะได้แนะนำต่อได้ตรงกับที่ใช้จริง</div>
        </div>

        {/* BECOME AFFILIATE */}
        <div style={card}>
          <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>🤝 สมัครเป็นพันธมิตร</div>
          <div style={{ fontSize: '14px', color: '#cbd5e1', marginBottom: '14px', lineHeight: 1.6 }}>
            ค่าคอม <strong style={{ color: '#6ee7b7' }}>เริ่มต้น 20% สูงสุด 30% ตามยอดขายสะสม</strong> คิดจากยอดที่ลูกค้าชำระผ่านลิงก์ของคุณ · จ่ายทุกวันจันทร์ ขั้นต่ำ ฿100 · ไม่รับประกันรายได้
          </div>
          <button onClick={() => navigate('/affiliate')} style={btnGhost}>สมัครพันธมิตร / เปิด Dashboard →</button>
        </div>

        {/* SHARE THIS PAGE */}
        <div style={card}>
          <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '8px' }}>🔗 แชร์หน้าพาร์ทเนอร์นี้</div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <code style={{ flex: 1, minWidth: '200px', fontSize: '13px', color: '#cbd5e1', background: 'rgba(0,0,0,0.3)', padding: '10px 12px', borderRadius: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shareLink}</code>
            <button onClick={() => copy(shareLink, 'share')} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.3)', background: copied === 'share' ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.12)', color: '#6ee7b7', fontWeight: 700, cursor: 'pointer' }}>
              {copied === 'share' ? '✅ คัดลอกแล้ว' : '📋 คัดลอก'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
