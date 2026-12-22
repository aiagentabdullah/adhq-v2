create or replace function public.hq_user_requires_mfa()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(hq_private.has_verified_mfa(), false);
$function$;

revoke all on function public.hq_user_requires_mfa() from public, anon, authenticated;
grant execute on function public.hq_user_requires_mfa() to authenticated;
