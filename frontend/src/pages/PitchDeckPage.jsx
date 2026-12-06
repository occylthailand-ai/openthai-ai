import React, { useState, useEffect, useCallback } from 'react';

// ── Slide Data ───────────────────────────────────────────────────────────────
// หมายเหตุ: เด็คนี้ตั้งใจไม่ใส่ตัวเลขตลาด/ผู้ใช้/รายได้ที่ยังยืนยันไม่ได้
// ใส่ตัวเลขได้เมื่อมีข้อมูลจริงจากระบบ (และระบุแหล่งที่มา) เท่านั้น
const h2 = { fontSize: 'clamp(26px,4vw,40px)', fontWeight: 800, margin: '0 0 28px', color: '#fff' };
const kicker = (color) => ({ fontSize: 14, color, fontWeight: 700, letterSpacing: 2, marginBottom: 8 });
const card = (rgb) => ({ background: `rgba(${rgb},0.08)`, border: `1px solid rgba(${rgb},0.25)`, borderRadius: 14, padding: '18px 20px' });

function Cards({ items, rgb }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16 }}>
      {items.map((p) => (
        <div key={p.title} style={card(rgb)}>
          <div style={{ fontSize: 30, marginBottom: 8 }}>{p.icon}</div>
          <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', marginBottom: 6 }}>{p.title}</div>
          <div style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>{p.desc}</div>
        </div>
      ))}
    </div>
  );
}

const SLIDES = [
  // 1 — Cover
  {
    id: 'cover', bg: 'linear-gradient(135deg,#0a0a1a 0%,#1a1a3e 100%)',
    render: () => (
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 20 }}>💬</div>
        <h1 style={{ fontSize: 'clamp(40px,7vw,64px)', fontWeight: 900, margin: 0, background: 'linear-gradient(135deg,#6366f1,#10b981,#f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.1 }}>
          ทำแทน
        </h1>
        <p style={{ fontSize: 'clamp(14px,2.5vw,18px)', color: '#94a3b8', margin: '8px 0 0' }}>Thamthaen</p>
        <p style={{ fontSize: 'clamp(16px,3vw,24px)', color: '#cbd5e1', margin: '20px 0 8px', fontWeight: 600 }}>
          ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ
        </p>
        <p style={{ fontSize: 'clamp(13px,2vw,16px)', color: '#64748b', margin: 0 }}>
          เริ่มจากเรื่องที่ทุกคนเจอ: เลือกของขวัญให้คนสำคัญ
        </p>
      </div>
    )
  },
  // 2 — Problem
  {
    id: 'problem', label: 'ปัญหา', bg: 'linear-gradient(135deg,#1a0a0a 0%,#3e1a1a 100%)',
    render: () => (
      <div style={{ maxWidth: 900 }}>
        <div style={kicker('#ef4444')}>THE PROBLEM</div>
        <h2 style={h2}>เลือกของขวัญ<span style={{ color: '#ef4444' }}>เสียเวลา</span> และไม่แน่ใจว่าใช่</h2>
        <Cards rgb="239,68,68" items={[
          { icon: '🤯', title: 'ตัวเลือกเยอะเกิน', desc: 'เปิดหลายแอป หลายร้าน แต่ยังตัดสินใจไม่ได้' },
          { icon: '💸', title: 'กลัวเกินงบ / ไม่คุ้ม', desc: 'อยากได้ของที่เหมาะกับงบและโอกาสจริง ๆ' },
          { icon: '🎯', title: 'ไม่รู้ว่าผู้รับชอบอะไร', desc: 'ต้องคิดเองจากข้อมูลไม่กี่อย่างที่รู้' },
        ]} />
      </div>
    )
  },
  // 3 — Solution
  {
    id: 'solution', label: 'ทางออก', bg: 'linear-gradient(135deg,#0a1a12 0%,#123e2a 100%)',
    render: () => (
      <div style={{ maxWidth: 900 }}>
        <div style={kicker('#10b981')}>THE SOLUTION</div>
        <h2 style={h2}>พิมพ์บอกในแชท — <span style={{ color: '#10b981' }}>ทำแทน</span> ช่วยคิดให้</h2>
        <Cards rgb="16,185,129" items={[
          { icon: '1️⃣', title: 'บอกโจทย์', desc: 'ผู้รับเป็นใคร งบเท่าไร โอกาสอะไร' },
          { icon: '2️⃣', title: 'ได้ตัวเลือกพร้อมเหตุผล', desc: 'ไอเดียไม่กี่ข้อที่อธิบายได้ว่าทำไมเหมาะ' },
          { icon: '3️⃣', title: 'จัดต่อให้', desc: 'ช่วยเขียนข้อความการ์ด/ข้อความอวยพร และขั้นตอนถัดไป' },
        ]} />
      </div>
    )
  },
  // 4 — Who
  {
    id: 'who', label: 'กลุ่มเป้าหมาย', bg: 'linear-gradient(135deg,#0a0f1a 0%,#1a2a3e 100%)',
    render: () => (
      <div style={{ maxWidth: 900 }}>
        <div style={kicker('#38bdf8')}>WHO IT'S FOR</div>
        <h2 style={h2}>คนไทยทั่วไปที่ใช้ LINE ทุกวัน</h2>
        <Cards rgb="56,189,248" items={[
          { icon: '🎂', title: 'วันเกิด / วันครบรอบ', desc: 'ของขวัญให้ครอบครัว แฟน เพื่อน' },
          { icon: '🧧', title: 'เทศกาล', desc: 'ปีใหม่ ตรุษจีน สงกรานต์ วันแม่ วันพ่อ' },
          { icon: '🤝', title: 'ของฝาก / ขอบคุณ', desc: 'ของฝากผู้ใหญ่ เพื่อนร่วมงาน' },
        ]} />
      </div>
    )
  },
  // 5 — Principles
  {
    id: 'principles', label: 'หลักการ', bg: 'linear-gradient(135deg,#1a140a 0%,#3e2e12 100%)',
    render: () => (
      <div style={{ maxWidth: 900 }}>
        <div style={kicker('#f59e0b')}>HOW WE WORK</div>
        <h2 style={h2}>ซื่อตรงกับผู้ใช้</h2>
        <Cards rgb="245,158,11" items={[
          { icon: '🏷️', title: 'บอกชัดว่าเป็น AI', desc: 'คำแนะนำมาจาก AI ผู้ใช้ตัดสินใจเอง' },
          { icon: '🚫', title: 'ไม่แต่งตัวเลข/รีวิว', desc: 'ไม่อ้างสรรพคุณทางการแพทย์ ไม่สัญญาผลลัพธ์' },
          { icon: '🔒', title: 'เคารพข้อมูลส่วนบุคคล', desc: 'เก็บเท่าที่จำเป็น ตาม PDPA' },
        ]} />
      </div>
    )
  },
  // 6 — Status / ask
  {
    id: 'ask', label: 'สถานะ', bg: 'linear-gradient(135deg,#120a1a 0%,#2a123e 100%)',
    render: () => (
      <div style={{ textAlign: 'center', maxWidth: 760 }}>
        <div style={kicker('#a78bfa')}>STATUS</div>
        <h2 style={{ ...h2, margin: '0 0 16px' }}>กำลังทดสอบกับผู้ใช้กลุ่มแรก</h2>
        <p style={{ color: '#cbd5e1', fontSize: 16, lineHeight: 1.8, margin: '0 0 24px' }}>
          ลองได้ที่ LINE OA @117rouni · openthai-ai.vercel.app<br />
          ตัวเลขผู้ใช้และผลลัพธ์จะเพิ่มเมื่อมีข้อมูลจริงจากระบบเท่านั้น
        </p>
        <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ</p>
      </div>
    )
  },
];

export default function PitchDeckPage() {
  const [idx, setIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const go = useCallback((d) => {
    setIdx(prev => Math.max(0, Math.min(SLIDES.length - 1, prev + d)));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const slide = SLIDES[idx];

  return (
    <div style={{ minHeight: '100vh', background: '#050510', color: '#fff', fontFamily: 'system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      {!fullscreen && (
        <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>🎯</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, background: 'linear-gradient(135deg,#6366f1,#10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Investor & Partner Pitch Deck</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>ทำแทน · {SLIDES.length} slides · กด ← → เลื่อน · พิมพ์/PDF: Ctrl+P</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => window.print()} style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#a5b4fc', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '7px 14px' }}>🖨️ Export PDF</button>
            <button onClick={() => setFullscreen(true)} style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, color: '#6ee7b7', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '7px 14px' }}>⛶ Present</button>
          </div>
        </div>
      )}

      {/* Slide */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: fullscreen ? '20px' : '40px 24px', background: slide.bg, position: 'relative', transition: 'background 0.5s ease' }}>
        {fullscreen && (
          <button onClick={() => setFullscreen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', cursor: 'pointer', fontSize: 13, padding: '6px 12px', zIndex: 10 }}>✕ ออก (Esc)</button>
        )}
        <div style={{ width: '100%', maxWidth: 1000, display: 'flex', justifyContent: slide.id === 'cover' || slide.id === 'ask' ? 'center' : 'flex-start' }}>
          {slide.render()}
        </div>

        {/* Nav arrows */}
        <button onClick={() => go(-1)} disabled={idx === 0} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 44, height: 44, color: '#fff', cursor: idx === 0 ? 'default' : 'pointer', fontSize: 20, opacity: idx === 0 ? 0.3 : 1 }}>‹</button>
        <button onClick={() => go(1)} disabled={idx === SLIDES.length - 1} style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: 44, height: 44, color: '#fff', cursor: idx === SLIDES.length - 1 ? 'default' : 'pointer', fontSize: 20, opacity: idx === SLIDES.length - 1 ? 0.3 : 1 }}>›</button>
      </div>

      {/* Bottom progress */}
      <div style={{ padding: '14px 20px', borderTop: fullscreen ? 'none' : '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
        {SLIDES.map((sl, i) => (
          <button key={sl.id} onClick={() => setIdx(i)} title={sl.label || sl.id} style={{ width: i === idx ? 28 : 8, height: 8, borderRadius: 4, background: i === idx ? 'linear-gradient(90deg,#6366f1,#10b981)' : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', transition: 'all 0.3s', padding: 0 }} />
        ))}
        <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>{idx + 1} / {SLIDES.length}</span>
      </div>
    </div>
  );
}
