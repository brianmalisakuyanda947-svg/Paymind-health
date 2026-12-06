const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const script = path.join(root, 'scripts', 'build-dev-preview.mjs');

test('builds the v2.1.58 preview against only the supplied PAYMIND DEV project', () => {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paymind-preview-'));
  try {
    const env = {
      ...process.env,
      PAYMIND_SUPABASE_URL: 'https://payminddev123.supabase.co',
      PAYMIND_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_public_key',
      PAYMIND_PREVIEW_OUTPUT_DIR: outputDir,
    };
    const run = spawnSync(process.execPath, [script], { cwd: root, env, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr || run.stdout);

    const html = fs.readFileSync(path.join(outputDir, 'index.html'), 'utf8');
    assert.match(html, /https:\/\/payminddev123\.supabase\.co/);
    assert.match(html, /sb_publishable_test_public_key/);
    assert.doesNotMatch(html, /kocudbrrynfdyapgtesa\.supabase\.co/);
    assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/);
    assert.match(fs.readFileSync(path.join(outputDir, 'robots.txt'), 'utf8'), /Disallow: \/);
  } finally {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
});

test('refuses to build when given a service-role or secret key', () => {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paymind-preview-invalid-'));
  try {
    const env = {
      ...process.env,
      PAYMIND_SUPABASE_URL: 'https://payminddev123.supabase.co',
      PAYMIND_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_never_expose_this',
      PAYMIND_PREVIEW_OUTPUT_DIR: outputDir,
    };
    const run = spawnSync(process.execPath, [script], { cwd: root, env, encoding: 'utf8' });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /Only a Supabase sb_publishable_/);
    assert.equal(fs.existsSync(path.join(outputDir, 'index.html')), false);
  } finally {
    fs.rmSync(outputDir, { recursive: true, force: true });
  }
});
