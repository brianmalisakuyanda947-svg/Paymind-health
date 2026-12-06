const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const script = path.join(root, 'scripts', 'build-interface-demo.mjs');

test('builds the PayMind interface with no login and fictional sample data', () => {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paymind-interface-demo-'));
  try {
    const env = {...process.env, PAYMIND_DEMO_OUTPUT_DIR: outputDir};
    const run = spawnSync(process.execPath, [script], {cwd: root, env, encoding: 'utf8'});
    assert.equal(run.status, 0, run.stderr || run.stdout);

    const html = fs.readFileSync(path.join(outputDir, 'index.html'), 'utf8');
    assert.match(html, /PayMind Demonstration Hospital/);
    assert.match(html, /Fictional sample data only/);
    assert.match(html, /INTERFACE DEMO/);
    assert.doesNotMatch(html, /id="loginForm"/);
    assert.doesNotMatch(html, /Sign in to PayMind/);
    assert.doesNotMatch(html, /createClient\s*\(/);
    assert.doesNotMatch(html, /\.supabase\.co/);
    assert.doesNotMatch(html, /sb_publishable_/);
    assert.doesNotMatch(html, /service_role|sb_secret_/i);
    assert.match(html, /no database connection/i);
    assert.ok(fs.readFileSync(path.join(outputDir, 'robots.txt'), 'utf8').includes('Disallow: /'));
  } finally {
    fs.rmSync(outputDir, {recursive: true, force: true});
  }
});

test('the interface demo can be built without any Supabase environment variables', () => {
  const outputDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paymind-demo-no-env-'));
  try {
    const env = {...process.env, PAYMIND_DEMO_OUTPUT_DIR: outputDir};
    delete env.PAYMIND_SUPABASE_URL;
    delete env.PAYMIND_SUPABASE_PUBLISHABLE_KEY;
    const run = spawnSync(process.execPath, [script], {cwd: root, env, encoding: 'utf8'});
    assert.equal(run.status, 0, run.stderr || run.stdout);
    assert.ok(fs.existsSync(path.join(outputDir, 'index.html')));
  } finally {
    fs.rmSync(outputDir, {recursive: true, force: true});
  }
});
