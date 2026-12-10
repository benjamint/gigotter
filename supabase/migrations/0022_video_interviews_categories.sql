-- Gigotter — video answers, interview gigs, and an industry for each gig.
-- Adds only: one gig type, one nullable column, one private storage bucket and its access rules.
-- Replaces two functions (create or replace), copied from 0016 with one new 'video' check each.
-- No existing rows, columns or data are changed or removed. Safe to run more than once.

-- 1. New kind of work: interviews (people apply, often with a short video, and are selected)
alter type public.gig_type add value if not exists 'interview';

-- 2. Industry for each gig (existing gigs stay empty)
alter table public.listings add column if not exists category text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'listings_category_check') then
    alter table public.listings add constraint listings_category_check check (category is null or category in
      ('agriculture','technology','fintech','health','retail','education','telecom','research','ngo','other'));
  end if;
end $$;

-- 3. Private bucket for short video answers (up to 50 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', false, 52428800, array['video/mp4','video/quicktime','video/webm','video/3gpp','video/x-m4v'])
on conflict (id) do nothing;

drop policy if exists "videos upload own" on storage.objects;
create policy "videos upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "videos read own or admin" on storage.objects;
create policy "videos read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- 4. Answer checks with the new 'video' question type
create or replace function public.validate_answers(p_schema jsonb, p_data jsonb) returns jsonb
language plpgsql stable as $$
declare clean jsonb := '{}'::jsonb; fld jsonb; k text; v text; typ text; lbl text;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then p_data := '{}'::jsonb; end if;
  for fld in select * from jsonb_array_elements(coalesce(p_schema, '[]'::jsonb)) loop
    k := fld->>'key'; typ := coalesce(fld->>'type', 'text'); lbl := coalesce(fld->>'label', k);
    v := left(btrim(coalesce(p_data->>k, '')), case typ when 'long' then 1500 when 'address' then 500 when 'multi' then 1000 else 300 end);
    if v = '' then
      if coalesce((fld->>'required')::boolean, false) then raise exception 'Please answer: %', lbl; end if;
      continue;
    end if;
    if typ = 'email' and v !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception '% doesn’t look like an email', lbl; end if;
    if typ = 'phone' and regexp_replace(v, '\D', '', 'g') !~ '^[0-9]{7,15}$' then raise exception '% doesn’t look like a phone number', lbl; end if;
    if typ = 'number' and v !~ '^-?[0-9]+(\.[0-9]+)?$' then raise exception '% should be a number', lbl; end if;
    if typ = 'date' and v !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception '% should be a date', lbl; end if;
    if typ = 'rating' and v !~ '^[1-5]$' then raise exception '% should be 1 to 5', lbl; end if;
    if typ = 'yes_no' and v not in ('Yes', 'No') then raise exception '% should be Yes or No', lbl; end if;
    if typ = 'choice' and not coalesce(fld->'options', '[]'::jsonb) ? v then raise exception 'Pick one of the options for: %', lbl; end if;
    if typ = 'multi' then
      -- "tick all that apply": every ticked item must be one of the options; stored tidily as "A, B, C"
      if exists (select 1 from regexp_split_to_table(v, ',') x where btrim(x) <> '' and not coalesce(fld->'options', '[]'::jsonb) ? btrim(x)) then
        raise exception 'Pick from the options for: %', lbl; end if;
      v := array_to_string(array(select btrim(x) from regexp_split_to_table(v, ',') x where btrim(x) <> ''), ', ');
      if v = '' then
        if coalesce((fld->>'required')::boolean, false) then raise exception 'Please answer: %', lbl; end if;
        continue;
      end if;
    end if;
    if typ = 'link' and v !~* '^https?://\S+\.\S+' then raise exception '% should be a full link starting with https://', lbl; end if;
    -- video: a file the person uploaded to the private 'videos' bucket, in their own folder
    if typ = 'video' and (v !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' or auth.uid() is null or split_part(v, '/', 1) <> auth.uid()::text) then
      raise exception 'Please upload your video again for: %', lbl; end if;
    clean := clean || jsonb_build_object(k, v);
  end loop;
  return clean;
end $$;

create or replace function public.submit_work(p_claim uuid, p_data jsonb, p_proof text) returns public.submissions
language plpgsql security definer set search_path = public as $$
declare c public.claims; l public.listings; mine int; recent int; spent numeric; amt numeric;
        s public.submissions; k text; clean jsonb := '{}'::jsonb; v text; fld jsonb; typ text; lbl text;
        has_addr boolean := false; summ text;
begin
  select * into c from public.claims where id = p_claim and student_id = auth.uid();
  if c.id is null or c.status <> 'active' then raise exception 'Gig not active'; end if;
  select * into l from public.listings where id = c.listing_id;
  if l.status <> 'live' or l.expires_at < now() then raise exception 'This gig is closed'; end if;
  if jsonb_typeof(p_data) <> 'object' then raise exception 'Invalid submission'; end if;

  for fld in select * from jsonb_array_elements(l.form_schema) loop
    k := fld->>'key'; typ := coalesce(fld->>'type', 'text'); lbl := coalesce(fld->>'label', k);
    v := left(btrim(coalesce(p_data->>k, '')), case typ when 'long' then 1500 when 'address' then 500 when 'multi' then 1000 else 300 end);
    if v = '' then
      if coalesce((fld->>'required')::boolean, false) then raise exception 'Please answer: %', lbl; end if;
      continue;
    end if;
    if typ = 'email' and v !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception '% doesn’t look like an email', lbl; end if;
    if typ = 'phone' and regexp_replace(v, '\D', '', 'g') !~ '^[0-9]{7,15}$' then raise exception '% doesn’t look like a phone number', lbl; end if;
    if typ = 'number' and v !~ '^-?[0-9]+(\.[0-9]+)?$' then raise exception '% should be a number', lbl; end if;
    if typ = 'date' and v !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception '% should be a date', lbl; end if;
    if typ = 'rating' and v !~ '^[1-5]$' then raise exception '% should be 1 to 5', lbl; end if;
    if typ = 'yes_no' and v not in ('Yes', 'No') then raise exception '% should be Yes or No', lbl; end if;
    if typ = 'choice' and not coalesce(fld->'options', '[]'::jsonb) ? v then raise exception 'Pick one of the options for: %', lbl; end if;
    if typ = 'multi' then
      -- "tick all that apply": every ticked item must be one of the options; stored tidily as "A, B, C"
      if exists (select 1 from regexp_split_to_table(v, ',') x where btrim(x) <> '' and not coalesce(fld->'options', '[]'::jsonb) ? btrim(x)) then
        raise exception 'Pick from the options for: %', lbl; end if;
      v := array_to_string(array(select btrim(x) from regexp_split_to_table(v, ',') x where btrim(x) <> ''), ', ');
      if v = '' then
        if coalesce((fld->>'required')::boolean, false) then raise exception 'Please answer: %', lbl; end if;
        continue;
      end if;
    end if;
    if typ = 'link' and v !~* '^https?://\S+\.\S+' then raise exception '% should be a full link starting with https://', lbl; end if;
    -- video: a file the person uploaded to the private 'videos' bucket, in their own folder
    if typ = 'video' and (v !~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$' or auth.uid() is null or split_part(v, '/', 1) <> auth.uid()::text) then
      raise exception 'Please upload your video again for: %', lbl; end if;
    clean := clean || jsonb_build_object(k, v);
    if typ = 'address' then has_addr := true; end if;
    if summ is null and typ not in ('long', 'address', 'date', 'yes_no', 'rating', 'multi', 'video') then summ := left(v, 80); end if;
    -- the first "unique" answer stops the same person/business/link being submitted twice on this gig
    if s.dedupe_key is null and coalesce((fld->>'unique')::boolean, false) then
      s.dedupe_key := nullif(regexp_replace(lower(v), case when typ = 'phone' then '\D' else '[^a-z0-9@./]' end, '', 'g'), '');
      if typ = 'phone' then s.dedupe_key := right(s.dedupe_key, 9); end if;
    end if;
  end loop;

  -- GPS pin captured on the student's phone (kept only when the form has an address question)
  if has_addr then
    v := btrim(coalesce(p_data->>'gps', ''));
    if v ~ '^-?[0-9]{1,2}\.[0-9]{3,8},-?[0-9]{1,3}\.[0-9]{3,8}$' then clean := clean || jsonb_build_object('gps', v); end if;
    v := btrim(coalesce(p_data->>'gps_accuracy', ''));
    if v ~ '^[0-9]{1,5}$' and clean ? 'gps' then clean := clean || jsonb_build_object('gps_accuracy', v); end if;
  end if;
  if clean = '{}'::jsonb and p_proof is null then raise exception 'Fill in the details for this submission'; end if;

  -- photo: required / optional / not used
  if l.photo_rule = 'none' then p_proof := null; end if;
  if l.photo_rule = 'required' and p_proof is null then raise exception 'Add a photo as proof'; end if;
  if p_proof is not null and split_part(p_proof, '/', 1) <> auth.uid()::text then raise exception 'Invalid proof photo'; end if;

  -- rate limits: 1 every 15 seconds, 60 per hour per student
  select count(*) into recent from public.submissions where student_id = auth.uid() and created_at > now() - interval '15 seconds';
  if recent > 0 then raise exception 'Slow down — wait a few seconds between submissions'; end if;
  select count(*) into recent from public.submissions where student_id = auth.uid() and created_at > now() - interval '1 hour';
  if recent >= 60 then raise exception 'Too many submissions in the last hour — try again later'; end if;

  select count(*) into mine from public.submissions where claim_id = c.id and status <> 'rejected';
  if l.units_per_student is not null and mine >= l.units_per_student then raise exception 'You’ve reached the limit for this gig'; end if;
  amt := case when l.pay_model = 'per_unit' then l.rate
              else round(l.rate / greatest(coalesce(l.units_per_student,1),1), 2) end;
  select coalesce(sum(amount),0) into spent from public.submissions where listing_id = l.id and status <> 'rejected';
  if l.total_budget is not null and spent + amt > l.total_budget then raise exception 'Budget for this gig is used up'; end if;

  insert into public.submissions(claim_id, listing_id, student_id, data, summary, proof_path, amount, dedupe_key)
    values (c.id, l.id, auth.uid(), clean, coalesce(summ, initcap(l.unit_label)), p_proof, amt, s.dedupe_key) returning * into s;
  return s;
exception when unique_violation then raise exception 'This has already been submitted on this gig';
end $$;
revoke execute on function public.submit_work(uuid, jsonb, text) from public, anon;
grant execute on function public.submit_work(uuid, jsonb, text) to authenticated;
