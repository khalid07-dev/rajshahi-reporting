-- grant_super_admin.sql — প্রথম সুপার অ্যাডমিনকে রোল দেওয়ার সহায়ক SQL।
-- ব্যবহার: Supabase Dashboard → SQL Editor-এ চালান।
-- প্রথমে Dashboard → Authentication-এ সুপার অ্যাডমিনের ইমেইল+পাসওয়ার্ড দিয়ে
-- একটি ব্যবহারকারী তৈরি করুন, তারপর নিচের ইমেইলটি বদলে এই ফাইলটি চালান।
-- (অ্যাপের ব্যবহারকারী ব্যবস্থাপনা পেজ থেকেও পরে রোল দেওয়া যায়।)

do $$
declare
  v_email text := 'superadmin@example.com'; -- <-- এখানে আসল ইমেইল বসান
  v_uid uuid;
begin
  select id into v_uid from auth.users where lower(email) = lower(v_email) limit 1;
  if v_uid is null then
    raise exception 'এই ইমেইলে কোনো Auth ব্যবহারকারী নেই: %', v_email;
  end if;
  insert into public.user_roles (user_id, role)
  values (v_uid, 'super_admin')
  on conflict (user_id) do update set role = 'super_admin';
  raise notice 'সুপার অ্যাডমিন রোল দেওয়া হয়েছে: %', v_email;
end $$;
