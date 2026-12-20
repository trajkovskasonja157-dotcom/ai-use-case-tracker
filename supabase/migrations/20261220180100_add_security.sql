-- Migration 2 of 3: permissions, RLS policies, protective triggers,
-- and automatic profile creation.

begin;

-- 1. Private schema ----------------------------------------------------------
-- It is not exposed through the Supabase API, so the browser cannot call
-- these functions directly. Do not add it to the exposed schemas.

create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 2. Role check --------------------------------------------------------------
-- SECURITY DEFINER reads profiles without applying its RLS policies. Without
-- it, the profiles policy would call itself in an endless loop.

create function private.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'manager'
  );
$$;

revoke all on function private.is_manager() from public;
grant execute on function private.is_manager() to authenticated;

-- 3. Automatic profile at sign-up --------------------------------------------
-- Any role sent by the browser is ignored: every new account is an employee.
-- An error here cancels the whole sign-up, so no account exists without a profile.

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_full_name text := btrim(new.raw_user_meta_data ->> 'full_name');
  new_department_id uuid;
begin
  if new_full_name is null or new_full_name !~ '\S' then
    raise exception 'Full name is required.' using errcode = '23514';
  end if;

  select id into new_department_id
  from public.departments
  where id::text = new.raw_user_meta_data ->> 'department_id';

  if new_department_id is null then
    raise exception 'A valid department is required.' using errcode = '23514';
  end if;

  insert into public.profiles (id, full_name, department_id, role)
  values (new.id, new_full_name, new_department_id, 'employee');

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

-- 4. Use case protection -----------------------------------------------------
-- RLS decides which rows a user can change. This trigger decides which columns.
-- It must stay SECURITY INVOKER, so that current_user is the real caller.

create function private.protect_use_case()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  review_columns constant text[] := array['status', 'manager_comment', 'updated_at'];
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
  end if;

  -- Trusted administration: the Supabase dashboard and sample data scripts.
  -- Every other database role must follow the rules below.
  if current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.created_at := now();
    new.updated_at := now();

    if new.status is distinct from 'Idea' then
      raise exception 'A new use case must start with status Idea.'
        using errcode = '42501';
    end if;

    if new.manager_comment is not null and not private.is_manager() then
      raise exception 'Only managers can add a manager comment.'
        using errcode = '42501';
    end if;

    return new;
  end if;

  if new.id is distinct from old.id
    or new.user_id is distinct from old.user_id
    or new.created_at is distinct from old.created_at then
    raise exception 'The ID, owner, and creation date of a use case cannot be changed.'
      using errcode = '42501';
  end if;

  if (new.status is distinct from old.status
      or new.manager_comment is distinct from old.manager_comment)
    and not private.is_manager() then
    raise exception 'Only managers can change the status or manager comment.'
      using errcode = '42501';
  end if;

  -- Comparing whole rows also protects any column added in the future.
  if old.user_id is distinct from auth.uid()
    and (to_jsonb(new) - review_columns) is distinct from (to_jsonb(old) - review_columns) then
    raise exception 'Only the status and manager comment can be changed on another user''s use case.'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_use_case() from public;

create trigger protect_use_case
before insert or update on public.use_cases
for each row execute function private.protect_use_case();

-- 5. Table permissions -------------------------------------------------------
-- Remove the defaults first, then allow only what the app needs.
-- Profiles are read-only for the app, so nobody can change their own role.

revoke all on public.departments, public.profiles, public.use_cases
  from public, anon, authenticated;

grant select (id, name) on public.departments to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;

-- 6. RLS policies ------------------------------------------------------------
-- "(select ...)" runs each check once per query instead of once per row.

create policy "Anyone can read departments"
on public.departments for select
to anon, authenticated
using (true);

create policy "Users read their own profile and managers read all"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or (select private.is_manager()));

create policy "Users read their own use cases and managers read all"
on public.use_cases for select
to authenticated
using (user_id = (select auth.uid()) or (select private.is_manager()));

create policy "Users create their own use cases"
on public.use_cases for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy "Users update their own use cases and managers review all"
on public.use_cases for update
to authenticated
using (user_id = (select auth.uid()) or (select private.is_manager()))
with check (user_id = (select auth.uid()) or (select private.is_manager()));

create policy "Users delete their own use cases"
on public.use_cases for delete
to authenticated
using (user_id = (select auth.uid()));

commit;
