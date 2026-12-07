-- ทำแทน — LINE gift picker KPI events (additive-only; rollback: 011_line_gift_events.rollback.sql)
-- Anonymous funnel counters only: NO userId / displayName / message text is stored.
create table if not exists public.line_gift_events (
  id         bigserial primary key,
  event      text not null check (event in ('follow','first_message','gift_ask','gift_ideas','gift_fallback','rate_up','rate_down')),
  created_at timestamptz not null default now()
);

create index if not exists line_gift_events_event_created_idx on public.line_gift_events (event, created_at);

-- RLS on with no public policies: only the backend service-role key can read/write.
alter table public.line_gift_events enable row level security;
