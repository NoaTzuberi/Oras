# Oras – working rules for Claude Code

## Approval before anything the user can see
- Any change visible to users (layout, colors, text/copy, new UI elements, removed UI, behavior changes in flows, notifications, modals) needs my explicit approval BEFORE you implement it.
- For each visible change, first show me:
  1. A preview: ASCII sketch or a screenshot from the local dev server (Hebrew AND English, mobile width 375px)
  2. The exact texts (Hebrew + English)
  3. What changes for existing users
- Wait for me to write "approved" (or "מאושר"). Don't implement on assumptions.
- After implementing, show me screenshots of the result before suggesting a commit.

## No scope creep
- Do ONLY what I asked. If you notice something else worth fixing or adding (bugs, layout issues, copy, refactors), list it under "Suggestions (not done)" at the end of your report. Don't do it.
- Exception: a bug that would break the task itself. Explain it and ask before fixing.

## Git
- Never run git commit, push, merge, rebase, checkout, stash, reset, or anything that changes git history or branches. Noa does all git actions herself.
- Creating a new branch is OK only if I asked for it in the task.
- No Co-Authored-By or any trailer lines in commit messages.
- When a chunk of work is done (and approved, if visible), give me ready-to-paste commands:
  ```bash
  git add <exact files for this commit>
  git status
  git commit -m "<message>"
  ```
  Include only the files that belong to this commit. List any unrelated changed files separately and say why they're not included.
- If the work should be split into several commits, give each block in order.
- After the commits, give the deploy commands too (merge to main + push), but remind me: migrations go to staging first, then prod, BEFORE the code is merged.

## Database & production safety
- Real users are in production. Migrations are additive only (new tables, nullable columns). No DROP/RENAME/type changes.
- Never edit an applied migration. Fix with a new additive migration; rollbacks go in supabase/rollbacks/ and only run manually.
- Before any prod migration, remind me to take a pg_dump backup (step 0 in every deploy doc).
- Never recompute or change stored shift pay (base_salary, total_earnings) without my explicit approval.
- Never run anything against production. Staging first, always. Ask me which project is staging if unsure (staging ref: tqwbbgsyoskgmrcagcoi).
- New tables need RLS (auth.uid() = user_id) and a test proving users can't access each other's data.

## Language: super clear, always
Payslip and tax language is confusing for most people. Every text in Oras must be understood by someone who has never read a payslip.
- Talk about the money, not the term. Every line answers "what does this do to my money?": "goes into your account", "comes off your salary", "tax is taken from it".
- Avoid jargon: שווי, ניכוי, הכנסה חייבת, מוכר ממס, נטו/ברוטו in explanations, בסיס. If a term must appear (because it's on the payslip), explain it right next to it in plain words, or with an ⓘ tooltip.
- Short sentences. One idea per sentence. No double negatives.
- Frame savings as savings: pension and keren hishtalmut are "your savings", not "losses from net".
- Use a real ₪ example when a concept is hard (e.g. "₪452 travel → about ₪334 more in your account").
- The same concept always gets the same words. Keep a glossary in src/i18n/glossary.md (Hebrew + English: term → plain wording → when to use it). Check it before writing any new text.
- English follows the same rules (plain English, no payroll jargon).

## Quality
- Hebrew and English for every string, via i18n. Regular hyphen (-), not maqaf.
- Verify at 375px and 320px. iPhone Safari quirks matter.
- Legal/tax values: cite an official source (kolzchut.org.il / gov.il / btl.gov.il) in a code comment. If unsure, say so instead of guessing.
- Investigate and propose a design before implementing anything non-trivial.
