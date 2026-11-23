-- RLS isolation and constraints for public.job_pay_components.
-- Run against LOCAL Supabase or staging:
--   npx supabase test db
-- Everything runs in a transaction and is rolled back.

begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'user-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'user-b@test.local');

insert into public.jobs (id, user_id, name) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'A job'),
  ('bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'B job');

insert into public.job_pay_components (id, user_id, job_id, kind, type, amount_type, amount, active_from) values
  ('aaaaaaaa-cccc-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'aaaaaaaa-0000-0000-0000-000000000001', 'addition', 'travel', 'per_workday', 22.60, '2026-11-01'),
  ('bbbbbbbb-cccc-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222',
   'bbbbbbbb-0000-0000-0000-000000000001', 'deduction', 'keren_hishtalmut', 'percent_of_base', 2.5, '2026-11-01');

select ok(
  (select relrowsecurity from pg_class where oid = 'public.job_pay_components'::regclass),
  'RLS is enabled on public.job_pay_components'
);

-- ── Defaults and constraints (superuser) ──────────
insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount) values
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
   'addition', 'bonus', 'one_time', 500);

select is(
  (select active_from from public.job_pay_components where type = 'bonus'),
  (date_trunc('month', now() at time zone 'Asia/Jerusalem'))::date,
  'active_from defaults to the first day of the current month (Israel time)'
);

select ok(
  (select is_cash is null and taxable_income is null and counts_for_bituach_leumi is null
          and tax_deductible_pct is null and active_to is null
   from public.job_pay_components where type = 'bonus'),
  'Tax flags and active_to default to NULL (= the type''s defaults, still active)'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount, active_from)
    values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
            'addition', 'travel', 'monthly', 100, '2026-11-15')$$,
  '23514', null, 'active_from must be the first day of a month'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount, active_from, active_to)
    values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
            'addition', 'travel', 'monthly', 100, '2026-11-01', '2026-10-01')$$,
  '23514', null, 'active_to cannot be before active_from'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount)
    values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
            'deduction', 'keren_hishtalmut', 'percent_of_base', 120)$$,
  '23514', null, 'A percentage above 100 is rejected'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount)
    values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
            'addition', 'travel', 'monthly', -5)$$,
  '23514', null, 'A negative amount is rejected'
);

-- ── Act as user A ─────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

select results_eq(
  'select type from public.job_pay_components order by type',
  $$values ('bonus'::text), ('travel'::text)$$,
  'User A sees only their own components'
);

select is_empty(
  $$select 1 from public.job_pay_components where id = 'bbbbbbbb-cccc-0000-0000-000000000001'$$,
  'User A cannot read user B''s component even by id'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount)
    values ('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-0000-0000-0000-000000000001',
            'deduction', 'union_dues', 'monthly', 50)$$,
  '42501', null,
  'User A cannot insert a component owned by user B'
);

-- Own user_id, B's job id: blocked by the composite FK, not by RLS.
select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount)
    values ('11111111-1111-1111-1111-111111111111', 'bbbbbbbb-0000-0000-0000-000000000001',
            'addition', 'travel', 'per_workday', 22.60)$$,
  '23503', null,
  'User A cannot attach a component to user B''s job'
);

select throws_ok(
  $$update public.job_pay_components set user_id = '22222222-2222-2222-2222-222222222222'
    where id = 'aaaaaaaa-cccc-0000-0000-000000000001'$$,
  '42501', null,
  'User A cannot hand their component over to user B'
);

select throws_ok(
  $$update public.job_pay_components set job_id = 'bbbbbbbb-0000-0000-0000-000000000001'
    where id = 'aaaaaaaa-cccc-0000-0000-000000000001'$$,
  '23503', null,
  'User A cannot move their component onto user B''s job'
);

select lives_ok(
  $$update public.job_pay_components set amount = 25 where id = 'aaaaaaaa-cccc-0000-0000-000000000001'$$,
  'User A can update their own component'
);

select throws_ok(
  $$insert into public.job_pay_components (user_id, job_id, kind, type, amount_type, amount, previous_id)
    values ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000001',
            'deduction', 'keren_hishtalmut', 'percent_of_base', 2.5, 'bbbbbbbb-cccc-0000-0000-000000000001')$$,
  '23503', null,
  'User A cannot link a component to user B''s component'
);

select lives_ok(
  $$insert into public.job_pay_components (id, user_id, job_id, kind, type, amount_type, amount, active_from, previous_id)
    values ('aaaaaaaa-cccc-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
            'aaaaaaaa-0000-0000-0000-000000000001', 'addition', 'travel', 'per_workday', 25,
            '2026-12-01', 'aaaaaaaa-cccc-0000-0000-000000000001')$$,
  'User A can continue their own component (edit = new linked row)'
);

-- Silently affect 0 rows under RLS; verified below as superuser.
update public.job_pay_components set amount = 99 where id = 'bbbbbbbb-cccc-0000-0000-000000000001';
delete from public.job_pay_components where id = 'bbbbbbbb-cccc-0000-0000-000000000001';

-- ── Anonymous ─────────────────────────────────────
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select is_empty('select 1 from public.job_pay_components', 'Anonymous users see no components');

-- ── Back to superuser ─────────────────────────────
reset role;

select is(
  (select amount from public.job_pay_components where id = 'bbbbbbbb-cccc-0000-0000-000000000001'),
  2.50::numeric,
  'User A''s update and delete did not touch user B''s component'
);

delete from public.jobs where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select is(
  (select count(*)::int from public.job_pay_components where user_id = '11111111-1111-1111-1111-111111111111'),
  0,
  'Deleting a job removes its components'
);

select * from finish();
rollback;
