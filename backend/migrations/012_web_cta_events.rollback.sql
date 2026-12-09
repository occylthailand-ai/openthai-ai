-- Rollback for 012_web_cta_events.sql (removes only the table this migration created)
drop table if exists public.web_cta_events;
