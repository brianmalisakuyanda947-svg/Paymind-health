-- PayMind DEV: read-only post-migration checks.
-- Run only after the timestamped migration sequence has been applied.

-- 1. Required PayMind tables.
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in (
    'hospitals','profiles','hospital_members','invoices','payments','claims',
    'exceptions','exception_actions','audit_logs',
    'recovery_transactions','recovery_actions','recovery_evidence'
  )
order by table_name;

-- 2. Row-level security is enabled on core and recovery tables.
select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'hospitals','profiles','hospital_members','invoices','payments','claims',
    'exceptions','exception_actions','audit_logs',
    'recovery_transactions','recovery_actions','recovery_evidence'
  )
order by tablename;

-- 3. Recovery states currently present.
select recovery_status, count(*) as exception_count
from public.exceptions
group by recovery_status
order by recovery_status;

-- 4. Recovery status constraint includes in_progress and excludes written_off.
select conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'public.exceptions'::regclass
  and conname = 'exceptions_recovery_status_check';

-- 5. Seven database audit triggers should be present and enabled.
select c.relname as table_name, t.tgname as trigger_name,
       (t.tgenabled = 'O') as enabled
from pg_trigger t
join pg_class c on c.oid = t.tgrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and t.tgname = 'trg_paymind_audit_row_change'
  and not t.tgisinternal
order by c.relname;

-- 6. Inspect all audit-log policies; only the restricted client INSERT
-- policy should remain alongside the member-scoped SELECT policy.
select policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'audit_logs'
order by policyname;

-- 7. The recovery evidence bucket must be private and capped at 10 MiB.
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'paymind-recovery-evidence';
