-- ================================================================
-- VideoForge — Billing: soporte para plan 'max' y Lemon Squeezy
-- Aplicar desde: Supabase Studio → SQL Editor → Run
-- ================================================================

-- Ampliar el check constraint de plan para incluir 'max'
alter table public.profiles
  drop constraint if exists profiles_plan_check;

alter table public.profiles
  add constraint profiles_plan_check
    check (plan in ('free', 'pro', 'max', 'enterprise'));

-- Columna para rastrear la suscripción de Lemon Squeezy (opcional pero útil)
alter table public.profiles
  add column if not exists lemonsqueezy_subscription_id text,
  add column if not exists lemonsqueezy_customer_id     text;
