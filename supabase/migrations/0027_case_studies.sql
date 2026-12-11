-- Gigotter — case studies (real projects, written up by an admin and shown on /case-studies).
-- Adds one new table only. No existing tables or rows are changed. Safe to run more than once.
-- A case study can only be published once the client has agreed to it being shown.

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,79}$'),
  kind text not null default 'field_work' check (kind in ('field_work', 'validation')),
  title text not null check (length(title) between 5 and 140),
  client text check (length(client) <= 120),
  summary text not null check (length(summary) between 20 and 320),
  problem text check (length(problem) <= 4000),
  approach text check (length(approach) <= 4000),
  results text check (length(results) <= 4000),
  metrics jsonb not null default '[]'::jsonb check (jsonb_typeof(metrics) = 'array' and jsonb_array_length(metrics) <= 6),
  quote text check (length(quote) <= 600),
  quote_by text check (length(quote_by) <= 120),
  cover_url text check (cover_url is null or cover_url ~ '^(https://|/)'),
  client_approved boolean not null default false,
  published boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint case_studies_approved_before_publish check (not published or client_approved)
);
create index if not exists case_studies_published_idx on public.case_studies (published, sort, created_at desc);

alter table public.case_studies enable row level security;
drop policy if exists "case studies public read" on public.case_studies;
create policy "case studies public read" on public.case_studies for select using (published or public.is_admin());
drop policy if exists "case studies admin write" on public.case_studies;
create policy "case studies admin write" on public.case_studies for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.case_studies to anon, authenticated;
grant insert, update, delete on public.case_studies to authenticated;
