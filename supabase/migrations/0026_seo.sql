-- Gigotter — search engine settings editable in Admin › SEO.
-- Adds two new tables only (page titles/descriptions, and site-wide details such as the Google Search Console code).
-- Anyone can read them (they are shown in the page's <head> anyway); only admins can change them.
-- No existing tables or rows are changed. Safe to run more than once.

create table if not exists public.seo_pages (
  path text primary key check (path ~ '^/[a-z0-9/_-]{0,60}$'),
  title text not null check (char_length(title) between 5 and 120),
  description text not null check (char_length(description) between 20 and 320),
  keywords text not null default '' check (char_length(keywords) <= 500),
  noindex boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.seo_pages enable row level security;
drop policy if exists "seo pages read" on public.seo_pages;
create policy "seo pages read" on public.seo_pages for select using (true);
drop policy if exists "seo pages admin write" on public.seo_pages;
create policy "seo pages admin write" on public.seo_pages for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.seo_pages to anon, authenticated;
grant insert, update, delete on public.seo_pages to authenticated;

create table if not exists public.seo_settings (
  id int primary key default 1 check (id = 1),
  google_verification text check (google_verification is null or google_verification ~ '^[A-Za-z0-9_-]{10,100}$'),
  bing_verification text check (bing_verification is null or bing_verification ~ '^[A-Za-z0-9_-]{10,100}$'),
  phone text check (phone is null or char_length(phone) <= 40),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  street text check (street is null or char_length(street) <= 200),
  city text check (city is null or char_length(city) <= 80),
  region text check (region is null or char_length(region) <= 80),
  social text[] not null default '{}' check (cardinality(social) <= 10),
  updated_at timestamptz not null default now()
);
alter table public.seo_settings enable row level security;
drop policy if exists "seo settings read" on public.seo_settings;
create policy "seo settings read" on public.seo_settings for select using (true);
drop policy if exists "seo settings admin write" on public.seo_settings;
create policy "seo settings admin write" on public.seo_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.seo_settings to anon, authenticated;
grant insert, update on public.seo_settings to authenticated;

insert into public.seo_settings (id, email, city, region) values (1, 'hello@gigotter.com', 'Accra', 'Greater Accra') on conflict (id) do nothing;
