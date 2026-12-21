-- Secure cron-only organization enumeration for the workforce scheduler.
-- The caller must present the existing Vault-backed cron secret; the function
-- runs with its owner privileges so table RLS does not block the scheduled job.
create or replace function public.hq_workforce_cron_organizations(p_key text)
returns table (organization_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.hq_verify_workforce_cron_key(p_key) then
    raise exception 'CRON_AUTH_FAILED' using errcode = '42501';
  end if;

  return query
  select o.id
  from public.organizations as o
  order by o.created_at asc;
end;
$$;

revoke all on function public.hq_workforce_cron_organizations(text) from public;
revoke all on function public.hq_workforce_cron_organizations(text) from anon;
revoke all on function public.hq_workforce_cron_organizations(text) from authenticated;
grant execute on function public.hq_workforce_cron_organizations(text) to service_role;
