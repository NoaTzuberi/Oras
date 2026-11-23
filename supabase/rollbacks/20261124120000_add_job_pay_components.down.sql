-- Rollback for migrations/20261124120000_add_job_pay_components.sql
--
-- Run manually in the SQL editor ONLY after the code deploy has been
-- reverted. (The new code reads a missing table as "no components", but
-- users would lose what they entered.)
--
-- Loses every payslip component users added. No pay data is affected:
-- components are never written to shifts. Take a backup first. If unsure,
-- leave the table in place: an unused table is harmless to old code.

begin;

drop table if exists public.job_pay_components;

delete from supabase_migrations.schema_migrations where version = '20261124120000';

commit;
