-- Database security tests. This is NOT a migration.
--
-- Run the whole file at once in the Supabase SQL Editor with the default
-- "postgres" role. Everything happens in one transaction that ends with
-- ROLLBACK, so no test data remains in the database.
--
-- The first row of the result is the summary. Failed tests are listed next.

begin;

-- 1. Helpers -------------------------------------------------------------------

do $$
begin
  if current_user <> 'postgres' then
    raise exception 'Run this script with the postgres role, not %.', current_user;
  end if;
end;
$$;

create temp table test_results (
  no integer generated always as identity,
  passed boolean not null,
  tested_as text not null,
  test text not null,
  expected text not null,
  actual text not null
) on commit drop;

-- Names such as {employee} in the tests below are replaced with these IDs.
create temp table test_ids (token text primary key, id uuid not null) on commit drop;

insert into test_ids (token, id)
values
  ('{employee}', gen_random_uuid()),
  ('{other_employee}', gen_random_uuid()),
  ('{manager}', gen_random_uuid()),
  ('{new_user}', gen_random_uuid()),
  ('{idea_case}', gen_random_uuid()),
  ('{in_use_case}', gen_random_uuid()),
  ('{other_case}', gen_random_uuid()),
  ('{manager_case}', gen_random_uuid()),
  ('{unknown}', gen_random_uuid());

insert into test_ids (token, id)
select '{marketing}', id from public.departments where name = 'Marketing'
union all
select '{finance}', id from public.departments where name = 'Finance';

create function pg_temp.fill_ids(p_sql text)
returns text
language plpgsql
as $$
declare
  item record;
begin
  for item in select token, id from pg_temp.test_ids loop
    p_sql := replace(p_sql, item.token, quote_literal(item.id));
  end loop;
  return p_sql;
end;
$$;

-- Runs one statement as the given user, records the outcome, and undoes it.
-- p_expected: "value=..." (first returned value), "rows=..." (affected rows),
--             or "error=..." (PostgreSQL error code).
-- p_message:  pattern that the error message must match.
-- p_check:    query that must return true after the statement.
create function pg_temp.run_test(
  p_as text,
  p_test text,
  p_sql text,
  p_expected text,
  p_message text default null,
  p_check text default null
)
returns void
language plpgsql
as $$
declare
  admin_role constant text := current_user;
  statement constant text := pg_temp.fill_ids(p_sql);
  check_query constant text := pg_temp.fill_ids(p_check);
  user_id uuid;
  db_role text;
  row_total bigint;
  value text;
  check_passed boolean := true;
  actual text;
  passed boolean;
begin
  select id into user_id from pg_temp.test_ids where token = '{' || p_as || '}';

  db_role := case
    when p_as = 'visitor' then 'anon'
    when p_as = 'admin' then admin_role
    else 'authenticated'
  end;

  -- The Supabase API identifies the logged-in user with the same settings.
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config(
    'request.jwt.claims',
    jsonb_strip_nulls(jsonb_build_object('sub', user_id, 'role', db_role))::text,
    true
  );
  perform set_config('role', db_role, true);

  begin
    if p_expected like 'value=%' then
      execute statement into value;
      actual := 'value=' || coalesce(value, 'null');
    else
      execute statement;
      get diagnostics row_total = row_count;
      actual := 'rows=' || row_total;
    end if;

    if check_query is not null then
      perform set_config('role', admin_role, true);
      execute check_query into check_passed;
    end if;

    raise exception 'undo' using errcode = 'T0001';
  exception
    when sqlstate 'T0001' then
      passed := actual = p_expected and coalesce(check_passed, false);
      if not coalesce(check_passed, false) then
        actual := actual || ', but the saved data is wrong';
      end if;
    when others then
      passed := 'error=' || sqlstate = p_expected
        and (p_message is null or sqlerrm like p_message);
      actual := 'error=' || sqlstate || ': ' || sqlerrm;
  end;

  perform set_config('role', admin_role, true);

  insert into pg_temp.test_results (passed, tested_as, test, expected, actual)
  values (passed, p_as, p_test, p_expected, actual);
end;
$$;

-- 2. Temporary test data ---------------------------------------------------------

-- The sign-up trigger creates the three profiles.
insert into auth.users (id, email, raw_user_meta_data)
select
  person.id,
  'security-test-' || person.id || '@example.com',
  jsonb_build_object(
    'full_name', 'Security Test ' || person.token,
    'department_id', department.id
  )
from pg_temp.test_ids as person
cross join pg_temp.test_ids as department
where person.token in ('{employee}', '{other_employee}', '{manager}')
  and department.token = '{marketing}';

-- The same change that the project owner makes in the dashboard.
update public.profiles
set role = 'manager'
where id = (select id from pg_temp.test_ids where token = '{manager}');

-- Old dates make it possible to see that updated_at changes.
insert into public.use_cases (
  id, user_id, title, problem, ai_tool, department_id,
  hours_saved_per_week, status, manager_comment, created_at, updated_at
)
select
  use_case.id, author.id, 'Security test', 'Security test', 'Claude', department.id,
  3, item.status, item.manager_comment, '2020-01-01', '2020-01-01'
from (
  values
    ('{idea_case}', '{employee}', 'Idea', null),
    ('{in_use_case}', '{employee}', 'In use', 'Approved by the test manager'),
    ('{other_case}', '{other_employee}', 'Idea', null),
    ('{manager_case}', '{manager}', 'Idea', null)
) as item (case_token, author_token, status, manager_comment)
join pg_temp.test_ids as use_case on use_case.token = item.case_token
join pg_temp.test_ids as author on author.token = item.author_token
join pg_temp.test_ids as department on department.token = '{marketing}';

-- 3. Tests -------------------------------------------------------------------------

do $tests$
declare
  item text;
begin
  -- Setup --------------------------------------------------------------------------
  perform pg_temp.run_test('admin', 'RLS is enabled on all three tables',
    $q$select count(*) from pg_class
       where relrowsecurity and oid in (
         'public.departments'::regclass, 'public.profiles'::regclass, 'public.use_cases'::regclass)$q$,
    'value=3');
  perform pg_temp.run_test('admin', 'Exactly the eight approved departments exist',
    $q$select string_agg(name, ', ' order by name collate "C") from public.departments$q$,
    'value=B2B Sales, B2C Sales, Customer Support, Finance, Human Resources, IT, Legal, Marketing');
  perform pg_temp.run_test('admin', 'The manager role can be assigned by the administrator',
    $q$update public.profiles set role = 'manager' where id = {employee}$q$, 'rows=1');
  perform pg_temp.run_test('admin', 'A role other than employee or manager is rejected',
    $q$update public.profiles set role = 'admin' where id = {employee}$q$,
    'error=23514', '%profiles_role_allowed%');

  -- Sign-up ------------------------------------------------------------------------
  perform pg_temp.run_test('admin', 'Sign-up creates an employee profile and ignores a requested manager role',
    $q$insert into auth.users (id, email, raw_user_meta_data)
       values ({new_user}, 'security-test-new@example.com',
         jsonb_build_object('full_name', ' New Person ', 'department_id', {finance}::text, 'role', 'manager'))$q$,
    'rows=1', null,
    $q$select count(*) = 1 from public.profiles
       where id = {new_user} and role = 'employee'
         and full_name = 'New Person' and department_id = {finance}$q$);
  perform pg_temp.run_test('admin', 'Sign-up without a full name is rejected',
    $q$insert into auth.users (id, email, raw_user_meta_data)
       values ({new_user}, 'security-test-new@example.com',
         jsonb_build_object('department_id', {finance}::text))$q$,
    'error=23514', 'Full name is required.');
  perform pg_temp.run_test('admin', 'Sign-up with a whitespace-only full name is rejected',
    $q$insert into auth.users (id, email, raw_user_meta_data)
       values ({new_user}, 'security-test-new@example.com',
         jsonb_build_object('full_name', E' \t\n ', 'department_id', {finance}::text))$q$,
    'error=23514', 'Full name is required.');
  perform pg_temp.run_test('admin', 'Sign-up without a department is rejected',
    $q$insert into auth.users (id, email, raw_user_meta_data)
       values ({new_user}, 'security-test-new@example.com',
         jsonb_build_object('full_name', 'New Person'))$q$,
    'error=23514', 'A valid department is required.');
  perform pg_temp.run_test('admin', 'Sign-up with an unknown department is rejected',
    $q$insert into auth.users (id, email, raw_user_meta_data)
       values ({new_user}, 'security-test-new@example.com',
         jsonb_build_object('full_name', 'New Person', 'department_id', {unknown}::text))$q$,
    'error=23514', 'A valid department is required.');

  -- Visitor (not logged in) ----------------------------------------------------------
  perform pg_temp.run_test('visitor', 'Can read department IDs and names',
    $q$select count(id) from public.departments where name is not null$q$, 'value=8');
  perform pg_temp.run_test('visitor', 'Cannot add a department',
    $q$insert into public.departments (name) values ('Security test')$q$,
    'error=42501', 'permission denied%');
  perform pg_temp.run_test('visitor', 'Cannot read profiles',
    $q$select count(*) from public.profiles$q$, 'error=42501', 'permission denied%');
  perform pg_temp.run_test('visitor', 'Cannot read use cases',
    $q$select count(*) from public.use_cases$q$, 'error=42501', 'permission denied%');
  perform pg_temp.run_test('visitor', 'Cannot add a use case',
    $q$insert into public.use_cases (user_id, title, problem, ai_tool, department_id, hours_saved_per_week)
       values ({employee}, 'New case', 'Problem', 'Claude', {finance}, 1)$q$,
    'error=42501', 'permission denied%');
  perform pg_temp.run_test('visitor', 'Cannot call the private role check',
    $q$select private.is_manager()$q$, 'error=42501', 'permission denied%');

  -- Employee: reading ------------------------------------------------------------------
  perform pg_temp.run_test('employee', 'Can read the departments',
    $q$select count(*) from public.departments$q$, 'value=8');
  perform pg_temp.run_test('employee', 'Sees exactly their own use cases',
    $q$select count(*) from public.use_cases$q$, 'value=2');
  perform pg_temp.run_test('employee', 'Cannot see another employee''s use case',
    $q$select count(*) from public.use_cases where id = {other_case}$q$, 'value=0');
  perform pg_temp.run_test('employee', 'Sees the manager comment on their own use case',
    $q$select manager_comment from public.use_cases where id = {in_use_case}$q$,
    'value=Approved by the test manager');
  perform pg_temp.run_test('employee', 'Sees only their own profile',
    $q$select count(*) from public.profiles$q$, 'value=1');

  -- Employee: own use cases --------------------------------------------------------------
  perform pg_temp.run_test('employee', 'Can create a use case, which starts as Idea and belongs to them',
    $q$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week)
       values ('New case', 'Problem', 'Claude', {finance}, 1)$q$,
    'rows=1', null,
    $q$select count(*) = 1 from public.use_cases
       where user_id = {employee} and title = 'New case' and status = 'Idea' and manager_comment is null$q$);
  perform pg_temp.run_test('employee', 'Cannot create a use case with another status',
    $q$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week, status)
       values ('New case', 'Problem', 'Claude', {finance}, 1, 'In use')$q$,
    'error=42501', 'A new use case must start%');
  perform pg_temp.run_test('employee', 'Cannot create a use case with a manager comment',
    $q$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week, manager_comment)
       values ('New case', 'Problem', 'Claude', {finance}, 1, 'Great')$q$,
    'error=42501', 'Only managers can add%');
  perform pg_temp.run_test('employee', 'Cannot create a use case in another person''s name',
    $q$insert into public.use_cases (user_id, title, problem, ai_tool, department_id, hours_saved_per_week)
       values ({other_employee}, 'New case', 'Problem', 'Claude', {finance}, 1)$q$,
    'error=42501', '%row-level security%');
  perform pg_temp.run_test('employee', 'Can edit an In use case, and the status and comment stay the same (DEC-005)',
    $q$update public.use_cases
       set title = 'Edited', problem = 'Edited', ai_tool = 'Gemini', hours_saved_per_week = 7.5
       where id = {in_use_case}$q$,
    'rows=1', null,
    $q$select title = 'Edited' and hours_saved_per_week = 7.5 and status = 'In use'
         and manager_comment = 'Approved by the test manager'
       from public.use_cases where id = {in_use_case}$q$);
  perform pg_temp.run_test('employee', 'Changing the use case department does not change the profile (DEC-002)',
    $q$update public.use_cases set department_id = {finance} where id = {idea_case}$q$,
    'rows=1', null,
    $q$select u.department_id = {finance} and p.department_id = {marketing}
       from public.use_cases u join public.profiles p on p.id = u.user_id
       where u.id = {idea_case}$q$);
  perform pg_temp.run_test('employee', 'updated_at is set by the database, even if another date is sent',
    $q$update public.use_cases set title = 'Edited', updated_at = '2000-01-01' where id = {idea_case}$q$,
    'rows=1', null,
    $q$select updated_at = now() from public.use_cases where id = {idea_case}$q$);
  perform pg_temp.run_test('employee', 'Can delete their own use case',
    $q$delete from public.use_cases where id = {idea_case}$q$, 'rows=1');

  -- Employee: protected fields -------------------------------------------------------------
  perform pg_temp.run_test('employee', 'Cannot change the status of their own use case',
    $q$update public.use_cases set status = 'In use' where id = {idea_case}$q$,
    'error=42501', 'Only managers can change%');
  perform pg_temp.run_test('employee', 'Cannot change the manager comment',
    $q$update public.use_cases set manager_comment = 'Changed' where id = {in_use_case}$q$,
    'error=42501', 'Only managers can change%');
  perform pg_temp.run_test('employee', 'Cannot delete the manager comment',
    $q$update public.use_cases set manager_comment = null where id = {in_use_case}$q$,
    'error=42501', 'Only managers can change%');
  perform pg_temp.run_test('employee', 'Cannot give their use case to another person',
    $q$update public.use_cases set user_id = {other_employee} where id = {idea_case}$q$,
    'error=42501', 'The ID, owner, and creation date%');
  perform pg_temp.run_test('employee', 'Cannot change the creation date',
    $q$update public.use_cases set created_at = now() where id = {idea_case}$q$,
    'error=42501', 'The ID, owner, and creation date%');
  perform pg_temp.run_test('employee', 'Cannot change their own role',
    $q$update public.profiles set role = 'manager' where id = {employee}$q$,
    'error=42501', 'permission denied%');
  perform pg_temp.run_test('employee', 'Cannot create a profile',
    $q$insert into public.profiles (id, full_name, department_id, role)
       values ({unknown}, 'Security test', {finance}, 'manager')$q$,
    'error=42501', 'permission denied%');

  -- Employee: other people's data ------------------------------------------------------------
  perform pg_temp.run_test('employee', 'Cannot edit another employee''s use case',
    $q$update public.use_cases set title = 'Edited' where id = {other_case}$q$, 'rows=0');
  perform pg_temp.run_test('employee', 'Cannot delete another employee''s use case',
    $q$delete from public.use_cases where id = {other_case}$q$, 'rows=0');
  perform pg_temp.run_test('employee', 'Cannot rename a department',
    $q$update public.departments set name = 'Security test' where id = {finance}$q$,
    'error=42501', 'permission denied%');
  perform pg_temp.run_test('employee', 'Cannot empty the use cases table',
    $q$truncate public.use_cases$q$, 'error=42501', 'permission denied%');

  -- Manager: reading ---------------------------------------------------------------------------
  perform pg_temp.run_test('manager', 'Sees everyone''s use cases',
    $q$select count(*) from public.use_cases
       where id in ({idea_case}, {in_use_case}, {other_case}, {manager_case})$q$, 'value=4');
  perform pg_temp.run_test('manager', 'Sees the author''s name on another person''s use case',
    $q$select p.full_name from public.use_cases u join public.profiles p on p.id = u.user_id
       where u.id = {other_case}$q$,
    'value=Security Test {other_employee}');

  -- Manager: review ------------------------------------------------------------------------------
  foreach item in array array['Testing', 'In use', 'Rejected'] loop
    perform pg_temp.run_test('manager', 'Can set another person''s use case to ' || item,
      format($q$update public.use_cases set status = %L where id = {other_case}$q$, item),
      'rows=1', null,
      format($q$select status = %L from public.use_cases where id = {other_case}$q$, item));
  end loop;
  perform pg_temp.run_test('manager', 'Can set another person''s use case back to Idea',
    $q$update public.use_cases set status = 'Idea' where id = {in_use_case}$q$,
    'rows=1', null,
    $q$select status = 'Idea' from public.use_cases where id = {in_use_case}$q$);
  perform pg_temp.run_test('manager', 'Can add a comment to another person''s use case',
    $q$update public.use_cases set manager_comment = 'Good idea' where id = {other_case}$q$,
    'rows=1', null,
    $q$select manager_comment = 'Good idea' from public.use_cases where id = {other_case}$q$);
  perform pg_temp.run_test('manager', 'Can edit an existing comment',
    $q$update public.use_cases set manager_comment = 'Edited comment' where id = {in_use_case}$q$,
    'rows=1', null,
    $q$select manager_comment = 'Edited comment' from public.use_cases where id = {in_use_case}$q$);
  perform pg_temp.run_test('manager', 'Cannot use a status outside the four allowed values',
    $q$update public.use_cases set status = 'Approved' where id = {other_case}$q$,
    'error=23514', '%use_cases_status_allowed%');

  -- Manager: limits --------------------------------------------------------------------------------
  perform pg_temp.run_test('manager', 'Cannot change the title of another person''s use case',
    $q$update public.use_cases set title = 'Edited' where id = {other_case}$q$,
    'error=42501', 'Only the status and manager comment%');
  perform pg_temp.run_test('manager', 'Cannot change the hours together with the status',
    $q$update public.use_cases set status = 'In use', hours_saved_per_week = 99 where id = {other_case}$q$,
    'error=42501', 'Only the status and manager comment%');
  perform pg_temp.run_test('manager', 'Cannot change the department of another person''s use case',
    $q$update public.use_cases set department_id = {finance} where id = {other_case}$q$,
    'error=42501', 'Only the status and manager comment%');
  perform pg_temp.run_test('manager', 'Cannot take over another person''s use case',
    $q$update public.use_cases set user_id = {manager} where id = {other_case}$q$,
    'error=42501', 'The ID, owner, and creation date%');
  perform pg_temp.run_test('manager', 'Cannot delete another person''s use case',
    $q$delete from public.use_cases where id = {other_case}$q$, 'rows=0');
  perform pg_temp.run_test('manager', 'Cannot change anyone''s role from the app',
    $q$update public.profiles set role = 'manager' where id = {employee}$q$,
    'error=42501', 'permission denied%');

  -- Manager: own use cases ----------------------------------------------------------------------------
  perform pg_temp.run_test('manager', 'Can create their own use case, which starts as Idea',
    $q$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week)
       values ('New case', 'Problem', 'Copilot', {finance}, 1)$q$,
    'rows=1', null,
    $q$select count(*) = 1 from public.use_cases
       where user_id = {manager} and title = 'New case' and status = 'Idea'$q$);
  perform pg_temp.run_test('manager', 'Cannot create a use case with another status',
    $q$insert into public.use_cases (title, problem, ai_tool, department_id, hours_saved_per_week, status)
       values ('New case', 'Problem', 'Copilot', {finance}, 1, 'In use')$q$,
    'error=42501', 'A new use case must start%');
  perform pg_temp.run_test('manager', 'Can edit their own use case',
    $q$update public.use_cases set title = 'Edited', hours_saved_per_week = 5 where id = {manager_case}$q$,
    'rows=1');
  perform pg_temp.run_test('manager', 'Can delete their own use case',
    $q$delete from public.use_cases where id = {manager_case}$q$, 'rows=1');

  -- Data validation (DEC-001, DEC-004) ------------------------------------------------------------------
  foreach item in array array['0', '2.5', '1000'] loop
    perform pg_temp.run_test('employee', 'Accepts weekly hours: ' || item,
      format($q$update public.use_cases set hours_saved_per_week = %L where id = {idea_case}$q$, item),
      'rows=1');
  end loop;
  foreach item in array array['-1', 'NaN', 'Infinity'] loop
    perform pg_temp.run_test('employee', 'Rejects weekly hours: ' || item,
      format($q$update public.use_cases set hours_saved_per_week = %L where id = {idea_case}$q$, item),
      'error=23514', '%use_cases_hours_valid%');
  end loop;
  foreach item in array array['title', 'problem', 'ai_tool', 'department_id', 'hours_saved_per_week'] loop
    perform pg_temp.run_test('employee', 'Rejects an empty value in ' || item,
      format($q$update public.use_cases set %I = null where id = {idea_case}$q$, item),
      'error=23502');
  end loop;
  foreach item in array array['title', 'problem'] loop
    perform pg_temp.run_test('employee', 'Rejects whitespace-only text in ' || item,
      format($q$update public.use_cases set %I = E' \t\n ' where id = {idea_case}$q$, item),
      'error=23514', '%_not_blank%');
  end loop;
  perform pg_temp.run_test('employee', 'Rejects an AI tool that is not on the list',
    $q$update public.use_cases set ai_tool = 'Unknown tool' where id = {idea_case}$q$,
    'error=23514', '%use_cases_ai_tool_allowed%');
  perform pg_temp.run_test('employee', 'Rejects a department that does not exist',
    $q$update public.use_cases set department_id = {unknown} where id = {idea_case}$q$,
    'error=23503');
end;
$tests$;

-- 4. Report, then undo everything ------------------------------------------------------

select result, no, tested_as, test, expected, actual
from (
  select
    0 as position,
    case when bool_and(passed) then 'ALL PASSED' else 'FAILED' end as result,
    null::integer as no,
    'summary' as tested_as,
    count(*) filter (where passed) || ' of ' || count(*) || ' tests passed' as test,
    '' as expected,
    '' as actual
  from pg_temp.test_results
  union all
  select
    case when passed then 2 else 1 end,
    case when passed then 'PASS' else 'FAIL' end,
    no, tested_as, test, expected, actual
  from pg_temp.test_results
) as report
order by position, no;

rollback;
