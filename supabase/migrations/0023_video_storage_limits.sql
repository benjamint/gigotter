-- Gigotter — keep video storage small on the free plan.
-- Lowers the video size cap to 10 MB, lets people delete their own videos and admins clear old ones,
-- and adds two admin-only read functions: storage usage, and which videos are due to be cleared.
-- No tables, columns or rows are changed or removed by this script. Safe to run more than once.
-- Requires 0022.

-- 1. Videos are recorded small in the app (360p), so nothing real is bigger than 10 MB
update storage.buckets set file_size_limit = 10485760 where id = 'videos';

-- 2. People can delete their own videos (e.g. when they withdraw); admins can clear any video
drop policy if exists "videos delete own or admin" on storage.objects;
create policy "videos delete own or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- 3. Storage used per bucket, for the admin storage meter
create or replace function public.admin_storage_usage() returns table(bucket text, files bigint, bytes bigint)
language plpgsql stable security definer set search_path = public, storage as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select o.bucket_id::text, count(*)::bigint, coalesce(sum((o.metadata->>'size')::bigint), 0)::bigint
    from storage.objects o group by o.bucket_id order by 3 desc;
end $$;
revoke execute on function public.admin_storage_usage() from public, anon;
grant execute on function public.admin_storage_usage() to authenticated;

-- 4. Videos due to be cleared. A video is kept until the latest of these dates for any answer that uses it:
--    withdrawn application → clear now
--    applied / shortlisted / declined → 14 days after the gig ends
--    selected (accepted), or used in submitted work → 30 days after the gig ends
--    not used in any application or work (abandoned upload) → 1 day after upload
create or replace function public.admin_videos_to_clear(p_limit int default 500)
returns table(path text, bytes bigint, reason text)
language plpgsql stable security definer set search_path = public, storage as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
  with refs as (
    select e.value as p,
      case a.status when 'withdrawn' then '-infinity'::timestamptz
                    when 'accepted' then l.expires_at + interval '30 days'
                    else l.expires_at + interval '14 days' end as keep_until,
      case a.status when 'withdrawn' then 'application withdrawn'
                    when 'accepted' then 'selected, gig ended 30+ days ago'
                    else 'not selected, gig ended 14+ days ago' end as why
    from public.applications a
    join public.listings l on l.id = a.listing_id
    cross join lateral jsonb_each_text(a.answers) e
    where e.value like '%/video-%'
    union all
    select e.value, l.expires_at + interval '30 days', 'work video, gig ended 30+ days ago'
    from public.submissions s
    join public.listings l on l.id = s.listing_id
    cross join lateral jsonb_each_text(s.data) e
    where e.value like '%/video-%'
  ), keep as (
    select distinct on (r.p) r.p, r.keep_until, r.why from refs r order by r.p, r.keep_until desc
  )
  select o.name::text, coalesce((o.metadata->>'size')::bigint, 0),
         coalesce(k.why, 'never sent with an application')
  from storage.objects o
  left join keep k on k.p = o.name
  where o.bucket_id = 'videos'
    and coalesce(k.keep_until, o.created_at + interval '1 day') < now()
  order by o.created_at
  limit greatest(1, least(coalesce(p_limit, 500), 1000));
end $$;
revoke execute on function public.admin_videos_to_clear(int) from public, anon;
grant execute on function public.admin_videos_to_clear(int) to authenticated;
