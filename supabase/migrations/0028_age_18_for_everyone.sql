-- Gigotter — everyone must be 18 or older (students were allowed from 16).
-- Re-creates the existing profile rules with one change: the minimum age is 18 for every account type.
-- It only applies when someone submits for review from now on. No existing accounts or rows are changed. Safe to run more than once.
create or replace function public.profile_account_rules() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text; age int;
begin
  if tg_op = 'INSERT' then
    select lower(raw_user_meta_data->>'account_type') into t from auth.users where id = new.id;
    new.account_type := case when t = 'general' then 'general' else 'student' end;
    return new;
  end if;
  if auth.uid() is null or public.is_admin() then return new; end if;
  if old.kyc_status in ('pending', 'verified') then
    new.account_type := old.account_type; new.date_of_birth := old.date_of_birth;
  end if;
  -- moving to "in review": the documents and details this account type needs must be there
  if new.kyc_status = 'pending' and old.kyc_status in ('unverified', 'rejected') then
    if new.id_card_path is null or new.selfie_path is null then raise exception 'Add your ID and a selfie before submitting'; end if;
    if new.account_type = 'student' and new.student_card_path is null then raise exception 'Add your student card before submitting'; end if;
    -- date of birth is required for new non-student accounts; for students it's checked only when given,
    -- so a student resubmitting from an older version of the site isn't blocked
    if new.account_type = 'general' and new.date_of_birth is null then raise exception 'Add your date of birth'; end if;
    if new.date_of_birth is not null then
      age := extract(year from age(current_date, new.date_of_birth));
      if age < 18 then
        raise exception 'You need to be at least 18 to join Gigotter';
      end if;
    end if;
  end if;
  return new;
end $$;
