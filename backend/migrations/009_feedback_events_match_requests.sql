-- Openthai.ai — Learning Layer feedback + match requests (Supabase / Postgres)
-- รันใน Supabase SQL editor (หรือ psql) ครั้งเดียว — idempotent (if not exists)
--
-- ก่อนหน้านี้ทั้งสองอย่างเก็บเป็นไฟล์ JSON ใน /tmp บน Vercel → หายทุกครั้งที่ cold start:
--   • /api/skills/learning/*  → /tmp/openthai-data/learning-patterns.json
--   • /api/matching/request   → /tmp/openthai-data/match_requests.json
--     (matching.js เขียนลง Supabase อยู่แล้วถ้าตั้ง env แต่ยังไม่มี migration สร้างตาราง)
-- backend ใช้ตารางเหล่านี้อัตโนมัติเมื่อ SUPABASE_URL + SUPABASE_SERVICE_KEY ถูกตั้ง
-- (ถ้าไม่ได้ตั้ง หรือ Supabase error → fallback เป็นไฟล์ JSON เหมือนเดิม)

-- ── Learning Layer (S9) — one row per user rating ─────────────────────────────
create table if not exists public.feedback_events (
  id           bigint generated always as identity primary key,
  content_type text     not null,
  platform     text     not null default 'ทั่วไป',
  tone         text     not null default 'ทั่วไป',
  rating       smallint not null check (rating between 1 and 5),
  snippet      text     not null default '',
  created_at   timestamptz not null default now()
);

create index if not exists feedback_events_created_idx on public.feedback_events (created_at desc);
create index if not exists feedback_events_key_idx     on public.feedback_events (content_type, platform);

alter table public.feedback_events enable row level security;

-- ── Matching — producer → lead match requests (backend/matching.js) ───────────
create table if not exists public.match_requests (
  id             text primary key,               -- mr_<ts>_<rand>
  producer_email text not null,
  lead_id        text not null,
  note           text,
  status         text not null default 'pending', -- pending | accepted | rejected
  created_at     timestamptz not null default now()
);

create index if not exists match_requests_created_idx  on public.match_requests (created_at desc);
create index if not exists match_requests_producer_idx on public.match_requests (producer_email);

alter table public.match_requests enable row level security;

-- RLS เปิดไว้โดยไม่มี policy = anon/authenticated เข้าไม่ได้;
-- backend ใช้ service-role key (SUPABASE_SERVICE_KEY) ซึ่ง bypass RLS
