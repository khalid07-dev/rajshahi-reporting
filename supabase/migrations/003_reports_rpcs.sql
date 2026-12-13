-- 003_reports_rpcs.sql — রিপোর্ট জমা/পড়া ও সমষ্টিগত হিসাবের RPC।
-- সমষ্টিগত যোগফলে শুধু অনুমোদিত (approved) রিপোর্ট আসে।

-- --- থানার নিজের রিপোর্টের তালিকা ---
create or replace function public.my_thana_reports(p_token text)
returns setof public.reports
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
  return query
    select * from public.reports r
    where r.thana_code = v_code
    order by r.year desc, r.month desc;
end;
$$;

-- --- থানার একটি রিপোর্ট + তার ঘরগুলো ---
create or replace function public.get_thana_report(p_token text, p_report_id uuid)
returns table (report jsonb, "values" jsonb)
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_code text := public.thana_code_for_token(p_token);
  v_report public.reports;
begin
  if v_code is null then
    raise exception 'সেশন শেষ হয়ে গেছে — আবার লগইন করুন।';
  end if;
  select * into v_report from public.reports r where r.id = p_report_id;
  if v_report.id is null or v_report.thana_code <> v_code then
    return;
  end if;
  return query
    select row_to_json(v_report)::jsonb,
           coalesce((
             select json_agg(row_to_json(rv))
             from public.report_values rv where rv.report_id = p_report_id
           ), '[]'::json)::jsonb;
end;
$$;

-- --- থানা খসড়া সংরক্ষণ (তৈরি/আপডেট) ---
create or replace function public.save_thana_report(
  p_token text, p_report_id uuid, p_year integer, p_month integer,
  p_meta jsonb, p_values jsonb
)
returns table (report_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := public.thana_code_for_token(p_token);
  v_id uuid := p_report_id;
  v_status text;
  v_elem jsonb;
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
    population = nullif(p_meta ->> 'population', '')::integer,
    target_annual = nullif(p_meta ->> 'target_annual', '')::integer,
    target_half_yearly = nullif(p_meta ->> 'target_half_yearly', '')::integer,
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
        insert into public.report_values (report_id, field_key, value_text, value_num, value_pair_m, value_pair_f)
        values (
          v_id,
          v_elem ->> 'field_key',
          nullif(v_elem ->> 'value_text', ''),
          nullif(v_elem ->> 'value_num', '')::numeric,
          nullif(v_elem ->> 'value_pair_m', '')::numeric,
          nullif(v_elem ->> 'value_pair_f', '')::numeric
        );
      end if;
    end loop;
  end if;

  insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
  values ('thana', v_code, 'draft_saved', v_id, 'খসড়া সংরক্ষণ করা হয়েছে');

  return query select v_id;
end;
$$;

-- --- থানা রিপোর্ট জমা দেওয়া ---
create or replace function public.thana_submit_report(p_token text, p_report_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := public.thana_code_for_token(p_token);
  v_status text;
  v_action text;
begin
  if v_code is null then
    raise exception 'সেশন শেষ হয়ে গেছে — আবার লগইন করুন।';
  end if;
  select r.status into v_status from public.reports r where r.id = p_report_id and r.thana_code = v_code;
  if v_status is null then
    raise exception 'রিপোর্ট পাওয়া যায়নি।';
  end if;
  if v_status not in ('draft', 'needs_revision') then
    raise exception 'এই রিপোর্ট জমা দেওয়া যাবে না।';
  end if;
  v_action := case when v_status = 'needs_revision' then 'resubmitted' else 'submitted' end;

  update public.reports set
    status = 'submitted', submitted_at = now(), updated_at = now()
  where id = p_report_id;

  insert into public.report_reviews (report_id, reviewer_id, reviewer_role, action)
  values (p_report_id, null, 'thana', v_action);

  insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
  values ('thana', v_code, v_action, p_report_id, 'রিপোর্ট জমা দেওয়া হয়েছে');
end;
$$;

-- --- স্ল্যাশ-যুক্ত টেক্সট মানের অংশ-অনুযায়ী যোগফল ("৩২৯/২২৫" + "১০/২০" = "৩৩৯/২৪৫") ---
create or replace function public.sum_slash(p_texts text[])
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  max_parts int := 0;
  parts text[];
  vals numeric[] := '{}';
  i int;
  j int;
  s numeric;
  has_value boolean := false;
begin
  if p_texts is null then return null; end if;
  for i in 1..array_length(p_texts, 1) loop
    if p_texts[i] is not null and btrim(p_texts[i]) <> '' then
      parts := string_to_array(p_texts[i], '/');
      if array_length(parts, 1) > max_parts then max_parts := array_length(parts, 1); end if;
    end if;
  end loop;
  if max_parts = 0 then return null; end if;
  vals := array_fill(null::numeric, array[max_parts]);
  for i in 1..array_length(p_texts, 1) loop
    if p_texts[i] is not null and btrim(p_texts[i]) <> '' then
      parts := string_to_array(p_texts[i], '/');
      for j in 1..array_length(parts, 1) loop
        begin
          s := translate(replace(btrim(parts[j]), ',', ''), '০১২৩৪৫৬৭৮৯', '0123456789')::numeric;
          vals[j] := coalesce(vals[j], 0) + s;
          has_value := true;
        exception when others then
          null;
        end;
      end loop;
    end if;
  end loop;
  if not has_value then return null; end if;
  return array_to_string(array(select coalesce(v, 0)::text from unnest(vals) as v), '/');
end;
$$;

-- --- সমষ্টিগত রিপোর্ট (শুধু অনুমোদিত) — নির্দিষ্ট মাসের পরিসরে ---
create or replace function public.city_report_range(p_year integer, p_month_from integer, p_month_to integer)
returns table ("values" jsonb, included jsonb)
language sql
security definer
stable
set search_path = public
as $$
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
    -- বৃদ্ধি/হার ঘর (org1/2/3/5): ক্লায়েন্টে বর্তমান−বিগত / বর্তমান÷টার্গেট দিয়ে পুনরায় হিসাব হয়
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
$$;

-- --- সমষ্টিগত রিপোর্ট — এক মাসের জন্য ---
create or replace function public.city_report(p_year integer, p_month integer)
returns table ("values" jsonb, included jsonb)
language sql
security definer
stable
set search_path = public
as $$
  select * from public.city_report_range(p_year, p_month, p_month);
$$;

grant execute on function public.my_thana_reports(text) to anon, authenticated;
grant execute on function public.get_thana_report(text, uuid) to anon, authenticated;
grant execute on function public.save_thana_report(text, uuid, integer, integer, jsonb, jsonb) to anon, authenticated;
grant execute on function public.thana_submit_report(text, uuid) to anon, authenticated;
grant execute on function public.sum_slash(text[]) to anon, authenticated;
grant execute on function public.city_report_range(integer, integer, integer) to authenticated;
grant execute on function public.city_report(integer, integer) to authenticated;
