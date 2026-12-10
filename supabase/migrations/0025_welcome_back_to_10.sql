-- Gigotter — welcome bonus back to 10 points (worth ₵5 airtime in the Rewards store).
-- Replaces two functions only: the welcome amount, and the "finish your sign-up" email wording (₵5 instead of ₵10).
-- No tables, columns or rows are changed. Points already given are not changed. Safe to run more than once.
-- Requires 0024.

create or replace function public.welcome_points_amount() returns int language sql immutable as $$ select 10 $$;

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
        || '&#127873; Once you’re approved you get <b>' || public.welcome_points_amount() || ' Gigotter points</b>, enough for <b>&#8373;5 airtime</b> in the Rewards store. Then you can join paid gigs.</div>',
        'Finish my sign-up', 'https://gigotter.com/login?next=/verify',
        'Anything you already filled in is saved. Questions? Email hello@gigotter.com.'));
    sent := sent + 1;
  end loop;
  return json_build_object('sent', sent, 'remaining', public.admin_finish_signup_emails_pending());
end $$;
revoke execute on function public.admin_send_finish_signup_emails(int) from public, anon;
grant execute on function public.admin_send_finish_signup_emails(int) to authenticated;
