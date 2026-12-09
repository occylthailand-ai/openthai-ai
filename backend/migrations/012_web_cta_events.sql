-- ทำแทน — website CTA click counters (additive-only; rollback: 012_web_cta_events.rollback.sql)
-- Anonymous click counters only: NO IP / user id / device id / cookie is stored.
create table if not exists public.web_cta_events (
  id         bigserial primary key,
  name       text not null check (name in ('line_cta_click')),
  page       text not null check (page in ('home','pricing')),
  created_at timestamptz not null default now()
);

create index if not exists web_cta_events_name_page_created_idx on public.web_cta_events (name, page, created_at);

-- RLS on with no public policies: only the backend service-role key can read/write.
alter table public.web_cta_events enable row level security;
