-- Openthai.ai — Supabase advisor fixes (security + performance)
-- Non-destructive: no tables/data dropped, app behaviour unchanged.
-- Idempotent — safe to re-run. Run in Supabase SQL editor (or psql).

-- 1) [ERROR security_definer_view] monthly_cost_per_user ran with the view
--    creator's rights, bypassing RLS on ai_usage_log for anyone who can query it.
--    security_invoker makes it respect the caller's RLS. Backend uses the
--    service-role key (bypasses RLS) so its results are unchanged.
alter view if exists public.monthly_cost_per_user set (security_invoker = on);

-- 2) [WARN anon/authenticated_security_definer_function_executable]
--    rls_auto_enable() is an event-trigger function (auto-enables RLS on new
--    public tables). Event triggers fire regardless of EXECUTE grants, so
--    revoking API access does not change its behaviour.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
grant  execute on function public.rls_auto_enable() to postgres, service_role;

-- 3) [WARN function_search_path_mutable] pin search_path on trigger functions.
--    Bodies only use NEW.<col>, literals and now() (pg_catalog, always
--    resolved), so an empty search_path is safe.
alter function public.update_updated_at()     set search_path = '';
alter function public.update_affiliate_tier() set search_path = '';

-- 4) [INFO unindexed_foreign_keys]
create index if not exists affiliate_conversions_referred_user_id_idx
  on public.affiliate_conversions (referred_user_id);
create index if not exists subscriptions_plan_id_idx
  on public.subscriptions (plan_id);
