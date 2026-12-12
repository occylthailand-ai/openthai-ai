import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogoEmblem } from '../components/Logo';
import { apiUrl } from '../apiBase';
import { useLang } from '../i18n';
import LanguageSwitcher from '../components/LanguageSwitcher';
import GrowthHooks from '../growth/GrowthHooks';
import LineAddFriendCta, { LINE_ADD_FRIEND_URL } from '../components/LineAddFriendCta';

// ── Data ─────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();
  const { t } = useLang();

  // เนื้อหาที่แปลตามภาษา
  const stats = t('stats');
  const steps = t('steps');
  const features = t('features');
  const reviews = t('reviews');
  // ข้อความหลายบรรทัด: คั่นด้วย "||"
  const lines = (key) => String(t(key)).split('||');
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => { document.title = 'Thamthaen | ทำแทน — ผู้ช่วยใน LINE ที่คิด เลือก และจัดให้คุณ'; }, []);


  const handleJoin = async (e) => {
    e.preventDefault();
    if (!email || joining) return;
    setJoining(true);
    try {
      const res = await fetch(apiUrl('/api/waitlist'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'landing-hero' }),
      });
      const data = await res.json();
      if (data.success) setJoined(true);
    } catch (_) {
      setJoined(true); // fallback — show success anyway
    } finally {
      setJoining(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080812', color: '#f8fafc', fontFamily: "'Inter','Sarabun',sans-serif", overflowX: 'hidden' }}>
      <style>{`
        /* มือถือ: nav ขึ้นบรรทัดใหม่ได้ ไม่ให้ตัวเลือกภาษาทับโลโก้ (12 ธ.ค.) */
        .landing-nav { flex-wrap: wrap; row-gap: 10px; }
        .landing-nav-actions { flex-wrap: wrap; }
        @media (max-width: 640px) {
          .landing-nav-actions { flex: 1 1 100%; justify-content: center !important; }
          .landing-nav-ghost, .landing-nav-cta, .landing-nav-ver { display: none !important; }
        }
        @media (max-width: 480px) {
          .landing-demo-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Growth hooks (ดู growth/GrowthHooks.jsx — ตอนนี้ไม่มีป๊อปอัปที่ทับ header/LINE CTA) */}
      <GrowthHooks />

      {/* ── NAV ─────────────────────────────────────────────────────────── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(8,8,18,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '14px 5%', display: 'flex', alignItems: 'center', gap: 16 }} className="landing-nav">
        <div className="landing-nav-brand" style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 'max-content' }}>
          <LogoEmblem size={32} />
          <span style={{ fontWeight: 900, fontSize: 18, background: 'linear-gradient(90deg,#fe2c55,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', whiteSpace: 'nowrap' }}>Thamthaen</span>
          <span style={{ fontSize: 11, background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', borderRadius: 20, padding: '2px 8px', color: '#a5b4fc', whiteSpace: 'nowrap' }} className="landing-nav-ver">v10.0</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', flexShrink: 0 }} className="landing-nav-actions">
          <LanguageSwitcher />
          <button onClick={() => navigate('/earn')} style={{ ...ghostBtn, color: '#6ee7b7', borderColor: 'rgba(16,185,129,0.4)' }}>พาร์ทเนอร์</button>
          <button className="landing-nav-ghost" onClick={() => navigate('/affiliate')} style={ghostBtn}>{t('nav.affiliate')}</button>
          <button className="landing-nav-ghost" onClick={() => navigate('/pricing')} style={ghostBtn}>{t('nav.pricing')}</button>
          <button className="landing-nav-ghost" onClick={() => navigate('/login')} style={ghostBtn}>{t('nav.login')}</button>
          <a href={LINE_ADD_FRIEND_URL} target="_blank" rel="noopener noreferrer" className="landing-nav-cta" style={{ ...ctaPrimary, textDecoration: 'none' }}>{t('nav.freeCta')}</a>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section style={{ textAlign: 'center', padding: 'clamp(28px,4vw,56px) 5% 80px', position: 'relative' }}>
        {/* glow blobs */}
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: 400, height: 400, background: 'rgba(254,44,85,0.12)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '20%', right: '10%', width: 350, height: 350, background: 'rgba(99,102,241,0.12)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(254,44,85,0.1)', border: '1px solid rgba(254,44,85,0.3)', borderRadius: 20, padding: '6px 16px', fontSize: 13, marginBottom: 24, color: '#fca5a5' }}>
          {t('hero.badge')}
        </div>

        {/* LINE add-friend CTA (12.12) — before the hero h1 so it is on the first screen */}
        <div style={{ marginBottom: 24 }}>
          <LineAddFriendCta page="home" />
        </div>

        <h1 style={{ fontSize: 'clamp(36px,7vw,76px)', fontWeight: 900, lineHeight: 1.15, margin: '0 0 20px' }}>
          {t('hero.line1')}<br />
          <span style={{ background: 'linear-gradient(90deg,#6366f1,#06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t('hero.line3')}
          </span>
        </h1>

        <p style={{ fontSize: 'clamp(15px,2vw,20px)', color: '#94a3b8', maxWidth: 620, margin: '0 auto 36px', lineHeight: 1.7 }}>
          {t('hero.sub1')}<br />
          {t('hero.sub2')}
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
          <a href={LINE_ADD_FRIEND_URL} target="_blank" rel="noopener noreferrer" data-testid="hero-line-cta" style={{ ...ctaPrimary, fontSize: 17, padding: '16px 36px', textDecoration: 'none' }}>
            {t('hero.ctaFree')}
          </a>
          <button onClick={() => navigate('/pricing')} style={{ ...ghostBtn, fontSize: 15, padding: '14px 28px', borderColor: 'rgba(255,255,255,0.15)' }}>
            {t('hero.ctaPricing')}
          </button>
          <button onClick={() => navigate('/earn')} style={{ fontSize: 15, padding: '14px 28px', borderRadius: 50, fontWeight: 800, cursor: 'pointer', border: 'none', background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff' }}>
            ร่วมเป็นพาร์ทเนอร์ทำแทน
          </button>
        </div>

        {/* Stats row */}
        {Array.isArray(stats) && stats.length > 0 && (
        <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
          {stats.map((s) => (
            <div key={s.l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#fe2c55' }}>{s.v}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{s.l}</div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* ── DEMO PREVIEW ─────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 800, margin: '0 auto', padding: '0 5% 80px' }}>
        <div style={{ ...glassCard, background: 'rgba(99,102,241,0.06)', border: '1.5px solid rgba(99,102,241,0.2)', overflow: 'hidden' }}>
          {/* window chrome */}
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 6, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#fe2c55' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f59e0b' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#10b981' }} />
            <span style={{ fontSize: 12, color: '#475569', marginLeft: 8 }}>{t('demo.title')}</span>
          </div>
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ ...demoBox, alignSelf: 'flex-end', maxWidth: '85%', background: 'rgba(6,199,85,0.15)', border: '1px solid rgba(6,199,85,0.3)' }}>
              <div style={demoLabel}>{t('demo.user.label')}</div>
              <div style={demoText}>{t('demo.user.text')}</div>
            </div>
            <div style={{ ...demoBox, alignSelf: 'flex-start', maxWidth: '85%' }}>
              <div style={demoLabel}>{t('demo.bot.label')}</div>
              <div style={demoText}>{lines('demo.bot.text').map((ln, i) => <React.Fragment key={i}>{i > 0 && <br />}{ln}</React.Fragment>)}</div>
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{t('demo.note')}</div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 960, margin: '0 auto', padding: '0 5% 80px', textAlign: 'center' }}>
        <SectionBadge>{t('how.badge')}</SectionBadge>
        <SectionTitle>{t('how.title')}</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 20, marginTop: 32 }}>
          {steps.map((s) => (
            <div key={s.n} style={{ ...glassCard, textAlign: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#fe2c55,#6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontWeight: 900, fontSize: 18 }}>{s.n}</div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{s.title}</div>
              <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 1000, margin: '0 auto', padding: '0 5% 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <SectionBadge>{t('features.badge')}</SectionBadge>
          <SectionTitle>{t('features.title')}</SectionTitle>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20 }}>
          {features.map((f) => (
            <div key={f.title} style={{ ...glassCard, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>{f.icon}</span>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── REVIEWS (ซ่อนไว้จนกว่าจะมีรีวิวจริงที่ยืนยันได้) ─────────────── */}
      {Array.isArray(reviews) && reviews.length > 0 && (
      <section style={{ maxWidth: 960, margin: '0 auto', padding: '0 5% 80px', textAlign: 'center' }}>
        <SectionBadge>{t('reviews.badge')}</SectionBadge>
        <SectionTitle>{t('reviews.title')}</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 20, marginTop: 32 }}>
          {reviews.map((r) => (
            <div key={r.name} style={{ ...glassCard, textAlign: 'left' }}>
              <div style={{ color: '#f59e0b', marginBottom: 10, fontSize: 18 }}>{'★'.repeat(r.stars)}</div>
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 16px' }}>"{r.text}"</p>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{r.role}</div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* ── EMAIL CAPTURE ─────────────────────────────────────────────────── */}
      <section style={{ maxWidth: 560, margin: '0 auto', padding: '0 5% 80px', textAlign: 'center' }}>
        <div style={{ ...glassCard, background: 'linear-gradient(135deg,rgba(254,44,85,0.08),rgba(99,102,241,0.08))', border: '1.5px solid rgba(99,102,241,0.2)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>📬</div>
          <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{t('email.title')}</h3>
          <p style={{ color: '#64748b', fontSize: 14, marginBottom: 20 }}>{t('email.desc')}</p>
          {joined ? (
            <div style={{ color: '#10b981', fontWeight: 700, fontSize: 15 }}>{t('email.joined')}</div>
          ) : (
            <form onSubmit={handleJoin} style={{ display: 'flex', gap: 8 }}>
              <input type="email" placeholder={t('email.placeholder')} value={email} onChange={(e) => setEmail(e.target.value)} required style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '12px 16px', color: '#f8fafc', fontSize: 14, outline: 'none' }} />
              <button type="submit" disabled={joining} style={{ ...ctaPrimary, whiteSpace: 'nowrap', opacity: joining ? 0.7 : 1 }}>
                {joining ? t('email.submitting') : t('email.submit')}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '40px 5% 32px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <LogoEmblem size={28} />
              <span style={{ fontWeight: 900, fontSize: 16, color: '#f8fafc' }}>Thamthaen</span>
            </div>
            <p style={{ color: '#475569', fontSize: 12, margin: 0, maxWidth: 220, lineHeight: 1.6 }}>
              {lines('footer.tagline').map((ln, i) => <React.Fragment key={i}>{i > 0 && <br />}{ln}</React.Fragment>)}
            </p>
          </div>
          {/* Links */}
          <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{t('footer.services')}</div>
              {[[t('footer.link.pricing'), '/pricing'], [t('footer.link.affiliate'), '/affiliate']].map(([l, r]) => (
                <div key={r} onClick={() => navigate(r)} style={{ color: '#94a3b8', fontSize: 13, cursor: 'pointer', marginBottom: 6 }}>{l}</div>
              ))}
              <a href={LINE_ADD_FRIEND_URL} target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: '#94a3b8', fontSize: 13, textDecoration: 'none', marginBottom: 6 }}>LINE @117rouni</a>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>{t('footer.info')}</div>
              {[[t('footer.link.privacy'), '/privacy'], [t('footer.link.terms'), '/terms'], [t('footer.link.contact'), 'mailto:support@openthai.ai']].map(([l, r]) => (
                r.startsWith('mailto')
                  ? <a key={r} href={r} style={{ display: 'block', color: '#94a3b8', fontSize: 13, textDecoration: 'none', marginBottom: 6 }}>{l}</a>
                  : <div key={r} onClick={() => navigate(r)} style={{ color: '#94a3b8', fontSize: 13, cursor: 'pointer', marginBottom: 6 }}>{l}</div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#334155' }}>{t('footer.copyright')}</span>
          <span style={{ fontSize: 12, color: '#334155' }}>{t('footer.made')}</span>
        </div>
      </footer>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────
function SectionBadge({ children }) {
  return <div style={{ display: 'inline-block', background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 20, padding: '4px 14px', fontSize: 12, color: '#a5b4fc', fontWeight: 600, marginBottom: 10 }}>{children}</div>;
}
function SectionTitle({ children }) {
  return <h2 style={{ fontSize: 'clamp(22px,4vw,34px)', fontWeight: 900, margin: 0 }}>{children}</h2>;
}

// ── Styles ─────────────────────────────────────────────────────────────────────
const glassCard = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: 24, backdropFilter: 'blur(12px)' };
const ctaPrimary = { background: 'linear-gradient(135deg,#fe2c55,#6366f1)', color: '#fff', border: 'none', borderRadius: 50, padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer', boxShadow: '0 8px 24px rgba(254,44,85,0.3)' };
const ghostBtn = { background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 50, padding: '9px 18px', color: '#94a3b8', fontSize: 13, cursor: 'pointer' };
const demoBox = { background: 'rgba(0,0,0,0.25)', borderRadius: 10, padding: 14 };
const demoLabel = { fontSize: 11, color: '#475569', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 };
const demoText = { fontSize: 13, color: '#cbd5e1', lineHeight: 1.7 };
