-- Enforce MFA for accounts that have enrolled a verified factor.
-- Existing accounts without MFA remain on their current email/password flow.
-- No account data, password, email, or session is modified.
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
  loop
    if not exists (
      select 1 from pg_policies p
      where p.schemaname = t.schema_name
        and p.tablename = t.table_name
        and p.policyname = policy_name
    ) then
      execute format(
        'create policy %I on %I.%I as restrictive for all to authenticated using (
          case
            when exists (
              select 1 from auth.mfa_factors f
              where f.user_id = (select auth.uid())
                and f.status = ''verified''
            )
            then (select auth.jwt() ->> ''aal'') = ''aal2''
            else true
          end
        ) with check (
          case
            when exists (
              select 1 from auth.mfa_factors f
              where f.user_id = (select auth.uid())
                and f.status = ''verified''
            )
            then (select auth.jwt() ->> ''aal'') = ''aal2''
            else true
          end
        )',
        policy_name, t.schema_name, t.table_name
      );
    end if;
  end loop;
end $$;
