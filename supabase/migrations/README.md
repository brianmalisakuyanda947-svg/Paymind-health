# PayMind database migrations

This directory is the canonical, ordered database change history for PayMind.

## Apply order

| Version | Migration | Source / purpose |
|---|---|---|
| 20261206223000 | Initial schema | Promoted from `supabase-schema.sql` (MVP v0.4 baseline) |
| 20261206223100 | Pilot hardening | Promoted from `supabase-pilot-hardening-v1.sql` (v2.1.58 tables, RLS, recovery integrity and private evidence storage) |
| 20261206223200 | Recovery status alignment | Allows `in_progress`; deliberately excludes `written_off` |
| 20261206223300 | Authoritative audit | Adds database-trigger audit records and source classification |
| 20261206223400 | Audit policy correction | Removes all legacy INSERT/ALL audit policies before recreating the restricted client insert policy |

Migrations run in timestamp order. Do not rename or reorder an applied migration.

## Important

- These files are prepared for the **new PAYMIND DEV project only** at this stage. They have not been applied to Supabase.
- Do not apply this sequence to the existing PAYMIND HEALTH production project.
- The original root-level SQL files are retained as historical source/reference files. Once migration tracking is adopted, use this directory as the canonical history; do not separately run the old root files.
- Explicit `BEGIN` / `COMMIT` wrappers were removed from the migration copies. Supabase's migration runner manages transaction boundaries; embedded transaction commands can cause partial migrations.
- Verification queries are kept separately in `supabase/verification/pilot-migration-checks.sql`.
- Use only fictional/de-identified development data. Do not load real hospital or patient financial data until the security and release gates in `PILOT_READINESS.md` pass.
- Never place a Supabase secret/service-role key or database password in GitHub. Browser code may use only the publishable key.

## Deploying to PAYMIND DEV

Use the Supabase CLI from a local clone:

1. Install the Supabase CLI and run `supabase init` if this repository does not yet contain a CLI config.
2. Authenticate with `supabase login`.
3. Link only the PAYMIND DEV project: `supabase link --project-ref <PAYMIND_DEV_PROJECT_REF>`.
4. Check the linked target and migration state: `supabase migration list --remote`.
5. Preview the pending migrations: `supabase db push --dry-run --remote`.
6. Confirm the target is the PAYMIND DEV project, then have one designated operator run `supabase db push --remote`.
7. Run the read-only verification queries in `supabase/verification/pilot-migration-checks.sql`.

Only one developer should push migrations to a remote project at a time. Coordinate before every push.

## Known application configuration dependency

The saved v2.1.58 HTML currently contains a hard-coded Supabase project URL and publishable key for the earlier project. Do not point that file at PAYMIND DEV until the app configuration has been separated into explicit development and production settings and verified. Never use a service-role key in browser code.
