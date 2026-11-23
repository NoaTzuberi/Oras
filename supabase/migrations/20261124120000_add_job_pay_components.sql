-- Payslip components per job: additions (travel, meals, recuperation,
-- bonus, holiday gift, other) and deductions (keren hishtalmut,
-- insurances, union dues, loan repayment, meals deduction, other).
--
-- Additive only: one new table. jobs and shifts are not touched, and no
-- stored pay (base_salary, total_earnings) changes. Components are applied
-- live in the net calculation (src/tax/payComponents.ts), never written to
-- shifts.
--
-- History: a component applies from active_from to active_to (first day of
-- each month, both inclusive). The app never rewrites a past month: editing
-- a component that already applied closes the old row (active_to = last
-- month) and inserts a new one from this month, linked by previous_id.
-- Only "delete, added by mistake" removes rows (the whole chain), and the
-- app warns that past months change.
--
-- The app reads a missing table as "no components", so this can run before
-- or after the code deploy. Run it first anyway (staging, then prod).

create table if not exists public.job_pay_components (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null,
  kind text not null
    constraint job_pay_components_kind_values check (kind in ('addition', 'deduction')),
  -- Validated in the app (PAY_COMPONENT_TYPES), not here, so a new type is
  -- a code change only. Unknown values are shown as "other".
  type text not null
    constraint job_pay_components_type_format check (type ~ '^[a-z_]{1,40}$'),
  -- User text, e.g. "Cibus" or "Migdal disability". NULL = the type's name.
  label text
    constraint job_pay_components_label_length check (label is null or char_length(label) between 1 and 80),
  amount_type text not null
    constraint job_pay_components_amount_type_values
    check (amount_type in ('per_workday', 'monthly', 'percent_of_base', 'per_hour', 'one_time')),
  amount numeric(10, 2) not null
    constraint job_pay_components_amount_nonneg check (amount >= 0),
  monthly_cap numeric(10, 2)
    constraint job_pay_components_monthly_cap_nonneg check (monthly_cap is null or monthly_cap >= 0),
  -- Tax treatment. NULL = the type's default from src/tax/payComponents.ts,
  -- so a corrected default reaches everyone who didn't override it.
  is_cash boolean,
  taxable_income boolean,
  counts_for_bituach_leumi boolean,
  -- Deductions: share that reduces the income-tax base (union dues: 50%).
  tax_deductible_pct numeric(5, 2)
    constraint job_pay_components_tax_deductible_pct_range
    check (tax_deductible_pct is null or (tax_deductible_pct >= 0 and tax_deductible_pct <= 100)),
  -- First day of a month. Defaults to the current month in Israel, so
  -- adding a component never changes past months.
  active_from date not null
    default (date_trunc('month', now() at time zone 'Asia/Jerusalem'))::date
    constraint job_pay_components_active_from_month_start check (extract(day from active_from) = 1),
  -- Last month it applies (first day of that month). NULL = still active.
  active_to date
    constraint job_pay_components_active_to_month_start check (active_to is null or extract(day from active_to) = 1),
  -- The version this row continues (set by edit and "resume"). Settings
  -- lists only the latest version; "delete, added by mistake" removes the
  -- whole chain. Same-user only, like job_id.
  previous_id uuid,
  created_at timestamptz not null default now(),
  unique (id, user_id),
  constraint job_pay_components_previous_owner_fkey
    foreign key (previous_id, user_id) references public.job_pay_components (id, user_id)
    on delete set null (previous_id),
  constraint job_pay_components_active_range check (active_to is null or active_to >= active_from),
  constraint job_pay_components_percent_max check (amount_type <> 'percent_of_base' or amount <= 100),
  -- A component can only point at a job owned by the same user (same rule
  -- as shifts_job_owner_fkey). Components are job settings, so they go
  -- with the job if it's ever deleted.
  constraint job_pay_components_job_owner_fkey
    foreign key (job_id, user_id) references public.jobs (id, user_id) on delete cascade
);

create index if not exists job_pay_components_user_id_idx on public.job_pay_components (user_id);
create index if not exists job_pay_components_job_id_idx on public.job_pay_components (job_id);
create index if not exists job_pay_components_previous_id_idx on public.job_pay_components (previous_id);

alter table public.job_pay_components enable row level security;

drop policy if exists "job_pay_components_select_own" on public.job_pay_components;
create policy "job_pay_components_select_own" on public.job_pay_components
  for select using (auth.uid() = user_id);

drop policy if exists "job_pay_components_insert_own" on public.job_pay_components;
create policy "job_pay_components_insert_own" on public.job_pay_components
  for insert with check (auth.uid() = user_id);

drop policy if exists "job_pay_components_update_own" on public.job_pay_components;
create policy "job_pay_components_update_own" on public.job_pay_components
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "job_pay_components_delete_own" on public.job_pay_components;
create policy "job_pay_components_delete_own" on public.job_pay_components
  for delete using (auth.uid() = user_id);
