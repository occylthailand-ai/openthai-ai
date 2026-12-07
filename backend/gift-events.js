// ทำแทน — anonymous LINE gift-picker funnel counters (table public.line_gift_events,
// backend/migrations/011_line_gift_events.sql). Stores ONLY the event name + timestamp:
// never a LINE userId, display name or message text. Writes are best-effort.
export const GIFT_EVENTS = ['follow', 'first_message', 'gift_ask', 'gift_ideas', 'gift_fallback', 'rate_up', 'rate_down'];

export function createGiftEventStore({ env = process.env, fetchImpl = globalThis.fetch, logger = { warn() {} } } = {}) {
  const base = () => (env.SUPABASE_URL && env.SUPABASE_SERVICE_KEY ? `${env.SUPABASE_URL}/rest/v1/line_gift_events` : null);
  const headers = (extra = {}) => ({
    apikey: env.SUPABASE_SERVICE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
    ...extra,
  });

  /** Fire-and-forget: returns a promise that never rejects. Body is only { event }. */
  function record(event) {
    const url = base();
    if (!url || !GIFT_EVENTS.includes(event)) return Promise.resolve(false);
    return Promise.resolve()
      .then(() => fetchImpl(url, {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify({ event }),
        signal: AbortSignal.timeout(5000),
      }))
      .then((r) => {
        if (!r.ok) { logger.warn(`gift event insert ${event} failed: HTTP ${r.status}`); return false; }
        return true;
      })
      .catch((e) => { logger.warn(`gift event insert ${event} error: ${e.message}`); return false; });
  }

  async function countSince(event, sinceIso) {
    const url = `${base()}?select=id&event=eq.${event}&created_at=gte.${encodeURIComponent(sinceIso)}`;
    const r = await fetchImpl(url, { method: 'HEAD', headers: headers({ Prefer: 'count=exact' }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const total = String(r.headers.get('content-range') || '').split('/')[1];
    const n = parseInt(total, 10);
    return Number.isFinite(n) ? n : 0;
  }

  /** Aggregate counts per event for the last 7 and 30 days. No row-level data. */
  async function kpi(now = Date.now()) {
    if (!base()) return null;
    const windows = { last_7_days: 7, last_30_days: 30 };
    const out = {};
    for (const [name, days] of Object.entries(windows)) {
      const since = new Date(now - days * 86400000).toISOString();
      const counts = await Promise.all(GIFT_EVENTS.map((e) => countSince(e, since)));
      out[name] = Object.fromEntries(GIFT_EVENTS.map((e, i) => [e, counts[i]]));
    }
    return out;
  }

  return { record, kpi };
}
