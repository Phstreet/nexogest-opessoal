-- Permite que o próprio usuário exclua sua conta e os dados associados.
-- A função não aceita user_id como parâmetro: sempre utiliza auth.uid().
create or replace function public.delete_my_nexo_account()
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Autenticação obrigatória para excluir a conta.' using errcode = '42501';
  end if;

  -- Remover primeiro as tabelas dependentes para respeitar as chaves estrangeiras.
  delete from public.nexo_reserve_movements_relational where user_id = v_user_id;
  delete from public.nexo_transactions_relational where user_id = v_user_id;
  delete from public.nexo_reserves_relational where user_id = v_user_id;
  delete from public.nexo_accounts where user_id = v_user_id;
  delete from public.nexo_categories where user_id = v_user_id;
  delete from public.nexo_goals_relational where user_id = v_user_id;
  delete from public.nexo_routine_items where user_id = v_user_id;
  delete from public.nexo_preferences where user_id = v_user_id;
  delete from public.nexo_relational_sync_state where user_id = v_user_id;
  delete from public.nexo_profiles where user_id = v_user_id;
  delete from public.nexo_user_data where user_id = v_user_id;

  -- A remoção do usuário encerra a conta de autenticação e suas identidades/sessões.
  delete from auth.users where id = v_user_id;
  if not found then
    raise exception 'Conta não encontrada para exclusão.';
  end if;
end;
$function$;

revoke all on function public.delete_my_nexo_account() from public, anon;
grant execute on function public.delete_my_nexo_account() to authenticated;
