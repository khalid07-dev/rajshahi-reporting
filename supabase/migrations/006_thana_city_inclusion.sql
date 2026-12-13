-- 006_thana_city_inclusion.sql — থানার জন্য মহানগরী অন্তর্ভুক্তির অবস্থা।
-- city_report_range শুধু অ্যাডমিন (authenticated) চালাতে পারে; থানা (anon + টোকেন)
-- ওটা ডাকলে permission error আসত, ফলে থানার মহানগরী পাতায় নিজের অন্তর্ভুক্তিও
-- দেখা যেত না। এই RPC থানাকে শুধু নিজের থানার অনুমোদিত মাসগুলো দেয় —
-- অন্য থানার কোনো সংখ্যা বা অবস্থা এখান থেকে জানা যায় না।

create or replace function public.thana_city_inclusion(p_token text, p_year integer, p_from integer, p_to integer)
returns table (month integer)
language sql
security definer
stable
set search_path = public
as $$
  select r.month
  from public.reports r
  where r.thana_code = public.thana_code_for_token(p_token)
    and r.status = 'approved'
    and r.year = p_year
    and r.month between p_from and p_to
  order by r.month;
$$;

grant execute on function public.thana_city_inclusion(text, integer, integer, integer) to anon, authenticated;
