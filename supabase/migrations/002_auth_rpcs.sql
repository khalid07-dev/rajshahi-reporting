-- 002_auth_rpcs.sql — লগইন, সেশন, পাসওয়ার্ড ও রোল ব্যবস্থাপনার RPC।
-- সব SECURITY DEFINER; থানার কাজ টোকেন দিয়ে যাচাই হয়, অ্যাডমিনের কাজ
-- Supabase Auth (auth.uid) + user_roles দিয়ে যাচাই হয়।

-- --- নিজের রোল জানা (অ্যাডমিন লগইনের পর) ---
create or replace function public.my_roles()
returns table (role text)
language sql
security definer
stable
set search_path = public
as $$
  select r.role from public.user_roles r where r.user_id = auth.uid();
$$;

-- --- অ্যাক্টিভিটি লগ (anon থেকেও ডাকা যায় — লগইন-ব্যর্থতার জন্য) ---
create or replace function public.log_activity(
  p_actor_type text, p_actor_id text, p_action text, p_report_id uuid, p_detail text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.activity_log (actor_type, actor_id, action, report_id, detail)
  values (p_actor_type, p_actor_id, p_action, p_report_id, p_detail);
end;
$$;

-- --- থানা সেশন যাচাই (অভ্যন্তরীণ) ---
create or replace function public.thana_code_for_token(p_token text)
returns text
language sql
security definer
stable
set search_path = public
as $$
  select s.thana_code from public.thana_sessions s
  where s.token = p_token and s.expires_at > now()
  limit 1;
$$;

-- --- থানা লগইন: কোড + পাসওয়ার্ড ---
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
begin
  select a.password_hash, a.must_change_password, t.is_active
    into v_hash, v_must, v_active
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
  if crypt(p_password, v_hash) <> v_hash then
    return query select false, null::text, false, 'থানা কোড বা পাসওয়ার্ড ভুল।';
    return;
  end if;

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.thana_sessions (token, thana_code, expires_at)
  values (v_token, p_code, now() + interval '24 hours');

  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('thana', p_code, 'login', 'থানা লগইন করেছে');

  return query select true, v_token, v_must, '';
end;
$$;

-- --- থানা সেশন বৈধ কি না ---
create or replace function public.validate_thana_session(p_token text)
returns table (valid boolean, must_change_password boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_must boolean;
begin
  select s.thana_code into v_code
  from public.thana_sessions s
  where s.token = p_token and s.expires_at > now()
  limit 1;
  if v_code is null then
    return query select false, false;
    return;
  end if;
  select a.must_change_password into v_must
  from public.thana_accounts a where a.thana_code = v_code;
  return query select true, coalesce(v_must, false);
end;
$$;

-- --- থানা নিজের পাসওয়ার্ড বদলানো ---
create or replace function public.thana_change_password(p_token text, p_old_password text, p_new_password text)
returns table (ok boolean, message text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text;
  v_hash text;
begin
  v_code := public.thana_code_for_token(p_token);
  if v_code is null then
    return query select false, 'সেশন শেষ হয়ে গেছে — আবার লগইন করুন।';
    return;
  end if;
  if char_length(p_new_password) < 6 then
    return query select false, 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
    return;
  end if;
  select a.password_hash into v_hash from public.thana_accounts a where a.thana_code = v_code;
  if v_hash is null or crypt(p_old_password, v_hash) <> v_hash then
    return query select false, 'বর্তমান পাসওয়ার্ড ভুল।';
    return;
  end if;
  update public.thana_accounts
  set password_hash = crypt(p_new_password, gen_salt('bf')),
      must_change_password = false,
      updated_at = now()
  where thana_code = v_code;
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('thana', v_code, 'password_changed', 'থানা নিজের পাসওয়ার্ড বদলেছে');
  return query select true, '';
end;
$$;

-- --- সুপার অ্যাডমিন: থানার নতুন পাসওয়ার্ড জেনারেট (একক বা সব) ---
create or replace function public.admin_generate_thana_password(p_code text, p_plain text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_me uuid := auth.uid();
  t record;
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন পাসওয়ার্ড জেনারেট করতে পারে।';
  end if;
  if char_length(p_plain) < 6 then
    raise exception 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  end if;

  if p_code is null then
    for t in select code from public.thanas where is_active loop
      insert into public.thana_accounts (thana_code, password_hash, must_change_password, updated_at, updated_by)
      values (t.code, crypt(p_plain, gen_salt('bf')), true, now(), v_me)
      on conflict (thana_code) do update
        set password_hash = excluded.password_hash,
            must_change_password = true,
            updated_at = now(),
            updated_by = excluded.updated_by;
      insert into public.password_audit (thana_code, generated_by, scope)
      values (t.code, v_me, 'all');
    end loop;
    insert into public.activity_log (actor_type, actor_id, action, detail)
    values ('admin', v_me::text, 'password_generated_all', 'সব থানার পাসওয়ার্ড জেনারেট করা হয়েছে');
  else
    insert into public.thana_accounts (thana_code, password_hash, must_change_password, updated_at, updated_by)
    values (p_code, crypt(p_plain, gen_salt('bf')), true, now(), v_me)
    on conflict (thana_code) do update
      set password_hash = excluded.password_hash,
          must_change_password = true,
          updated_at = now(),
          updated_by = excluded.updated_by;
    insert into public.password_audit (thana_code, generated_by, scope)
    values (p_code, v_me, 'single');
    insert into public.activity_log (actor_type, actor_id, action, detail)
    values ('admin', v_me::text, 'password_generated', 'থানা ' || p_code || '-এর পাসওয়ার্ড জেনারেট করা হয়েছে');
  end if;
end;
$$;

-- --- সুপার অ্যাডমিন: অ্যাডমিন তালিকা ---
create or replace function public.admin_list_roles()
returns table (user_id uuid, email text, role text)
language sql
security definer
stable
set search_path = public
as $$
  select ur.user_id, u.email, ur.role
  from public.user_roles ur
  join auth.users u on u.id = ur.user_id
  order by ur.role, u.email;
$$;

-- --- সুপার অ্যাডমিন: ইমেইলে রোল দেওয়া ---
create or replace function public.admin_set_role(p_email text, p_role text)
returns table (ok boolean, message text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
begin
  if not public.is_super_admin() then
    return query select false, 'শুধু সুপার অ্যাডমিন রোল দিতে পারে।';
    return;
  end if;
  if p_role not in ('super_admin', 'admin') then
    return query select false, 'রোল ভুল।';
    return;
  end if;
  select u.id into v_uid from auth.users u where lower(u.email) = lower(p_email) limit 1;
  if v_uid is null then
    return query select false, 'এই ইমেইলে কোনো অ্যাকাউন্ট নেই — প্রথমে Supabase Auth-এ অ্যাকাউন্ট তৈরি করুন।';
    return;
  end if;
  insert into public.user_roles (user_id, role)
  values (v_uid, p_role)
  on conflict (user_id) do update set role = excluded.role;
  return query select true, '';
end;
$$;

-- --- সুপার অ্যাডমিন: রোল তুলে নেওয়া ---
create or replace function public.admin_remove_role(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন রোল তুলতে পারে।';
  end if;
  select u.id into v_uid from auth.users u where lower(u.email) = lower(p_email) limit 1;
  if v_uid is not null then
    delete from public.user_roles where user_id = v_uid;
  end if;
end;
$$;

grant execute on function public.my_roles() to anon, authenticated;
grant execute on function public.log_activity(text, text, text, uuid, text) to anon, authenticated;
grant execute on function public.thana_code_for_token(text) to anon, authenticated;
grant execute on function public.verify_thana_login(text, text) to anon, authenticated;
grant execute on function public.validate_thana_session(text) to anon, authenticated;
grant execute on function public.thana_change_password(text, text, text) to anon, authenticated;
grant execute on function public.admin_generate_thana_password(text, text) to authenticated;
grant execute on function public.admin_list_roles() to authenticated;
grant execute on function public.admin_set_role(text, text) to authenticated;
grant execute on function public.admin_remove_role(text) to authenticated;
