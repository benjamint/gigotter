-- Gigotter — help people finish verification.
-- 1. Welcome bonus becomes 20 points (enough for ₵10 airtime) for people approved from now on.
--    Points already given are not changed.
-- 2. Admin-only breakdown of where unverified members stopped (email not confirmed, not started, part-way).
-- 3. A one-time "finish your sign-up" reminder email, sent in batches by an admin.
-- Adds and replaces functions only. No tables, columns or rows are changed or removed. Safe to run more than once.
-- Requires 0019 and 0021.

create or replace function public.welcome_points_amount() returns int language sql immutable as $$ select 20 $$;

-- Where each unverified member is in sign-up
create or replace function public.admin_signup_progress()
returns table(id uuid, email_confirmed boolean, last_sign_in_at timestamptz, has_about boolean, has_id boolean, has_student_card boolean, has_selfie boolean, has_momo boolean)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Only admins can see this'; end if;
  return query
    select p.id, (u.email_confirmed_at is not null), u.last_sign_in_at,
      (coalesce(btrim(p.full_name), '') <> '' and coalesce(btrim(p.phone), '') <> '' and p.date_of_birth is not null),
      p.id_card_path is not null, p.student_card_path is not null, p.selfie_path is not null,
      (coalesce(btrim(p.momo_number), '') <> '' and coalesce(btrim(p.momo_name), '') <> '')
    from public.profiles p
    left join auth.users u on u.id = p.id
    where p.role <> 'admin' and p.kyc_status in ('unverified', 'rejected');
end $$;
revoke execute on function public.admin_signup_progress() from public, anon;
grant execute on function public.admin_signup_progress() to authenticated;

-- Who can get the reminder: unverified, email confirmed (so they can log in), joined over an hour ago, not emailed yet
create or replace function public.finish_signup_targets()
returns table(id uuid, email text, full_name text)
language sql stable security definer set search_path = public, auth as $$
  select p.id, p.email, p.full_name from public.profiles p
  join auth.users u on u.id = p.id
  where p.kyc_status = 'unverified' and p.role <> 'admin' and coalesce(p.email, '') <> ''
    and u.email_confirmed_at is not null and p.created_at < now() - interval '1 hour'
    and not exists (select 1 from public.email_campaign_sends s where s.campaign = 'finish_signup' and s.profile_id = p.id)
  order by p.created_at
$$;
revoke execute on function public.finish_signup_targets() from public, anon, authenticated;

create or replace function public.admin_finish_signup_emails_pending() returns int
language plpgsql stable security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'Only admins can see this'; end if;
  select count(*) into n from public.finish_signup_targets();
  return n;
end $$;
revoke execute on function public.admin_finish_signup_emails_pending() from public, anon;
grant execute on function public.admin_finish_signup_emails_pending() to authenticated;

create or replace function public.admin_send_finish_signup_emails(p_limit int default 20) returns json
language plpgsql security definer set search_path = public as $$
declare r record; sent int := 0; first text;
begin
  if not public.is_admin() then raise exception 'Only admins can send these emails'; end if;
  for r in select * from public.finish_signup_targets() limit least(greatest(coalesce(p_limit, 20), 1), 50)
  loop
    -- record first, so a slow email never goes out twice
    insert into public.email_campaign_sends(campaign, profile_id) values ('finish_signup', r.id) on conflict do nothing;
    if not found then continue; end if;
    first := html_escape(coalesce(nullif(split_part(btrim(r.full_name), ' ', 1), ''), 'there'));
    perform send_email(r.email, 'You’re 5 minutes away from paid gigs',
      email_layout('Finish your sign-up, ' || first || '!',
        'You started joining Gigotter but didn’t finish. It takes about <b>5 minutes</b>: a few details, a photo of your ID, a quick selfie and your MoMo number.'
        || '<div style="margin:20px 0 4px;padding:18px 20px;border-radius:16px;background:#FDF3D3;font-size:15px;color:#15171A">'
        || '&#127873; Once you’re approved you get <b>' || public.welcome_points_amount() || ' Gigotter points</b>, enough for <b>&#8373;10 airtime</b> in the Rewards store. Then you can join paid gigs.</div>',
        'Finish my sign-up', 'https://gigotter.com/login?next=/verify',
        'Anything you already filled in is saved. Questions? Email hello@gigotter.com.'));
    sent := sent + 1;
  end loop;
  return json_build_object('sent', sent, 'remaining', public.admin_finish_signup_emails_pending());
end $$;
revoke execute on function public.admin_send_finish_signup_emails(int) from public, anon;
grant execute on function public.admin_send_finish_signup_emails(int) to authenticated;
