-- Migration 3 of 3: the eight approved fictional departments.

begin;

insert into public.departments (name)
values
  ('B2B Sales'),
  ('B2C Sales'),
  ('Marketing'),
  ('Finance'),
  ('Human Resources'),
  ('IT'),
  ('Customer Support'),
  ('Legal')
on conflict (name) do nothing;

commit;
