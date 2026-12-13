-- 004_disable_thana_password_change.sql — থানা নিজে পাসওয়ার্ড বদলাতে পারবে না।
-- ব্যবহারকারীর সিদ্ধান্ত (২০২৬-১২-১৩): থানার প্রোফাইলে পাসওয়ার্ড বদলানোর কোনো অপশন
-- থাকবে না; নতুন পাসওয়ার্ড শুধু সুপার অ্যাডমিন জেনারেট করে দেবে।
-- thana_change_password RPC-টি তাই সবসময় প্রত্যাখ্যান করে; সরাসরি API কলেও যেন
-- পাসওয়ার্ড বদলানো না যায়, সেজন্য execute অনুমতিও তুলে নেওয়া হলো।

create or replace function public.thana_change_password(p_token text, p_old_password text, p_new_password text)
returns table (ok boolean, message text)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query select false, 'থানা নিজে পাসওয়ার্ড বদলাতে পারবে না — নতুন পাসওয়ার্ডের জন্য সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।';
end;
$$;

revoke execute on function public.thana_change_password(text, text, text) from anon, authenticated;
