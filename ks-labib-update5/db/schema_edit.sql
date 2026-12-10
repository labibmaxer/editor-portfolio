-- ═══════════════════════════════════════════════════════════════
--  Video editor site (/edit) — run in Supabase → SQL Editor.
--  Safe to re-run any time. Needs the main schema.sql already applied.
-- ═══════════════════════════════════════════════════════════════
create table if not exists public.pf_videos (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  kind       text not null default 'reel' check (kind in ('reel','long')),
  category   text,
  url        text not null,
  thumb      text,
  client     text,
  tag        text,
  featured   boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- for tables created by the first version (adds the category column)
alter table public.pf_videos add column if not exists category text;

alter table public.pf_videos enable row level security;
drop policy if exists "public read videos" on public.pf_videos;
drop policy if exists "admin write videos" on public.pf_videos;
create policy "public read videos" on public.pf_videos for select using (true);
create policy "admin write videos" on public.pf_videos for all using (public.pf_is_admin()) with check (public.pf_is_admin());
