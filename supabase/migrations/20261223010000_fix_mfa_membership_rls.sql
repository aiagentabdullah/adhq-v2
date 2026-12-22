-- Fix MFA RLS checks without granting browser roles access to auth.mfa_factors.
-- The SECURITY DEFINER helper is isolated in the non-exposed hq_private schema
-- and only evaluates the currently authenticated user's own verified factor.
create or replace function hq_private.has_verified_mfa()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.mfa_factors f
    where f.user_id = (select auth.uid())
      and f.status = 'verified'
  );
$$;

revoke all on function hq_private.has_verified_mfa() from public;
revoke all on function hq_private.has_verified_mfa() from anon;
grant execute on function hq_private.has_verified_mfa() to authenticated;

do $$
declare
  t record;
  policy_name text := 'require_aal2_for_enrolled_users';
begin
  for t in
    select n.nspname as schema_name, c.relname as table_name
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relrowsecurity = true
      and exists (
        select 1 from pg_policies p
        where p.schemaname = n.nspname
          and p.tablename = c.relname
          and p.policyname = policy_name
      )
  loop
    execute format('drop policy %I on %I.%I', policy_name, t.schema_name, t.table_name);
    execute format(
      'create policy %I on %I.%I as restrictive for all to authenticated using (
        case
          when (select hq_private.has_verified_mfa())
          then (select auth.jwt() ->> ''aal'') = ''aal2''
          else true
        end
      ) with check (
        case
          when (select hq_private.has_verified_mfa())
          then (select auth.jwt() ->> ''aal'') = ''aal2''
          else true
        end
      )',
      policy_name, t.schema_name, t.table_name
    );
  end loop;
end $$;
