alter table public.profiles
  add column if not exists email text;

update public.profiles as profiles
set email = users.email
from auth.users as users
where profiles.id = users.id
  and profiles.email is distinct from users.email;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'user')
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

create or replace function public.set_user_role(
  target_user_id uuid,
  target_role text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin_count integer;
begin
  if not public.is_admin() then
    raise exception 'Only administrators can assign roles'
      using errcode = '42501';
  end if;

  if target_user_id is null then
    raise exception 'A target user is required';
  end if;

  if target_role is null or target_role not in ('user', 'admin') then
    raise exception 'Role must be either user or admin';
  end if;

  if target_user_id = auth.uid() and target_role = 'user' then
    select count(*)
    into admin_count
    from public.profiles
    where role = 'admin';

    if admin_count <= 1 then
      raise exception 'Cannot remove the final administrator';
    end if;
  end if;

  update public.profiles
  set role = target_role
  where id = target_user_id;

  if not found then
    raise exception 'Target user profile was not found';
  end if;
end;
$$;

revoke all on function public.set_user_role(uuid, text) from public, anon;
grant execute on function public.set_user_role(uuid, text) to authenticated;
