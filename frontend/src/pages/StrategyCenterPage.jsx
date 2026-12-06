import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Strategy Center — ทำแทน ─────────────────────────────────────────────────
// หน้านี้ตั้งใจไม่มีตัวเลขตลาด คะแนนเทียบคู่แข่ง รายได้คาดการณ์ หรือพาร์ทเนอร์ที่ยังยืนยันไม่ได้
// เพิ่มตัวเลขได้เมื่อมีข้อมูลจริงจากระบบ/แหล่งอ้างอิงที่ตรวจสอบได้ (และระบุแหล่งที่มา) เท่านั้น

const POSITIONING = {
  name: 'ทำแทน',
  latin: 'Thamthaen',
  tagline: 'ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ',
  audience: 'คนไทยทั่วไปที่ใช้ LINE และต้องการตัวช่วยเลือกของขวัญ',
  job: 'บอกผู้รับ งบ และโอกาส → ได้ตัวเลือกไม่กี่ข้อพร้อมเหตุผล → ช่วยเขียนข้อความและขั้นตอนถัดไป',
};

const PRINCIPLES = [
  { icon: '🏷️', title: 'บอกชัดว่าเป็น AI', desc: 'คำแนะนำมาจาก AI ผู้ใช้เป็นคนตัดสินใจ' },
  { icon: '🚫', title: 'ไม่แต่งตัวเลข/รีวิว', desc: 'ไม่อ้างยอดผู้ใช้ รีวิว หรือคะแนนที่ยืนยันไม่ได้' },
  { icon: '🩺', title: 'ไม่อ้างสรรพคุณทางการแพทย์', desc: 'ไม่สัญญาผลลัพธ์ ไม่โฆษณาเกินจริง' },
  { icon: '🔒', title: 'PDPA', desc: 'เก็บข้อมูลเท่าที่จำเป็น ปิดบังข้อมูลส่วนบุคคลในล็อก' },
];

const NOW = [
  { label: 'แบรนด์', value: 'ทำแทน (Thamthaen) — เปลี่ยนชื่อจากชื่อเดิมใน UI แล้ว' },
  { label: 'ช่องทางหลัก', value: 'LINE OA @117rouni' },
  { label: 'เว็บ', value: 'openthai-ai.vercel.app (URL เดิม ยังไม่มีโดเมนใหม่)' },
];

const NEXT = [
  'สร้าง flow "ช่วยเลือกของขวัญ" ใน LINE ให้ใช้ได้จริงตั้งแต่ข้อความแรก',
  'ทดสอบกับผู้ใช้กลุ่มแรก แล้ววัดผลจากข้อมูลจริงในระบบ',
  'ตรวจเครื่องหมายการค้า (DIP) และจดโดเมน/แฮนเดิลก่อนประกาศชื่อสาธารณะ',
  'ย้ายโดเมน/อีเมลที่ยังเป็นชื่อเดิม เมื่อมีโดเมนใหม่',
];

const TABS = [
  { id: 'positioning', label: '🎯 Positioning' },
  { id: 'principles',  label: '🛡️ หลักการ' },
  { id: 'status',      label: '📍 สถานะ & ถัดไป' },
];

export default function StrategyCenterPage() {
  const [tab, setTab] = useState('positioning');
  const navigate = useNavigate();

  const s = {
    page: { minHeight: '100vh', background: '#080812', color: '#fff', fontFamily: 'system-ui, sans-serif' },
    header: { background: 'linear-gradient(180deg,rgba(99,102,241,0.12) 0%,transparent 100%)', borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '28px 24px 0' },
    body: { padding: '24px 20px', maxWidth: 960, margin: '0 auto' },
    card: { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '20px 22px', marginBottom: 14 },
    h3: { margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: '#e2e8f0' },
    muted: { color: '#94a3b8', fontSize: 14, lineHeight: 1.7, margin: 0 },
  };

  const tabBtn = (t) => (
    <button key={t.id} onClick={() => setTab(t.id)} style={{
      background: tab === t.id ? 'rgba(99,102,241,0.25)' : 'transparent',
      border: `1px solid ${tab === t.id ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.08)'}`,
      borderRadius: 10, color: tab === t.id ? '#fff' : '#64748b', cursor: 'pointer',
      fontSize: 13, fontWeight: tab === t.id ? 700 : 400, padding: '8px 14px', whiteSpace: 'nowrap',
    }}>{t.label}</button>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ fontSize: 28 }}>🧠</div>
            <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Strategy Center — {POSITIONING.name}</h1>
          </div>
          <p style={{ color: '#64748b', margin: '0 0 20px', fontSize: 14 }}>{POSITIONING.tagline}</p>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 12 }}>{TABS.map(tabBtn)}</div>
        </div>
      </div>

      <div style={s.body}>
        {tab === 'positioning' && (
          <>
            <div style={s.card}>
              <h3 style={s.h3}>ชื่อ</h3>
              <p style={s.muted}><strong style={{ color: '#fff' }}>{POSITIONING.name}</strong> ({POSITIONING.latin})</p>
            </div>
            <div style={s.card}>
              <h3 style={s.h3}>กลุ่มเป้าหมาย</h3>
              <p style={s.muted}>{POSITIONING.audience}</p>
            </div>
            <div style={s.card}>
              <h3 style={s.h3}>งานที่ช่วยทำ</h3>
              <p style={s.muted}>{POSITIONING.job}</p>
            </div>
          </>
        )}

        {tab === 'principles' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14 }}>
            {PRINCIPLES.map((p) => (
              <div key={p.title} style={s.card}>
                <div style={{ fontSize: 26, marginBottom: 8 }}>{p.icon}</div>
                <h3 style={s.h3}>{p.title}</h3>
                <p style={s.muted}>{p.desc}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'status' && (
          <>
            <div style={s.card}>
              <h3 style={s.h3}>ตอนนี้</h3>
              {NOW.map((n) => (
                <p key={n.label} style={{ ...s.muted, marginBottom: 6 }}><strong style={{ color: '#e2e8f0' }}>{n.label}:</strong> {n.value}</p>
              ))}
            </div>
            <div style={s.card}>
              <h3 style={s.h3}>ถัดไป</h3>
              <ol style={{ ...s.muted, paddingLeft: 20 }}>
                {NEXT.map((n) => <li key={n} style={{ marginBottom: 6 }}>{n}</li>)}
              </ol>
            </div>
            <button onClick={() => navigate('/pitch')} style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 10, color: '#a5b4fc', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '10px 16px' }}>
              ดู Pitch Deck →
            </button>
          </>
        )}
      </div>
    </div>
  );
}
