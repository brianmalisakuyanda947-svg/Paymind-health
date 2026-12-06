const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations');

test('PayMind database migrations exist in the intended order', () => {
  const files = fs.readdirSync(migrationsDir)
    .filter((name) => name.endsWith('.sql'))
    .sort();

  assert.deepEqual(files, [
    '20261206223000_initial_schema.sql',
    '20261206223100_pilot_hardening.sql',
    '20261206223200_recovery_status_alignment.sql',
    '20261206223300_authoritative_audit.sql',
    '20261206223400_audit_policy_correction.sql',
  ]);
});

test('migration files leave transaction boundaries to the Supabase migration runner', () => {
  const files = fs.readdirSync(migrationsDir).filter((name) => name.endsWith('.sql'));
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    assert.doesNotMatch(sql, /^\s*(begin|commit)\s*;/im, file);
  }
});

test('recovery status alignment supports in_progress but not written_off', () => {
  const sql = fs.readFileSync(
    path.join(migrationsDir, '20261206223200_recovery_status_alignment.sql'),
    'utf8'
  );
  assert.match(sql, /'in_progress'/);
  assert.doesNotMatch(sql, /'written_off'/);
});

test('audit policy correction removes legacy INSERT and ALL policies', () => {
  const sql = fs.readFileSync(
    path.join(migrationsDir, '20261206223400_audit_policy_correction.sql'),
    'utf8'
  );
  assert.match(sql, /cmd in \('INSERT', 'ALL'\)/i);
  assert.match(sql, /source = 'client'/i);
  assert.match(sql, /event_type !~ '\^db_'/i);
});
