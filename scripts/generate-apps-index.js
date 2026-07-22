#!/usr/bin/env node
/**
 * Scans apps/published/ and apps/development/ and writes an index.json in
 * each, listing the app folders (slugs) found inside. Run this any time you
 * add, remove, or rename an application folder:
 *
 *   node scripts/generate-apps-index.js
 *
 * This is the ONLY step required to publish a new app — no HTML, CSS or JS
 * file needs to change. It has zero npm dependencies (only Node's built-in
 * fs/path modules), so it works without ever running `npm install`.
 *
 * Why a generated manifest instead of listing folders live in the browser?
 * Plain static hosts (GitHub Pages, Netlify, S3...) don't expose a
 * directory-listing endpoint, so there is no host-agnostic way for
 * client-side JS to ask "what folders exist here?" at runtime. Writing the
 * answer to a small JSON file at build time is the standard, portable
 * workaround — and it costs one command.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const KINDS = ['published', 'development'];

function listAppFolders(kind) {
  const dir = path.join(ROOT, 'apps', kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(dir, name, 'app.json')))
    .sort();
}

function main() {
  let total = 0;
  for (const kind of KINDS) {
    const slugs = listAppFolders(kind);
    const dir = path.join(ROOT, 'apps', kind);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, 'index.json');
    fs.writeFileSync(outPath, JSON.stringify({ apps: slugs }, null, 2) + '\n');
    console.log(`apps/${kind}/index.json -> ${slugs.length} app(s): ${slugs.join(', ') || '(none)'}`);
    total += slugs.length;
  }
  console.log(`\nDone. ${total} application folder(s) indexed.`);
}

main();
