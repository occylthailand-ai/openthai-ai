// ── Learning Layer store (S9) — feedback ratings + content pattern memory ──────
// Dual-mode persistence (same pattern as credits.js / matching.js):
//   • Supabase (REST) when SUPABASE_URL + SUPABASE_SERVICE_KEY are set → table
//     public.feedback_events (backend/migrations/009_feedback_events_match_requests.sql),
//     durable across Vercel instances/cold starts.
//   • JSON file fallback (local dev / Supabase not configured / Supabase error).
//     On Vercel the file lives in /tmp and is lost on every cold start.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const DEFAULT_LABEL = 'ทั่วไป';
const MAX_RECENT_FILE = 500;   // ratings kept in the JSON fallback
const MAX_ROWS_SB     = 5000;  // rows aggregated from Supabase per request

const emptyData = () => ({ ratings: [], patterns: {}, total: 0 });

/** Aggregate raw rating rows into { ratings, patterns, total } (legacy shape). */
export function aggregate(rows) {
  const data = emptyData();
  for (const r of rows) {
    const key = `${r.content_type}|${r.platform || DEFAULT_LABEL}`;
    if (!data.patterns[key]) data.patterns[key] = { count: 0, sum: 0, avg: 0, top_tones: {} };
    const p = data.patterns[key];
    p.count++; p.sum += Number(r.rating) || 0; p.avg = +(p.sum / p.count).toFixed(2);
    const tone = r.tone || DEFAULT_LABEL;
    p.top_tones[tone] = (p.top_tones[tone] || 0) + 1;
  }
  data.total = rows.length;
  data.ratings = rows.slice(-MAX_RECENT_FILE);
  return data;
}

/**
 * @param {{ dataDir: string, env?: Record<string,string|undefined>, fetchImpl?: typeof fetch, logger?: { warn: Function } }} opts
 */
export function createLearningStore({ dataDir, env = process.env, fetchImpl = globalThis.fetch, logger = console }) {
  const SB_URL = env.SUPABASE_URL;
  const SB_KEY = env.SUPABASE_SERVICE_KEY;
  const useSB  = !!(SB_URL && SB_KEY);
  const FILE   = join(dataDir, 'learning-patterns.json');

  // ── file fallback ──────────────────────────────────────────────────────────
  function loadFile() {
    try {
      if (!existsSync(FILE)) return emptyData();
      const d = JSON.parse(readFileSync(FILE, 'utf8'));
      return { ...emptyData(), ...d };
    } catch { return emptyData(); }
  }
  function saveFile(data) {
    try {
      if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
      writeFileSync(FILE, JSON.stringify(data, null, 2));
    } catch (e) { logger.warn('[learning] file write failed:', e.message); }
  }
  function addToFile(entry) {
    const data = loadFile();
    data.ratings.push(entry);
    data.total = (data.total || 0) + 1;
    const key = `${entry.content_type}|${entry.platform}`;
    if (!data.patterns[key]) data.patterns[key] = { count: 0, sum: 0, avg: 0, top_tones: {} };
    const p = data.patterns[key];
    p.count++; p.sum += entry.rating; p.avg = +(p.sum / p.count).toFixed(2);
    p.top_tones[entry.tone] = (p.top_tones[entry.tone] || 0) + 1;
    if (data.ratings.length > MAX_RECENT_FILE) data.ratings = data.ratings.slice(-MAX_RECENT_FILE);
    saveFile(data);
    return { data, pattern: p };
  }

  // ── Supabase REST ──────────────────────────────────────────────────────────
  async function sbReq(method, path, { body, params, prefer } = {}) {
    const url = new URL(`${SB_URL}/rest/v1${path}`);
    Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, v));
    const headers = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json' };
    if (prefer) headers.Prefer = prefer;
    const res = await fetchImpl(url.toString(), { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 204) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error((data && (data.message || data.hint)) || `Supabase HTTP ${res.status}`);
    return data;
  }
  const fromRow = r => ({
    content_type: r.content_type, platform: r.platform, tone: r.tone,
    rating: Number(r.rating), snippet: r.snippet || '', ts: Date.parse(r.created_at) || Date.now(),
  });
  async function loadSB() {
    const rows = await sbReq('GET', '/feedback_events', {
      params: { select: 'content_type,platform,tone,rating,snippet,created_at', order: 'created_at.desc', limit: String(MAX_ROWS_SB) },
    });
    return aggregate((rows || []).map(fromRow).reverse());
  }

  /** Load { ratings, patterns, total }. */
  async function load() {
    if (useSB) {
      try { return await loadSB(); }
      catch (e) { logger.warn('[learning] Supabase read failed, using file:', e.message); }
    }
    return loadFile();
  }

  /** Record one rating. Returns { total, pattern_avg, mode }. */
  async function rate({ content_type, platform, tone, rating, output_snippet = '' }) {
    const entry = {
      content_type: String(content_type).slice(0, 100),
      platform: String(platform || DEFAULT_LABEL).slice(0, 100),
      tone: String(tone || DEFAULT_LABEL).slice(0, 100),
      rating: Number(rating),
      snippet: String(output_snippet || '').slice(0, 200),
      ts: Date.now(),
    };
    if (useSB) {
      try {
        await sbReq('POST', '/feedback_events', {
          body: [{ content_type: entry.content_type, platform: entry.platform, tone: entry.tone, rating: entry.rating, snippet: entry.snippet }],
          prefer: 'return=minimal',
        });
        const data = await loadSB();
        const p = data.patterns[`${entry.content_type}|${entry.platform}`];
        return { total: data.total, pattern_avg: p ? p.avg : entry.rating, mode: 'supabase' };
      } catch (e) { logger.warn('[learning] Supabase write failed, using file:', e.message); }
    }
    const { data, pattern } = addToFile(entry);
    return { total: data.total, pattern_avg: pattern.avg, mode: 'file' };
  }

  return { load, rate, mode: useSB ? 'supabase' : 'file' };
}
