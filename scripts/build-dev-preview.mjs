import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

function requiredEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function replaceExactlyOnce(source, pattern, replacement, label) {
  const matches = source.match(pattern) || [];
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one ${label} declaration; found ${matches.length}. Refusing to build an ambiguous preview.`);
  }
  return source.replace(pattern, replacement);
}

const supabaseUrl = requiredEnv("PAYMIND_SUPABASE_URL");
const publishableKey = requiredEnv("PAYMIND_SUPABASE_PUBLISHABLE_KEY");

let parsedUrl;
try {
  parsedUrl = new URL(supabaseUrl);
} catch {
  throw new Error("PAYMIND_SUPABASE_URL must be a valid HTTPS Supabase project URL.");
}

if (
  parsedUrl.protocol !== "https:" ||
  !/^[a-z0-9-]+\.supabase\.co$/i.test(parsedUrl.hostname) ||
  parsedUrl.pathname !== "/" ||
  parsedUrl.search ||
  parsedUrl.hash ||
  parsedUrl.username ||
  parsedUrl.password
) {
  throw new Error("PAYMIND_SUPABASE_URL must be an HTTPS *.supabase.co project URL without a path or credentials.");
}

if (!publishableKey.startsWith("sb_publishable_")) {
  throw new Error("Only a Supabase sb_publishable_ key is allowed in browser builds. Never use a secret or service_role key.");
}

const root = process.cwd();
const sourcePath = path.join(root, "PayMind_MVP_v2_1_58.html");
const outputDir = path.resolve(root, process.env.PAYMIND_PREVIEW_OUTPUT_DIR || "dist");
const htmlSource = await fs.readFile(sourcePath, "utf8");

const urlPattern = /const\s+SUPABASE_URL\s*=\s*(['"])[^'"]*\1\s*;/;
const keyPattern = /const\s+SUPABASE_PUBLISHABLE_KEY\s*=\s*(['"])[^'"]*\1\s*;/;

let html = replaceExactlyOnce(
  htmlSource,
  urlPattern,
  `const SUPABASE_URL = ${JSON.stringify(supabaseUrl)};`,
  "SUPABASE_URL"
);
html = replaceExactlyOnce(
  html,
  keyPattern,
  `const SUPABASE_PUBLISHABLE_KEY = ${JSON.stringify(publishableKey)};`,
  "SUPABASE_PUBLISHABLE_KEY"
);

if (html.includes("kocudbrrynfdyapgtesa.supabase.co")) {
  throw new Error("The previous Supabase project URL remains in the development build. Refusing to publish.");
}

html = html.replace(
  /<head([^>]*)>/i,
  '<head$1>\n<meta name="robots" content="noindex,nofollow,noarchive">'
);

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(path.join(outputDir, "index.html"), html, "utf8");
await fs.writeFile(
  path.join(outputDir, "robots.txt"),
  "User-agent: *\nDisallow: /\n",
  "utf8"
);

console.log("Built PayMind v2.1.58 development preview.");
console.log(`Supabase project: ${parsedUrl.hostname}`);
console.log(`Output: ${path.join(outputDir, "index.html")}`);
