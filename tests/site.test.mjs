// Checks on the built site (dist/), run after `astro build` by `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

export const html = () => read('index.html');
export const assets = (ext) => {
  const dir = new URL('_astro/', dist);
  if (!existsSync(dir)) return '';
  return readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .map((f) => readFileSync(new URL(f, dir), 'utf8'))
    .join('\n');
};
// Astro inlines small stylesheets, so page CSS = linked files + <style> blocks.
export const css = () =>
  assets('.css') + '\n' + [...html().matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

test('tokens are graphite', () => {
  const c = css().toLowerCase();
  assert.match(c, /#17181c/);
  assert.match(c, /#a5b4fc/);
});

test('no serif font', () => {
  assert.doesNotMatch(css(), /Newsreader/i);
  assert.doesNotMatch(html(), /Newsreader/i);
});

test('theme colour is graphite', () => {
  assert.match(html(), /name="theme-color" content="#17181C"/);
});

test('primary button is light pill', () => {
  const rule = css().match(/\.btn-primary\s*\{[^}]*\}/i);
  assert.ok(rule, '.btn-primary rule exists');
  assert.match(rule[0].toLowerCase(), /#f2f3f5/);
});
