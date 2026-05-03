-- ================================================================
-- VideoForge — Schema inicial
-- Aplicar desde: Supabase Studio → SQL Editor → Run
-- ================================================================

-- Tabla: profiles
-- Una fila por usuario. Se crea automáticamente al registrarse.
create table public.profiles (
  id          uuid        primary key references auth.users(id) on delete cascade,
  email       text        not null,
  full_name   text,
  avatar_url  text,
  plan        text        not null default 'free'
                          check (plan in ('free', 'pro', 'enterprise')),
  credits     integer     not null default 30,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Tabla: videos
-- Un video generado por usuario.
create table public.videos (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        not null references public.profiles(id) on delete cascade,
  title         text        not null default 'Sin título',
  prompt        text        not null,
  status        text        not null default 'pending'
                            check (status in ('pending', 'processing', 'completed', 'failed')),
  video_url     text,
  thumbnail_url text,
  duration      integer,    -- en segundos
  metadata      jsonb       not null default '{}',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Tabla: credit_transactions
-- Historial de cada movimiento de créditos.
create table public.credit_transactions (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references public.profiles(id) on delete cascade,
  amount     integer     not null,  -- positivo = suma, negativo = resta
  type       text        not null check (type in ('credit', 'debit')),
  reason     text        not null,
  created_at timestamptz not null default now()
);

-- ================================================================
-- ROW LEVEL SECURITY
-- ================================================================

alter table public.profiles          enable row level security;
alter table public.videos            enable row level security;
alter table public.credit_transactions enable row level security;

-- profiles: cada usuario solo ve y edita su propia fila
create policy "profiles: select own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = id);

-- videos: CRUD solo sobre los videos propios
create policy "videos: select own"
  on public.videos for select
  using (auth.uid() = user_id);

create policy "videos: insert own"
  on public.videos for insert
  with check (auth.uid() = user_id);

create policy "videos: update own"
  on public.videos for update
  using (auth.uid() = user_id);

create policy "videos: delete own"
  on public.videos for delete
  using (auth.uid() = user_id);

-- credit_transactions: solo lectura propia
create policy "transactions: select own"
  on public.credit_transactions for select
  using (auth.uid() = user_id);

-- ================================================================
-- TRIGGER: crear profile automáticamente al registrarse
-- ================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );

  -- Registrar los 30 créditos de bienvenida
  insert into public.credit_transactions (user_id, amount, type, reason)
  values (new.id, 30, 'credit', 'Bienvenida — plan free');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ================================================================
-- TRIGGER: updated_at automático
-- ================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger set_updated_at
  before update on public.videos
  for each row execute procedure public.set_updated_at();
