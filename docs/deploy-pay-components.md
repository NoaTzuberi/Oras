# Deploy: payslip lines (pay components)

Migration `supabase/migrations/20261124120000_add_job_pay_components.sql`. It only
adds one new table, `job_pay_components`, with RLS (`auth.uid() = user_id`) and
same-user foreign keys to `jobs` and to itself (`previous_id`). `jobs` and
`shifts` are not touched, and no stored pay (`base_salary`, `total_earnings`)
changes: lines are applied live in the net calculation, never written to shifts.

Already applied on **staging** (2026-11-24).

## Order

**Backup → staging check → prod migration → code deploy.** The app reads a
missing table as "no lines" (net still works, Sentry gets one error), but run
the migration first anyway.

### 0. Backup

Run from the repo root. The dump goes to the folder ABOVE the repo (`../`), so it
can never be committed:

```sh
pg_dump "$PROD_DB_URL" --format=custom --no-owner \
  --file="../oras-prod-$(date +%Y%m%d-%H%M).dump"
```

### 1. Staging

```sh
cat supabase/.temp/project-ref       # must be tqwbbgsyoskgmrcagcoi
npx supabase migration list          # 20261124120000 should show as applied
npx supabase test db --linked        # runs supabase/tests/pay_components_rls.test.sql (needs Docker)
```

Point a local build at staging and check, at 375px, Hebrew and English:

- [ ] Settings → edit a job: "What else is on your payslip?" shows pension under "Your savings", lines grouped as added / savings / taken, each with "This month" and (travel, meal card, union fees) the live ₪ line.
- [ ] Add travel: it pre-fills ₪22.60 for each day worked. Save: the line appears, "This month" = ₪22.60 × work dates.
- [ ] Edit a line that started in an earlier month: the note "The change starts this month..." shows; after saving, last month's net on the dashboard is unchanged.
- [ ] Remove → "Stop from this month": the line moves to the stopped list; last month unchanged.
- [ ] Remove → "Delete, I added it by mistake" → confirm: gone from every month.
- [ ] Turning off a line added this month asks first (no silent delete).
- [ ] Add job: the form says "After you save, you can add...". After Save, the editor stays open on the new job, scrolls to the section, shows "Job saved ✓...", and has a single "Done" button.
- [ ] Dashboard: the "Also on your payslip this month" card on "All" and on a job tab; Deductions includes payslip lines.
- [ ] 320px: no sideways scrolling.

### 2. Production

1. Take the backup (step 0).
2. `npx supabase link --project-ref <prod-ref>` and `npx supabase migration list`. Only `20261124120000` should be pending.
3. `npm run db:push`
4. Re-link staging afterwards: `npx supabase link --project-ref tqwbbgsyoskgmrcagcoi`.
5. Deploy the code (merge to the branch Render builds from).

## Backward compatibility

- **Old app versions after the migration:** they never read the table, so their net is the same as before (without lines).
- **New code before the migration:** no lines, net as before.
- Existing users see no change in numbers until they add a line.

## Rollback

1. Revert the code deploy first: Render → Deploys → Rollback, or `git revert` the merge.
2. Usually leave the table: an unused table is harmless.
3. If needed, run `supabase/rollbacks/20261124120000_add_job_pay_components.down.sql`. It deletes every line users added. Pay data is not affected.
