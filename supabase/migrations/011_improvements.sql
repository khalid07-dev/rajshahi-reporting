-- 011_improvements.sql — নোটিফিকেশন, জমার শেষ তারিখ, পরিকল্পনা।
-- নোটিফিকেশন: রিপোর্টের অবস্থা বদলালেই ট্রিগার থেকে তৈরি হয়।
--   জমা/পুনরায় জমা → সব অ্যাডমিন; অনুমোদন/ফেরত → ঐ থানা।

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('admin', 'thana')),
  thana_code text references public.thanas (code) on delete cascade,
  title text not null,
  body text,
  report_id uuid references public.reports (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_audience on public.notifications (audience, thana_code, created_at desc);

create table if not exists public.notification_reads (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  reader_key text not null, -- অ্যাডমিনের auth uid অথবা 'thana:<code>'
  read_at timestamptz not null default now(),
  primary key (notification_id, reader_key)
);

alter table public.notifications enable row level security;
alter table public.notification_reads enable row level security;
-- সরাসরি টেবিল অ্যাক্সেস নেই; সব RPC দিয়ে।

create or replace function public.notify_report_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_thana text;
  v_period text;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;
  select t.name into v_thana from public.thanas t where t.code = new.thana_code;
  v_period := coalesce(new.period_label, new.month::text) || ' ' || new.year::text;
  if new.status = 'submitted' then
    insert into public.notifications (audience, thana_code, title, body, report_id)
    values ('admin', new.thana_code,
      'নতুন রিপোর্ট জমা হয়েছে',
      coalesce(v_thana, new.thana_code) || ' — ' || v_period || ' রিপোর্ট যাচাইয়ের অপেক্ষায়।',
      new.id);
    insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
    values ('thana', new.thana_code, 'report_submitted', new.id,
      coalesce(v_thana, new.thana_code) || ' ' || v_period || ' রিপোর্ট জমা দিয়েছে');
  elsif new.status = 'approved' then
    insert into public.notifications (audience, thana_code, title, body, report_id)
    values ('thana', new.thana_code,
      'রিপোর্ট অনুমোদিত হয়েছে',
      v_period || ' রিপোর্ট অনুমোদিত হয়ে মহানগরী রিপোর্টে অন্তর্ভুক্ত হয়েছে।',
      new.id);
    insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
    values ('admin', coalesce(auth.uid()::text, 'admin'), 'report_approved', new.id,
      coalesce(v_thana, new.thana_code) || ' ' || v_period || ' রিপোর্ট অনুমোদিত');
  elsif new.status = 'needs_revision' then
    insert into public.notifications (audience, thana_code, title, body, report_id)
    values ('thana', new.thana_code,
      'রিপোর্ট সংশোধনের জন্য ফেরত এসেছে',
      v_period || ' রিপোর্টে অ্যাডমিনের মন্তব্য আছে — সংশোধন করে আবার জমা দিন।',
      new.id);
    insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
    values ('admin', coalesce(auth.uid()::text, 'admin'), 'report_returned', new.id,
      coalesce(v_thana, new.thana_code) || ' ' || v_period || ' রিপোর্ট ফেরত পাঠানো হয়েছে');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_report_status on public.reports;
create trigger trg_notify_report_status
  after update of status on public.reports
  for each row execute function public.notify_report_status();

-- নোটিফিকেশন পড়া: অ্যাডমিন auth দিয়ে, থানা টোকেন দিয়ে।
create or replace function public.get_notifications(p_token text default null)
returns table (id uuid, title text, body text, report_id uuid, is_read boolean, created_at timestamptz)
language plpgsql
security definer
stable
set search_path = public
as $$
#variable_conflict use_column
declare
  v_code text;
  v_reader text;
begin
  if p_token is not null and p_token <> '' then
    v_code := public.thana_code_for_token(p_token);
    if v_code is null then
      return;
    end if;
    v_reader := 'thana:' || v_code;
    return query
      select n.id, n.title, n.body, n.report_id,
             exists (select 1 from public.notification_reads r
                     where r.notification_id = n.id and r.reader_key = v_reader),
             n.created_at
      from public.notifications n
      where n.audience = 'thana' and n.thana_code = v_code
      order by n.created_at desc
      limit 50;
  elsif public.is_admin() then
    v_reader := auth.uid()::text;
    return query
      select n.id, n.title, n.body, n.report_id,
             exists (select 1 from public.notification_reads r
                     where r.notification_id = n.id and r.reader_key = v_reader),
             n.created_at
      from public.notifications n
      where n.audience = 'admin'
      order by n.created_at desc
      limit 50;
  end if;
end;
$$;

create or replace function public.mark_notifications_read(p_token text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_reader text;
begin
  if p_token is not null and p_token <> '' then
    v_code := public.thana_code_for_token(p_token);
    if v_code is null then return; end if;
    v_reader := 'thana:' || v_code;
    insert into public.notification_reads (notification_id, reader_key)
    select n.id, v_reader from public.notifications n
    where n.audience = 'thana' and n.thana_code = v_code
    on conflict do nothing;
  elsif public.is_admin() then
    v_reader := auth.uid()::text;
    insert into public.notification_reads (notification_id, reader_key)
    select n.id, v_reader from public.notifications n
    where n.audience = 'admin'
    on conflict do nothing;
  end if;
end;
$$;

-- --- অ্যাপ সেটিংস (জমার শেষ তারিখ ইত্যাদি) ---
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.app_settings enable row level security;
drop policy if exists app_settings_admin_select on public.app_settings;
create policy app_settings_admin_select on public.app_settings
  for select to authenticated using (public.is_admin());
drop policy if exists app_settings_super_write on public.app_settings;
create policy app_settings_super_write on public.app_settings
  for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
grant select, insert, update, delete on public.app_settings to authenticated;

insert into public.app_settings (key, value)
values ('deadline_day', '10'::jsonb)
on conflict (key) do nothing;

-- থানাও শেষ তারিখ জানতে পারবে (শুধু এই মানটি)
create or replace function public.get_deadline_day()
returns integer
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select (value #>> '{}')::integer from public.app_settings where key = 'deadline_day'), 10);
$$;

-- --- পরিকল্পনা (মাসিক / ষান্মাসিক / বার্ষিক লক্ষ্যমাত্রা) ---
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  period_kind text not null check (period_kind in ('monthly', 'half_yearly', 'annual')),
  year integer not null check (year between 2000 and 2100),
  month_from integer not null check (month_from between 1 and 12),
  month_to integer not null check (month_to between 1 and 12),
  indicator_key text not null,
  indicator_label text not null,
  target_value numeric not null check (target_value >= 0),
  note text,
  created_by uuid,
  updated_at timestamptz not null default now(),
  unique (period_kind, year, month_from, indicator_key)
);
alter table public.plans enable row level security;
drop policy if exists plans_admin_all on public.plans;
create policy plans_admin_all on public.plans
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.plans to authenticated;

revoke execute on function public.get_notifications(text) from public;
revoke execute on function public.mark_notifications_read(text) from public;
revoke execute on function public.get_deadline_day() from public;
revoke execute on function public.notify_report_status() from public, anon, authenticated;
grant execute on function public.get_notifications(text) to anon, authenticated;
grant execute on function public.mark_notifications_read(text) to anon, authenticated;
grant execute on function public.get_deadline_day() to anon, authenticated;
