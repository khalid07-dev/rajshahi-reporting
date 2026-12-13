-- 001_core.sql — রাজশাহী মহানগরী রিপোর্টিং সিস্টেম: মূল টেবিল, রোল ও RLS।
-- আলাদা Supabase প্রজেক্ট (rajshahi-reporting)। RLS: anon কিছুই পড়তে পারবে না।

create extension if not exists pgcrypto;

-- --- অ্যাডমিন রোল (Supabase Auth ব্যবহারকারী) ---
-- সতর্কতা: এই টেবিলটি হেল্পার ফাংশনের (is_admin/is_super_admin) আগে তৈরি করতে হবে,
-- কারণ LANGUAGE SQL ফাংশন তৈরির সময় PostgreSQL রেফার করা টেবিল যাচাই করে।
create table if not exists public.user_roles (
  user_id uuid primary key,
  role text not null check (role in ('super_admin', 'admin')),
  created_at timestamptz not null default now()
);

-- --- রোল যাচাইয়ের হেল্পার (SECURITY DEFINER; RLS পলিসি থেকে ডাকা হয়) ---
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('super_admin', 'admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'super_admin'
  );
$$;

-- --- ১৭ থানা/ইউনিট (কোড = সিরিয়াল নম্বর) ---
create table if not exists public.thanas (
  code text primary key check (code ~ '^[0-9]{2}$'),
  name text not null,
  amir_name text,
  population integer check (population is null or population >= 0),
  target_annual integer check (target_annual is null or target_annual >= 0),
  target_half_yearly integer check (target_half_yearly is null or target_half_yearly >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- --- থানা লগইন অ্যাকাউন্ট (bcrypt হ্যাশ; প্লেইন পাসওয়ার্ড কখনো সংরক্ষণ নয়) ---
create table if not exists public.thana_accounts (
  thana_code text primary key references public.thanas (code) on delete cascade,
  password_hash text not null,
  must_change_password boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

-- --- থানা সেশন (২৪ ঘণ্টা মেয়াদি টোকেন) ---
create table if not exists public.thana_sessions (
  token text primary key,
  thana_code text not null references public.thanas (code) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_thana_sessions_code on public.thana_sessions (thana_code);
create index if not exists idx_thana_sessions_exp on public.thana_sessions (expires_at);

-- --- রিপোর্ট (এক থানা, এক মাসে একটাই) ---
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  thana_code text not null references public.thanas (code) on delete cascade,
  year integer not null check (year between 2000 and 2100),
  month integer not null check (month between 1 and 12),
  period_type text not null default 'monthly' check (period_type in ('monthly', 'half_yearly', 'annual')),
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'under_review', 'needs_revision', 'approved')),
  period_label text,
  amir_name text,
  population integer check (population is null or population >= 0),
  target_annual integer check (target_annual is null or target_annual >= 0),
  target_half_yearly integer check (target_half_yearly is null or target_half_yearly >= 0),
  amir_comment text,
  signature_name text,
  signature_date date,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (thana_code, year, month)
);
create index if not exists idx_reports_period on public.reports (year, month, status);
create index if not exists idx_reports_thana on public.reports (thana_code, year, month);

-- --- রিপোর্টের প্রতিটি ঘর (নরমালাইজড; অটো ঘর সংরক্ষণ হয় না) ---
create table if not exists public.report_values (
  report_id uuid not null references public.reports (id) on delete cascade,
  field_key text not null,
  value_text text,
  value_num numeric,
  value_pair_m numeric,
  value_pair_f numeric,
  primary key (report_id, field_key)
);
create index if not exists idx_report_values_field on public.report_values (field_key);

-- --- যাচাই/অনুমোদন/ফেরতের ইতিহাস ---
create table if not exists public.report_reviews (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  reviewer_id uuid,
  reviewer_role text,
  action text not null check (action in ('submitted', 'resubmitted', 'under_review', 'approved', 'returned', 'comment')),
  comment text,
  created_at timestamptz not null default now()
);
create index if not exists idx_reviews_report on public.report_reviews (report_id, created_at desc);

-- --- ঘরভিত্তিক মন্তব্য ---
create table if not exists public.field_comments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  field_key text not null,
  reviewer_id uuid,
  comment text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_field_comments_report on public.field_comments (report_id, created_at desc);

-- --- পাসওয়ার্ড জেনারেটের অডিট (পাসওয়ার্ডের মান লগে নয়) ---
create table if not exists public.password_audit (
  id uuid primary key default gen_random_uuid(),
  thana_code text references public.thanas (code) on delete set null,
  generated_by uuid,
  generated_at timestamptz not null default now(),
  scope text not null default 'single' check (scope in ('single', 'all'))
);

-- --- অ্যাক্টিভিটি লগ ---
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_type text not null check (actor_type in ('thana', 'admin', 'system')),
  actor_id text,
  action text not null,
  report_id uuid references public.reports (id) on delete set null,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists idx_activity_created on public.activity_log (created_at desc);

-- ================= RLS =================
alter table public.thanas enable row level security;
alter table public.thana_accounts enable row level security;
alter table public.thana_sessions enable row level security;
alter table public.user_roles enable row level security;
alter table public.reports enable row level security;
alter table public.report_values enable row level security;
alter table public.report_reviews enable row level security;
alter table public.field_comments enable row level security;
alter table public.password_audit enable row level security;
alter table public.activity_log enable row level security;

-- thanas: অ্যাডমিন পড়তে ও সম্পাদনা করতে পারবে
create policy thanas_admin_select on public.thanas for select to authenticated using (public.is_admin());
create policy thanas_admin_update on public.thanas for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- reports / report_values: অ্যাডমিন পড়তে পারবে; স্ট্যাটাস বদল অ্যাডমিন করবে
create policy reports_admin_select on public.reports for select to authenticated using (public.is_admin());
create policy reports_admin_update on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy values_admin_select on public.report_values for select to authenticated using (public.is_admin());

-- reviews / field_comments: অ্যাডমিন পড়া/লেখা/আপডেট
create policy reviews_admin_all on public.report_reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy fcomments_admin_all on public.field_comments for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- audit / activity: অ্যাডমিন শুধু পড়বে
create policy paudit_admin_select on public.password_audit for select to authenticated using (public.is_admin());
create policy activity_admin_select on public.activity_log for select to authenticated using (public.is_admin());

-- thana_accounts / thana_sessions / user_roles: সরাসরি কোনো অ্যাক্সেস নয় (শুধু RPC)
-- (কোনো পলিসি নেই = সব ব্লক)

-- ================= GRANTS =================
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;
