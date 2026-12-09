// ทำแทน — anonymous website CTA click counter (table public.web_cta_events,
// backend/migrations/012_web_cta_events.sql). Stores ONLY { name, page } + timestamp:
// never an IP, user id, device id, cookie or referrer. Writes are best-effort.
export const CTA_EVENTS = ['line_cta_click'];
export const CTA_PAGES = ['home', 'pricing'];

export function createCtaEventStore({ env = process.env, fetchImpl = globalThis.fetch, logger = { warn() {} } } = {}) {
  const base = () => (env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY ? `${env.SUPABASE_URL}/rest/v1/web_cta_events` : null);
  const headers = (extra = {}) => ({
    apikey: env.SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
    ...extra,
  });

  /** Validate an untrusted body. Returns { name, page } or null. Extra fields are ignored. */
  function parse(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
    const name = typeof body.name === 'string' ? body.name : '';
    const page = typeof body.page === 'string' ? body.page : '';
    if (!CTA_EVENTS.includes(name) || !CTA_PAGES.includes(page)) return null;
    return { name, page };
  }

  /** Fire-and-forget: returns a promise that never rejects. Body is only { name, page }. */
  function record(name, page) {
    const url = base();
    if (!url || !CTA_EVENTS.includes(name) || !CTA_PAGES.includes(page)) return Promise.resolve(false);
    return Promise.resolve()
      .then(() => fetchImpl(url, {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify({ name, page }),
        signal: AbortSignal.timeout(5000),
      }))
      .then((r) => {
        if (!r.ok) { logger.warn(`cta event insert ${name}/${page} failed: HTTP ${r.status}`); return false; }
        return true;
      })
      .catch((e) => { logger.warn(`cta event insert ${name}/${page} error: ${e.message}`); return false; });
  }

  async function countSince(name, page, sinceIso) {
    const url = `${base()}?select=id&name=eq.${name}&page=eq.${page}&created_at=gte.${encodeURIComponent(sinceIso)}`;
    const r = await fetchImpl(url, { method: 'HEAD', headers: headers({ Prefer: 'count=exact' }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const total = String(r.headers.get('content-range') || '').split('/')[1];
    const n = parseInt(total, 10);
    return Number.isFinite(n) ? n : 0;
  }

  /** Aggregate click counts per page for the last 7 and 30 days. No row-level data. */
  async function kpi(now = Date.now()) {
    if (!base()) return null;
    const out = {};
    for (const [w, days] of Object.entries({ last_7_days: 7, last_30_days: 30 })) {
      const since = new Date(now - days * 86400000).toISOString();
      const counts = await Promise.all(CTA_PAGES.map((p) => countSince('line_cta_click', p, since)));
      const byPage = Object.fromEntries(CTA_PAGES.map((p, i) => [p, counts[i]]));
      out[w] = { line_cta_click: { ...byPage, total: counts.reduce((a, b) => a + b, 0) } };
    }
    return out;
  }

  return { parse, record, kpi };
}
