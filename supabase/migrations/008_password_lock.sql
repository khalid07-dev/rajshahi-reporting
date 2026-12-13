-- 008_password_lock.sql — পাসওয়ার্ড স্থায়ী সমাধান (2026-12-14)।
-- মূল কারণ: বাইরে তৈরি $2b$ bcrypt হ্যাশ pgcrypto crypt() যাচাই করতে পারে না।
-- স্থায়ী নিয়ম: হ্যাশ সবসময় ডেটাবেজের ভেতরে crypt()/gen_salt('bf') দিয়ে তৈরি হবে
-- (admin_generate_thana_password ইতিমধ্যে তাই করে)।
-- লক নিয়ম: ৩ বার ভুল পাসওয়ার্ড → অ্যাকাউন্ট লক; অ্যাডমিন আনলক না করলে খুলবে না।

alter table public.thana_accounts
  add column if not exists locked boolean not null default false;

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
  v_locked boolean;
begin
  select a.password_hash, a.must_change_password, t.is_active, a.failed_attempts, a.locked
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
  if v_locked then
    return query select false, null::text, false,
      '৩ বার ভুল পাসওয়ার্ড দেওয়ায় অ্যাকাউন্ট লক হয়ে গেছে। মহানগরী অ্যাডমিনের সাথে যোগাযোগ করুন।';
    return;
  end if;
  if crypt(p_password, v_hash) <> v_hash then
    v_failed := coalesce(v_failed, 0) + 1;
    update public.thana_accounts
    set failed_attempts = v_failed,
        locked = (v_failed >= 3)
    where thana_code = p_code;
    insert into public.activity_log (actor_type, actor_id, action, detail)
    values ('thana', p_code, 'login_failed',
            case when v_failed >= 3 then '৩ বার ভুল পাসওয়ার্ড — অ্যাকাউন্ট লক' else 'ভুল পাসওয়ার্ড' end);
    if v_failed >= 3 then
      return query select false, null::text, false,
        '৩ বার ভুল পাসওয়ার্ড দেওয়ায় অ্যাকাউন্ট লক হয়ে গেছে। মহানগরী অ্যাডমিনের সাথে যোগাযোগ করুন।';
    else
      return query select false, null::text, false, 'থানা কোড বা পাসওয়ার্ড ভুল।';
    end if;
    return;
  end if;

  update public.thana_accounts
  set failed_attempts = 0, locked = false, locked_until = null
  where thana_code = p_code;

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into public.thana_sessions (token, thana_code, expires_at)
  values (v_token, p_code, now() + interval '24 hours');

  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('thana', p_code, 'login', 'থানা লগইন করেছে');

  return query select true, v_token, v_must, '';
end;
$$;

-- --- অ্যাডমিন: থানা অ্যাকাউন্টের লক অবস্থা ---
create or replace function public.admin_list_thana_accounts()
returns table (thana_code text, locked boolean, failed_attempts integer, must_change_password boolean, updated_at timestamptz)
language plpgsql
security definer
stable
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'শুধু অ্যাডমিন এই তথ্য দেখতে পারে।';
  end if;
  return query
    select a.thana_code, a.locked, a.failed_attempts, a.must_change_password, a.updated_at
    from public.thana_accounts a
    order by a.thana_code;
end;
$$;

-- --- অ্যাডমিন: লক খোলা ---
create or replace function public.admin_unlock_thana(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'শুধু অ্যাডমিন লক খুলতে পারে।';
  end if;
  update public.thana_accounts
  set locked = false, failed_attempts = 0, locked_until = null, updated_at = now()
  where thana_code = p_code;
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', auth.uid()::text, 'thana_unlocked', 'থানা ' || p_code || '-এর লক খোলা হয়েছে');
end;
$$;

-- --- পাসওয়ার্ড জেনারেটে লকও খুলবে ---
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
        locked = false,
        locked_until = null,
        updated_at = now(),
        updated_by = excluded.updated_by;
  insert into public.password_audit (thana_code, generated_by, scope)
  values (p_code, v_me, 'single');
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', v_me::text, 'password_generated', 'থানা ' || p_code || '-এর পাসওয়ার্ড জেনারেট করা হয়েছে');
end;
$$;

revoke execute on function public.admin_list_thana_accounts() from public, anon;
revoke execute on function public.admin_unlock_thana(text) from public, anon;
grant execute on function public.admin_list_thana_accounts() to authenticated;
grant execute on function public.admin_unlock_thana(text) to authenticated;
grant execute on function public.verify_thana_login(text, text) to anon, authenticated;
grant execute on function public.admin_generate_thana_password(text, text) to authenticated;
