-- 005_city_adjustments.sql — মহানগরী রিপোর্টে অ্যাডমিনের সমন্বয় (adjustment)।
-- মহানগরীর যোগফল থানার অনুমোদিত রিপোর্ট থেকে আসে। অ্যাডমিন কোনো ঘরের মান ঠিক করতে
-- চাইলে এখানে সমন্বয় সংরক্ষণ হয়: থানার আসল ডেটা বদলায় না, সমন্বয় করা ঘর আলাদাভাবে
-- চিহ্নিত থাকে, আর কে/কখন/কেন করলো — তার অডিট থাকে (activity_log)।
-- সমন্বয় প্রয়োগের নিয়ম: যোগফলের উপর সমন্বয় বসিয়ে তারপর অটো মোট ও বৃদ্ধি/হার
-- পুনরায় হিসাব হয় (অ্যাপে applyCityAdjustments → finalizeAggregatedValues)।

create table if not exists public.city_adjustments (
  id uuid primary key default gen_random_uuid(),
  period_kind text not null check (period_kind in ('monthly', 'half_yearly', 'annual')),
  year integer not null,
  month_from integer not null check (month_from between 1 and 12),
  month_to integer not null check (month_to between 1 and 12),
  field_key text not null,
  value_text text,
  value_num numeric,
  value_pair_m numeric,
  value_pair_f numeric,
  reason text not null default '',
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (period_kind, year, month_from, month_to, field_key)
);

alter table public.city_adjustments enable row level security;
revoke all on table public.city_adjustments from anon, authenticated;

-- --- সমন্বয় পড়া (শুধু অ্যাডমিন; অন্যরা খালি তালিকা পায়) ---
create or replace function public.get_city_adjustments(p_kind text, p_year integer, p_from integer, p_to integer)
returns table (field_key text, value_text text, value_num numeric, value_pair_m numeric, value_pair_f numeric, reason text, created_by uuid, created_at timestamptz)
language sql
security definer
stable
set search_path = public
as $$
  select a.field_key, a.value_text, a.value_num, a.value_pair_m, a.value_pair_f, a.reason, a.created_by, a.created_at
  from public.city_adjustments a
  where a.period_kind = p_kind and a.year = p_year and a.month_from = p_from and a.month_to = p_to
    and public.is_admin()
  order by a.field_key;
$$;

-- --- সমন্বয় সংরক্ষণ/আপডেট (শুধু অ্যাডমিন) ---
create or replace function public.save_city_adjustment(
  p_kind text, p_year integer, p_from integer, p_to integer,
  p_field_key text, p_value_text text, p_value_num numeric, p_value_pair_m numeric, p_value_pair_f numeric, p_reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if not public.is_admin() then
    raise exception 'শুধু অ্যাডমিন মহানগরী রিপোর্টে সমন্বয় করতে পারে।';
  end if;
  if p_kind not in ('monthly', 'half_yearly', 'annual') then
    raise exception 'সময়কাল ভুল।';
  end if;
  insert into public.city_adjustments (period_kind, year, month_from, month_to, field_key, value_text, value_num, value_pair_m, value_pair_f, reason, created_by, updated_at)
  values (p_kind, p_year, p_from, p_to, p_field_key, p_value_text, p_value_num, p_value_pair_m, p_value_pair_f, nullif(p_reason, ''), v_me, now())
  on conflict (period_kind, year, month_from, month_to, field_key) do update
    set value_text = excluded.value_text,
        value_num = excluded.value_num,
        value_pair_m = excluded.value_pair_m,
        value_pair_f = excluded.value_pair_f,
        reason = excluded.reason,
        created_by = excluded.created_by,
        updated_at = now();
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', v_me::text, 'city_adjusted', 'মহানগরী সমন্বয়: ' || p_kind || ' ' || p_year || ' (' || p_from || '–' || p_to || ') — ' || p_field_key);
end;
$$;

-- --- সমন্বয় বাতিল (শুধু অ্যাডমিন; বাতিল করলে আবার থানার যোগফল দেখাবে) ---
create or replace function public.delete_city_adjustment(p_kind text, p_year integer, p_from integer, p_to integer, p_field_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if not public.is_admin() then
    raise exception 'শুধু অ্যাডমিন মহানগরী রিপোর্টের সমন্বয় বাতিল করতে পারে।';
  end if;
  delete from public.city_adjustments
  where period_kind = p_kind and year = p_year and month_from = p_from and month_to = p_to and field_key = p_field_key;
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', v_me::text, 'city_adjustment_removed', 'মহানগরী সমন্বয় বাতিল: ' || p_kind || ' ' || p_year || ' (' || p_from || '–' || p_to || ') — ' || p_field_key);
end;
$$;

grant execute on function public.get_city_adjustments(text, integer, integer, integer) to authenticated;
grant execute on function public.save_city_adjustment(text, integer, integer, integer, text, text, numeric, numeric, numeric, text) to authenticated;
grant execute on function public.delete_city_adjustment(text, integer, integer, integer, text) to authenticated;
