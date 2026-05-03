-- ================================================================
-- VideoForge — Mejoras a tabla videos + Storage bucket
-- Aplicar desde: Supabase Studio → SQL Editor → Run
-- ================================================================

-- Agregar columnas faltantes a videos
alter table public.videos
  add column if not exists fal_request_id  text,
  add column if not exists model           text,
  add column if not exists aspect_ratio    text,
  add column if not exists credits_used    integer not null default 0;

-- Índice para que el cron encuentre rápido los videos en procesamiento
create index if not exists idx_videos_processing
  on public.videos (status, updated_at)
  where status = 'processing';

-- ================================================================
-- SUPABASE STORAGE — bucket "videos"
-- ================================================================

-- Crear bucket público (los videos generados son compartibles por URL)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'videos',
  'videos',
  true,
  524288000,  -- 500 MB por archivo
  array['video/mp4', 'video/webm']
)
on conflict (id) do nothing;

-- Política: lectura pública (cualquiera con la URL puede ver el video)
create policy "videos: lectura pública"
  on storage.objects for select
  using (bucket_id = 'videos');

-- Política: solo el servidor (service role) puede subir — no se permite upload desde el browser
-- (service role bypasses RLS, pero esta política deja explícito el intento)
create policy "videos: upload solo server"
  on storage.objects for insert
  with check (
    bucket_id = 'videos'
    and auth.role() = 'service_role'
  );

create policy "videos: update solo server"
  on storage.objects for update
  using (
    bucket_id = 'videos'
    and auth.role() = 'service_role'
  );
