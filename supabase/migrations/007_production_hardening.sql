-- 007_production_hardening.sql — প্রোডাকশন-পূর্ব নিরাপত্তা শক্ত করা (2026-12-14 অডিট)।
-- ১) 001-এ সব ফাংশনে anon execute দেওয়া হয়েছিল — অ্যাডমিন RPC-গুলো anon-এর জন্য বন্ধ।
-- ২) city_report_range / admin_list_roles-এ ভেতরে রোল যাচাই।
-- ৩) থানা লগইনে ব্যর্থ-চেষ্টা লকআউট (৫ বার ভুল → ১৫ মিনিট)।
-- ৪) থানা নিজের রিপোর্টের অ্যাডমিন মন্তব্য পড়ার RPC (আগে থানা মন্তব্য দেখতেই পারত না)।
-- ৫) শেষ সুপার অ্যাডমিনের রোল তোলা বন্ধ; সব-থানায়-একই-পাসওয়ার্ড পথ বন্ধ।
-- ৬) সেভে ঋণাত্মক মান ও ডুপ্লিকেট field_key সামলানো।

-- --- লকআউট কলাম ---
alter table public.thana_accounts
  add column if not exists failed_attempts integer not null default 0,
  add column if not exists locked_until timestamptz;

-- --- থানা লগইন: লকআউটসহ ---
create or replace function public.verify_thana_login(p_code text, p_password text)
returns table (ok boolean, token text, must_change_password boolean, message text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_must boolean;
  v_active boolean;
  v_token text;
  v_failed integer;
  v_locked timestamptz;
begin
  select a.password_hash, a.must_change_password, t.is_active, a.failed_attempts, a.locked_until
    into v_hash, v_must, v_active, v_failed, v_locked
  from public.thana_accounts a
  join public.thanas t on t.code = a.thana_code
  where a.thana_code = p_code;

  if v_hash is null then
    return query select false, null::text, false, 'থানা কোড বা পাসওয়ার্ড ভুল।';
    return;
  end if;
  if not v_active then
    return query select false, null::text, false, 'এই থানার অ্যাকাউন্ট নিষ্ক্রিয় আছে।';
    return;
  end if;
  if v_locked is not null and v_locked > now() then
    return query select false, null::text, false,
      'অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
    return;
  end if;
  if crypt(p_password, v_hash) <> v_hash then
    v_failed := coalesce(v_failed, 0) + 1;
    update public.thana_accounts
    set failed_attempts = v_failed,
        locked_until = case when v_failed >= 5 then now() + interval '15 minutes' else locked_until end
    where thana_code = p_code;
    insert into public.activity_log (actor_type, actor_id, action, detail)
    values ('thana', p_code, 'login_failed', 'ভুল পাসওয়ার্ড');
    return query select false, null::text, false, 'থানা কোড বা পাসওয়ার্ড ভুল।';
    return;
  end if;

  update public.thana_accounts
  set failed_attempts = 0, locked_until = null
  where thana_code = p_code;

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.thana_sessions (token, thana_code, expires_at)
  values (v_token, p_code, now() + interval '24 hours');

  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('thana', p_code, 'login', 'থানা লগইন করেছে');

  return query select true, v_token, v_must, '';
end;
$$;

-- --- মহানগরী সমষ্টি: ভেতরে অ্যাডমিন যাচাই ---
create or replace function public.city_report_range(p_year integer, p_month_from integer, p_month_to integer)
returns table ("values" jsonb, included jsonb)
language plpgsql
security definer
stable
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'শুধু অ্যাডমিন মহানগরী রিপোর্ট দেখতে পারে।';
  end if;
  return query
  with approved as (
    select id, thana_code, year, month
    from public.reports
    where status = 'approved' and year = p_year and month between p_month_from and p_month_to
  ),
  agg as (
    select
      rv.field_key,
      sum(rv.value_num) as value_num,
      sum(rv.value_pair_m) as value_pair_m,
      sum(rv.value_pair_f) as value_pair_f,
      public.sum_slash(array_agg(rv.value_text)) as value_text
    from public.report_values rv
    join approved a on a.id = rv.report_id
    where not (rv.field_key ~ '^org[1235]_.*_(growth|rate)$')
    group by rv.field_key
  ),
  filtered as (
    select * from agg
    where value_num is not null or value_pair_m is not null or value_pair_f is not null or value_text is not null
  )
  select
    (select coalesce(json_agg(row_to_json(f)), '[]'::json)::jsonb from filtered f),
    (select coalesce(json_agg(
       json_build_object('thana_code', thana_code, 'year', year, 'month', month)
       order by month, thana_code), '[]'::json)::jsonb from approved);
end;
$$;

-- --- অ্যাডমিন তালিকা: শুধু সুপার অ্যাডমিন ---
create or replace function public.admin_list_roles()
returns table (user_id uuid, email text, role text)
language plpgsql
security definer
stable
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন অ্যাডমিন তালিকা দেখতে পারে।';
  end if;
  return query
    select ur.user_id, u.email, ur.role
    from public.user_roles ur
    join auth.users u on u.id = ur.user_id
    order by ur.role, u.email;
end;
$$;

-- --- রোল তোলা: শেষ সুপার অ্যাডমিন সুরক্ষা ---
create or replace function public.admin_remove_role(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_role text;
  v_super_count integer;
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন রোল তুলতে পারে।';
  end if;
  select u.id into v_uid from auth.users u where lower(u.email) = lower(p_email) limit 1;
  if v_uid is null then
    return;
  end if;
  select r.role into v_role from public.user_roles r where r.user_id = v_uid;
  if v_role = 'super_admin' then
    select count(*) into v_super_count from public.user_roles where role = 'super_admin';
    if v_super_count <= 1 then
      raise exception 'শেষ সুপার অ্যাডমিনের রোল তোলা যাবে না।';
    end if;
  end if;
  delete from public.user_roles where user_id = v_uid;
end;
$$;

-- --- পাসওয়ার্ড জেনারেট: সব থানায় একই পাসওয়ার্ডের পথ বন্ধ ---
create or replace function public.admin_generate_thana_password(p_code text, p_plain text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_me uuid := auth.uid();
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন পাসওয়ার্ড জেনারেট করতে পারে।';
  end if;
  if p_code is null then
    raise exception 'প্রতি থানার জন্য আলাদা পাসওয়ার্ড জেনারেট করুন।';
  end if;
  if char_length(p_plain) < 6 then
    raise exception 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  end if;
  insert into public.thana_accounts (thana_code, password_hash, must_change_password, updated_at, updated_by)
  values (p_code, crypt(p_plain, gen_salt('bf')), true, now(), v_me)
  on conflict (thana_code) do update
    set password_hash = excluded.password_hash,
        must_change_password = true,
        failed_attempts = 0,
        locked_until = null,
        updated_at = now(),
        updated_by = excluded.updated_by;
  insert into public.password_audit (thana_code, generated_by, scope)
  values (p_code, v_me, 'single');
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', v_me::text, 'password_generated', 'থানা ' || p_code || '-এর পাসওয়ার্ড জেনারেট করা হয়েছে');
end;
$$;

-- --- থানা: নিজের রিপোর্টের রিভিউ ইতিহাস ও ঘরভিত্তিক মন্তব্য ---
create or replace function public.get_my_report_feedback(p_token text, p_report_id uuid)
returns table (reviews jsonb, comments jsonb)
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_code text := public.thana_code_for_token(p_token);
begin
  if v_code is null then
    raise exception 'সেশন শেষ হয়ে গেছে — আবার লগইন করুন।';
  end if;
  if not exists (select 1 from public.reports r where r.id = p_report_id and r.thana_code = v_code) then
    return query select '[]'::jsonb, '[]'::jsonb;
    return;
  end if;
  return query select
    coalesce((select json_agg(row_to_json(x) order by x.created_at desc)
              from public.report_reviews x where x.report_id = p_report_id), '[]'::json)::jsonb,
    coalesce((select json_agg(row_to_json(y) order by y.created_at desc)
              from public.field_comments y where y.report_id = p_report_id), '[]'::json)::jsonb;
end;
$$;

-- --- থানা লগআউট: সেশন সার্ভারে বাতিল ---
create or replace function public.thana_logout(p_token text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.thana_sessions where token = p_token;
$$;

-- --- খসড়া সেভ: ঋণাত্মক মান বাতিল + ডুপ্লিকেট ঘরে শেষ মান ---
create or replace function public.save_thana_report(
  p_token text, p_report_id uuid, p_year integer, p_month integer,
  p_meta jsonb, p_values jsonb
)
returns table (report_id uuid)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_code text := public.thana_code_for_token(p_token);
  v_id uuid := p_report_id;
  v_status text;
  v_elem jsonb;
  v_num numeric;
  v_m numeric;
  v_f numeric;
begin
  if v_code is null then
    raise exception 'সেশন শেষ হয়ে গেছে — আবার লগইন করুন।';
  end if;
  if p_year is null or p_month is null or p_month < 1 or p_month > 12 then
    raise exception 'বছর/মাস ভুল।';
  end if;

  if v_id is not null then
    select r.status into v_status from public.reports r where r.id = v_id and r.thana_code = v_code;
    if v_status is null then
      raise exception 'রিপোর্ট পাওয়া যায়নি।';
    end if;
    if v_status not in ('draft', 'needs_revision') then
      raise exception 'জমা দেওয়া রিপোর্ট সম্পাদনা করা যাবে না।';
    end if;
  else
    select r.id, r.status into v_id, v_status
    from public.reports r
    where r.thana_code = v_code and r.year = p_year and r.month = p_month;
    if v_id is not null and v_status not in ('draft', 'needs_revision') then
      raise exception 'এই মাসের রিপোর্ট ইতিমধ্যে জমা দেওয়া হয়েছে।';
    end if;
  end if;

  if v_id is null then
    insert into public.reports (thana_code, year, month, period_type, status)
    values (v_code, p_year, p_month, 'monthly', 'draft')
    returning id into v_id;
  end if;

  update public.reports set
    period_label = nullif(p_meta ->> 'period_label', ''),
    amir_name = nullif(p_meta ->> 'amir_name', ''),
    population = case when nullif(p_meta ->> 'population', '')::integer >= 0
                      then nullif(p_meta ->> 'population', '')::integer end,
    target_annual = case when nullif(p_meta ->> 'target_annual', '')::integer >= 0
                         then nullif(p_meta ->> 'target_annual', '')::integer end,
    target_half_yearly = case when nullif(p_meta ->> 'target_half_yearly', '')::integer >= 0
                              then nullif(p_meta ->> 'target_half_yearly', '')::integer end,
    amir_comment = nullif(p_meta ->> 'amir_comment', ''),
    signature_name = nullif(p_meta ->> 'signature_name', ''),
    signature_date = nullif(p_meta ->> 'signature_date', '')::date,
    updated_at = now()
  where id = v_id;

  delete from public.report_values where report_values.report_id = v_id;

  if p_values is not null and jsonb_typeof(p_values) = 'array' then
    for v_elem in select * from jsonb_array_elements(p_values) loop
      if (v_elem ->> 'field_key') is not null and (
           (v_elem ->> 'value_text') is not null
        or (v_elem ->> 'value_num') is not null
        or (v_elem ->> 'value_pair_m') is not null
        or (v_elem ->> 'value_pair_f') is not null
      ) then
        v_num := nullif(v_elem ->> 'value_num', '')::numeric;
        v_m := nullif(v_elem ->> 'value_pair_m', '')::numeric;
        v_f := nullif(v_elem ->> 'value_pair_f', '')::numeric;
        if coalesce(v_num, 0) < 0 or coalesce(v_m, 0) < 0 or coalesce(v_f, 0) < 0 then
          raise exception 'ঋণাত্মক সংখ্যা দেওয়া যাবে না।';
        end if;
        insert into public.report_values (report_id, field_key, value_text, value_num, value_pair_m, value_pair_f)
        values (v_id, v_elem ->> 'field_key', nullif(v_elem ->> 'value_text', ''), v_num, v_m, v_f)
        on conflict (report_id, field_key) do update set
          value_text = excluded.value_text,
          value_num = excluded.value_num,
          value_pair_m = excluded.value_pair_m,
          value_pair_f = excluded.value_pair_f;
      end if;
    end loop;
  end if;

  insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
  values ('thana', v_code, 'draft_saved', v_id, 'খসড়া সংরক্ষণ করা হয়েছে');

  return query select v_id;
end;
$$;

-- ================= অনুমতি পুনর্বিন্যাস =================
revoke execute on all functions in schema public from public;
revoke execute on all functions in schema public from anon;

-- থানা (টোকেন-ভিত্তিক, anon)
grant execute on function public.verify_thana_login(text, text) to anon, authenticated;
grant execute on function public.validate_thana_session(text) to anon, authenticated;
grant execute on function public.my_thana_reports(text) to anon, authenticated;
grant execute on function public.get_thana_report(text, uuid) to anon, authenticated;
grant execute on function public.save_thana_report(text, uuid, integer, integer, jsonb, jsonb) to anon, authenticated;
grant execute on function public.thana_submit_report(text, uuid) to anon, authenticated;
grant execute on function public.thana_city_inclusion(text, integer, integer, integer) to anon, authenticated;
grant execute on function public.get_my_report_feedback(text, uuid) to anon, authenticated;
grant execute on function public.thana_logout(text) to anon, authenticated;

-- অ্যাডমিন (authenticated; ভেতরে রোল যাচাই)
grant execute on function public.my_roles() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.city_report_range(integer, integer, integer) to authenticated;
grant execute on function public.city_report(integer, integer) to authenticated;
grant execute on function public.get_city_adjustments(text, integer, integer, integer) to authenticated;
grant execute on function public.save_city_adjustment(text, integer, integer, integer, text, text, numeric, numeric, numeric, text) to authenticated;
grant execute on function public.delete_city_adjustment(text, integer, integer, integer, text) to authenticated;
grant execute on function public.admin_generate_thana_password(text, text) to authenticated;
grant execute on function public.admin_list_roles() to authenticated;
grant execute on function public.admin_set_role(text, text) to authenticated;
grant execute on function public.admin_remove_role(text) to authenticated;
grant execute on function public.log_activity(text, text, text, uuid, text) to authenticated;
grant execute on function public.sum_slash(text[]) to authenticated;

-- টেবিল: অতিরিক্ত অনুমতি তুলে নেওয়া
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke all on all tables in schema public from anon;
