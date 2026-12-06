# PayMind collaborative development workflow

## Environments

- **PAYMIND HEALTH** is the existing production organisation/project. Brian retains ownership. Do not link local development tooling or automation to it while building the MVP.
- **PAYMIND DEV** is the separate development organisation/project. Brian is Owner; Kondwani is Developer. Use synthetic data only.
- GitHub repository: `brianmalisakuyanda947-svg/Paymind-health`.
- Shared integration branch: `dev`.
- Release branch: `main`.

## Git workflow

1. Start from the latest `dev` branch.
2. Create a short-lived feature branch, e.g. `feature/ai-engine`, `feature/reconciliation`, or `fix/recovery-ledger`.
3. Make the change and add/update tests.
4. Run `node --test tests/*.test.cjs`.
5. Push the feature branch and open a pull request targeting `dev`.
6. Review the diff and test results before merging.
7. Merge `dev` into `main` only for an approved release. Until repository branch protection is available, enforce review-before-merge by team agreement and have Brian perform the final release merge.

## Database workflow

- All schema changes belong in `supabase/migrations/` as new timestamped SQL files.
- Do not edit a remote database through SQL Editor/Table Editor once migration tracking is adopted. Make changes locally, capture them in migrations, test, then deploy.
- Never modify an existing migration after it has been applied. Add a follow-up migration instead.
- Use `supabase db push --dry-run --remote` before every remote push.
- Verify the target is PAYMIND DEV before applying anything. Never run the development migration sequence against PAYMIND HEALTH production.
- Only one developer should run a remote migration push at a time.
- Run the read-only checks in `supabase/verification/pilot-migration-checks.sql` after applying the migration sequence.
- Keep SQL migrations, test data and docs in Git. Keep passwords, access tokens, database URLs with credentials, and service-role keys out of Git.

## Interface preview

- Render publishes a no-login, offline interface demo from the `dev` branch.
- The preview uses fictional in-browser data only and has no Supabase SDK or credentials.
- It is for interface review; it does not test authentication, database writes, storage uploads or RLS.
- The preview URL is publicly viewable by anyone who receives it. No-index directives are not access control.

## Pilot safety

- Development data must be fictional or fully de-identified.
- Do not treat AI-generated financial explanations as authoritative accounting decisions. Show source records, calculations and confidence/limitations.
- Do not use real hospital/patient financial data until tenant isolation, role permissions, recovery controls, audit authenticity, evidence privacy, backup/restore and session-expiry gates have passed.
