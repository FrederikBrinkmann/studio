import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
}

test('source loads no third-party fonts, maps or embeds', () => {
  const banned = /fonts\.googleapis\.com|fonts\.gstatic\.com|openstreetmap\.org\/export|google\.[a-z.]+\/maps|maps\.google|<iframe/i;
  const hits = files(src)
    .filter((file) => /\.(tsx?|jsx?|mjs|css|json)$/.test(file))
    .filter((file) => banned.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(root, file));
  assert.deepEqual(hits, []);
});

test('root layout renders the footer and a self-hosted font', () => {
  const layout = readFileSync(path.join(src, 'app/layout.tsx'), 'utf8');
  assert.match(layout, /<Footer \/>/);
  assert.match(layout, /from 'next\/font\/google'/);
  const home = readFileSync(path.join(src, 'app/page.tsx'), 'utf8');
  assert.doesNotMatch(home, /<Footer/);
});

test('privacy notice has no open placeholders', () => {
  const text = readFileSync(path.join(src, 'app/datenschutz/page.tsx'), 'utf8');
  assert.doesNotMatch(text, /noch zu prüfen|keine Zugriffsliste/i);
  assert.match(text, /Stand: 23\. Dezember 2026/);
});
