-- Acesso administrativo exclusivo à conta proprietária do NEXO Beta.
-- A checagem ocorre no banco usando a identidade autenticada, nunca por parâmetro do cliente.
create or replace function public.admin_list_nexo_users()
returns table (
  user_id uuid,
  email text,
  registered_at timestamptz,
  full_name text,
  display_name text,
  profession text,
  monthly_income_cents bigint
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'paulo.adm332@gmail.com' then
    raise exception 'Acesso administrativo não autorizado.' using errcode = '42501';
  end if;

  return query
  select
    u.id,
    u.email::text,
    u.created_at,
    p.full_name,
    p.display_name,
    p.profession,
    p.monthly_income_cents
  from auth.users as u
  left join public.nexo_profiles as p on p.user_id = u.id
  order by u.created_at desc;
end;
$$;

revoke all on function public.admin_list_nexo_users() from public, anon;
grant execute on function public.admin_list_nexo_users() to authenticated;
