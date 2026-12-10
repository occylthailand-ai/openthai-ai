import { useState, useEffect } from 'react'

const PRIVACY_VERSION = '1.0.0'
const STORAGE_KEY = 'openthai_consent_v' + PRIVACY_VERSION

const PURPOSES = [
  { id: 'analytics',   label: 'วิเคราะห์การใช้งาน',  desc: 'ช่วยให้เราปรับปรุงประสบการณ์การใช้งาน', required: false },
  { id: 'marketing',   label: 'ข่าวสารและโปรโมชัน',   desc: 'รับข่าวสาร ฟีเจอร์ใหม่ และโปรโมชัน',    required: false },
  { id: 'ai_training', label: 'ปรับปรุงโมเดล AI',      desc: 'ใช้ข้อมูลการใช้งานเพื่อพัฒนาโมเดล AI',  required: false },
]

function getStoredConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function storeConsent(consents) {
  const record = {
    version: PRIVACY_VERSION,
    timestamp: new Date().toISOString(),
    consents,
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch { /* storage full — silent fail */ }
  return record
}

async function recordConsentToServer(consents) {
  try {
    await fetch('/api/consent/consumer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purposes: consents }),
    })
  } catch { /* offline — stored locally only */ }
}

export default function ConsentBanner() {
  const [show, setShow] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [choices, setChoices] = useState({ analytics: false, marketing: false, ai_training: false })

  useEffect(() => {
    const stored = getStoredConsent()
    if (!stored) setShow(true)
  }, [])

  const toggleChoice = id => setChoices(c => ({ ...c, [id]: !c[id] }))

  const acceptAll = async () => {
    const all = Object.fromEntries(PURPOSES.map(p => [p.id, true]))
    all.service = true
    storeConsent(all)
    await recordConsentToServer(all)
    setShow(false)
  }

  const acceptSelected = async () => {
    const final = { ...choices, service: true }
    storeConsent(final)
    await recordConsentToServer(final)
    setShow(false)
  }

  const rejectOptional = async () => {
    const minimal = { service: true, analytics: false, marketing: false, ai_training: false }
    storeConsent(minimal)
    await recordConsentToServer(minimal)
    setShow(false)
  }

  if (!show) return null

  return (
    // The built CSS has no Tailwind utilities, so position/size are set inline.
    // Compact on mobile: one short line + small buttons, so the banner stays at the
    // bottom edge and never covers the hero subtitle or the LINE add-friend CTA.
    <div data-testid="consent-banner" role="region" aria-label="คุกกี้ / PDPA" style={bannerWrap}>
      <div style={bannerInner}>

        {/* Compact view */}
        {!expanded && (
          <div style={compactRow}>
            <p style={compactText}>
              🍪 คุกกี้และข้อมูลตาม{' '}
              <a href="/privacy" style={{ color: '#a5b4fc', textDecoration: 'underline' }}>นโยบาย PDPA</a>
            </p>
            <div style={btnRow}>
              <button onClick={() => setExpanded(true)} style={ghostBtn}>
                ปรับแต่ง
              </button>
              <button onClick={rejectOptional} style={ghostBtn}>
                จำเป็นเท่านั้น
              </button>
              <button onClick={acceptAll} style={primaryBtn}>
                ยอมรับทั้งหมด
              </button>
            </div>
          </div>
        )}

        {/* Expanded view */}
        {expanded && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ fontWeight: 700, color: '#f8fafc', fontSize: 14, margin: 0 }}>ตั้งค่าความเป็นส่วนตัว</h3>
              <button onClick={() => setExpanded(false)} aria-label="close"
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 18, lineHeight: 1, cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
              {/* บริการหลัก — required */}
              <div style={purposeRow}>
                <input type="checkbox" checked disabled style={{ marginTop: 2, cursor: 'not-allowed' }} />
                <div>
                  <p style={purposeTitle}>บริการหลัก <span style={{ color: '#64748b', fontSize: 12 }}>(จำเป็น)</span></p>
                  <p style={purposeDesc}>ประมวลผลบนฐาน "สัญญา" — ปิดไม่ได้</p>
                </div>
              </div>

              {PURPOSES.map(p => (
                <label key={p.id} style={{ ...purposeRow, cursor: 'pointer' }}>
                  <input type="checkbox" checked={choices[p.id]}
                    onChange={() => toggleChoice(p.id)}
                    style={{ marginTop: 2 }} />
                  <div>
                    <p style={purposeTitle}>{p.label}</p>
                    <p style={purposeDesc}>{p.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>
              คุณสามารถเปลี่ยนการตั้งค่าได้ที่{' '}
              <a href="/privacy" style={{ color: '#a5b4fc', textDecoration: 'underline' }}>ศูนย์ความเป็นส่วนตัว</a>{' '}
              หรือติดต่อ privacy@openthai-ai.com
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button onClick={rejectOptional} style={ghostBtn}>
                เฉพาะที่จำเป็น
              </button>
              <button onClick={acceptSelected} style={primaryBtn}>
                บันทึกการตั้งค่า
              </button>
              <button onClick={acceptAll} style={ghostBtn}>
                ยอมรับทั้งหมด
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Hook สำหรับ component อื่นใช้ตรวจว่ายินยอมแล้วหรือยัง
export function useConsent(purposeId) {
  const [granted, setGranted] = useState(false)
  useEffect(() => {
    const stored = getStoredConsent()
    setGranted(stored?.consents?.[purposeId] === true)
  }, [purposeId])
  return granted
}

// Utility: ล้าง consent เพื่อ test หรือ logout
export function clearConsent() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
}

// ── Inline styles (no Tailwind in the built CSS) ──────────────────────────────
const bannerWrap = {
  position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 9999,
  background: 'rgba(8,8,18,0.97)', backdropFilter: 'blur(20px)',
  borderTop: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1',
}
const bannerInner = { maxWidth: 1000, margin: '0 auto', padding: '8px 4%' }
const compactRow = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }
const compactText = { flex: '1 1 160px', margin: 0, fontSize: 12, lineHeight: 1.4, color: '#cbd5e1' }
const btnRow = { display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }
const ghostBtn = { background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 50, padding: '6px 12px', color: '#cbd5e1', fontSize: 12, cursor: 'pointer' }
const primaryBtn = { background: 'linear-gradient(135deg,#fe2c55,#6366f1)', border: 'none', borderRadius: 50, padding: '7px 14px', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }
const purposeRow = { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }
const purposeTitle = { margin: 0, fontSize: 13, fontWeight: 600, color: '#e2e8f0' }
const purposeDesc = { margin: 0, fontSize: 12, color: '#94a3b8' }
