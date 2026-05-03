-- ================================================================
-- VideoForge — Funciones atómicas de créditos
-- Aplicar desde: Supabase Studio → SQL Editor → Run
-- ================================================================

-- Agregar reference_id a credit_transactions (para vincular con videos)
alter table public.credit_transactions
  add column if not exists reference_id text;

-- ----------------------------------------------------------------
-- spend_credits
-- Descuenta créditos de forma atómica. Solo el dueño puede llamarla.
-- Devuelve: { success, balance, error }
-- ----------------------------------------------------------------
create or replace function public.spend_credits(
  p_user_id      uuid,
  p_amount       integer,
  p_reason       text,
  p_reference_id text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  -- Solo el propio usuario puede gastar sus créditos
  if auth.uid() != p_user_id then
    return json_build_object('success', false, 'balance', 0, 'error', 'No autorizado');
  end if;

  -- Bloquear la fila para evitar race conditions
  select credits into v_balance
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    return json_build_object('success', false, 'balance', 0, 'error', 'Perfil no encontrado');
  end if;

  if v_balance < p_amount then
    return json_build_object(
      'success', false,
      'balance', v_balance,
      'error', 'Créditos insuficientes'
    );
  end if;

  update public.profiles
  set credits = credits - p_amount
  where id = p_user_id;

  insert into public.credit_transactions (user_id, amount, type, reason, reference_id)
  values (p_user_id, -p_amount, 'debit', p_reason, p_reference_id);

  return json_build_object('success', true, 'balance', v_balance - p_amount);
end;
$$;

-- ----------------------------------------------------------------
-- refund_credits
-- Devuelve créditos (p.ej. video fallido). Solo el dueño puede llamarla.
-- Devuelve: nuevo balance
-- ----------------------------------------------------------------
create or replace function public.refund_credits(
  p_user_id      uuid,
  p_amount       integer,
  p_reason       text,
  p_reference_id text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_balance integer;
begin
  if auth.uid() != p_user_id then
    raise exception 'No autorizado';
  end if;

  update public.profiles
  set credits = credits + p_amount
  where id = p_user_id
  returning credits into v_new_balance;

  if not found then
    raise exception 'Perfil no encontrado';
  end if;

  insert into public.credit_transactions (user_id, amount, type, reason, reference_id)
  values (p_user_id, p_amount, 'credit', p_reason, p_reference_id);

  return v_new_balance;
end;
$$;

-- ----------------------------------------------------------------
-- grant_credits
-- Otorga créditos (admin / promociones). Sin check de auth.uid(),
-- llamar SOLO desde server-side con service role key.
-- Devuelve: nuevo balance
-- ----------------------------------------------------------------
create or replace function public.grant_credits(
  p_user_id uuid,
  p_amount  integer,
  p_reason  text
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new_balance integer;
begin
  update public.profiles
  set credits = credits + p_amount
  where id = p_user_id
  returning credits into v_new_balance;

  if not found then
    raise exception 'Perfil no encontrado: %', p_user_id;
  end if;

  insert into public.credit_transactions (user_id, amount, type, reason)
  values (p_user_id, p_amount, 'credit', p_reason);

  return v_new_balance;
end;
$$;
