-- 010_fix_admin_list_roles.sql — OUT ভ্যারিয়েবল (user_id/email/role) কলামের সাথে
-- সংঘর্ষে admin_list_roles রানটাইমে ব্যর্থ হচ্ছিল (সেটিংসে অ্যাডমিন তালিকা আসছিল না)।
create or replace function public.admin_list_roles()
returns table (user_id uuid, email text, role text)
language plpgsql
security definer
stable
set search_path = public
as $$
#variable_conflict use_column
begin
  if not public.is_super_admin() then
    raise exception 'শুধু সুপার অ্যাডমিন অ্যাডমিন তালিকা দেখতে পারে।';
  end if;
  return query
    select ur.user_id, u.email::text, ur.role
    from public.user_roles ur
    join auth.users u on u.id = ur.user_id
    order by ur.role, u.email;
end;
$$;

revoke execute on function public.admin_list_roles() from public, anon;
grant execute on function public.admin_list_roles() to authenticated;
