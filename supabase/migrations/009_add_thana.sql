-- 009_add_thana.sql — সেটিংস থেকে নতুন থানা যোগ + থানা তালিকা RPC।
-- পাসওয়ার্ডের হ্যাশ সবসময় ডেটাবেজের ভেতরে crypt()/gen_salt('bf') দিয়ে তৈরি হয়
-- (বাইরের $2b$ হ্যাশ pgcrypto যাচাই করতে পারে না — 2026-12-14-এর স্থায়ী নিয়ম)।

-- থানার নাম/কোড তালিকা (লগইন পেজের ড্রপডাউন ও মহানগরী অন্তর্ভুক্তির জন্য;
-- নামগুলো এমনিতেই অ্যাপে প্রকাশ্য, কোনো গোপন তথ্য এখানে নেই)
create or replace function public.list_thanas()
returns table (code text, name text)
language sql
security definer
stable
set search_path = public
as $$
  select t.code, t.name from public.thanas t where t.is_active order by t.code;
$$;

-- নতুন থানা যোগ (শুধু সুপার অ্যাডমিন)। কোড পরের সিরিয়াল নম্বর।
-- পাসওয়ার্ড না দিলে ১০ অক্ষরের পাসওয়ার্ড তৈরি করে ফেরত দেওয়া হয় (একবারই দেখা যাবে);
-- নিজে দিলে কমপক্ষে ১০ অক্ষর হতে হবে।
create or replace function public.admin_add_thana(
  p_name text,
  p_amir_name text default null,
  p_population integer default null,
  p_target_annual integer default null,
  p_target_half_yearly integer default null,
  p_password text default null
)
returns table (ok boolean, code text, password text, message text)
language plpgsql
security definer
set search_path = public, extensions
as $$
#variable_conflict use_column
declare
  v_me uuid := auth.uid();
  v_code text;
  v_pass text;
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  i integer;
begin
  if not public.is_super_admin() then
    return query select false, null::text, null::text, 'শুধু সুপার অ্যাডমিন নতুন থানা যোগ করতে পারে।';
    return;
  end if;
  if p_name is null or btrim(p_name) = '' then
    return query select false, null::text, null::text, 'থানার নাম দিন।';
    return;
  end if;
  if exists (select 1 from public.thanas t where lower(btrim(t.name)) = lower(btrim(p_name))) then
    return query select false, null::text, null::text, 'এই নামে থানা আগেই আছে।';
    return;
  end if;
  if p_password is not null and btrim(p_password) <> '' and char_length(p_password) < 10 then
    return query select false, null::text, null::text, 'পাসওয়ার্ড কমপক্ষে ১০ অক্ষরের হতে হবে।';
    return;
  end if;
  if coalesce(p_population, 0) < 0 or coalesce(p_target_annual, 0) < 0
     or coalesce(p_target_half_yearly, 0) < 0 then
    return query select false, null::text, null::text, 'সংখ্যা ঋণাত্মক হতে পারবে না।';
    return;
  end if;

  select lpad((coalesce(max(t.code::integer), 0) + 1)::text, 2, '0')
    into v_code from public.thanas t;
  if v_code::integer > 99 then
    return query select false, null::text, null::text, 'থানার কোডের সীমা শেষ।';
    return;
  end if;

  if p_password is not null and btrim(p_password) <> '' then
    v_pass := p_password;
  else
    v_pass := '';
    for i in 1..10 loop
      v_pass := v_pass || substr(v_chars, 1 + floor(random() * char_length(v_chars))::integer, 1);
    end loop;
  end if;

  insert into public.thanas (code, name, amir_name, population, target_annual, target_half_yearly)
  values (
    v_code,
    btrim(p_name),
    nullif(btrim(coalesce(p_amir_name, '')), ''),
    p_population,
    p_target_annual,
    p_target_half_yearly
  );
  insert into public.thana_accounts (thana_code, password_hash, must_change_password, updated_at, updated_by)
  values (v_code, crypt(v_pass, gen_salt('bf', 10)), true, now(), v_me);
  insert into public.password_audit (thana_code, generated_by, scope)
  values (v_code, v_me, 'single');
  insert into public.activity_log (actor_type, actor_id, action, detail)
  values ('admin', v_me::text, 'thana_added',
          'নতুন থানা যোগ করা হয়েছে: ' || v_code || ' ' || btrim(p_name));

  return query select true, v_code,
    case when p_password is not null and btrim(p_password) <> '' then null::text else v_pass end,
    ''::text;
end;
$$;

revoke execute on function public.list_thanas() from public;
revoke execute on function public.admin_add_thana(text, text, integer, integer, integer, text) from public, anon;
grant execute on function public.list_thanas() to anon, authenticated;
grant execute on function public.admin_add_thana(text, text, integer, integer, integer, text) to authenticated;
