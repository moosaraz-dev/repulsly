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

// ---------- Hero (Task 4) ----------
const heroJson = JSON.parse(readFileSync(new URL('../src/data/content/hero.json', import.meta.url), 'utf8'));
const flowSvg = () => {
  const h = html();
  const start = h.lastIndexOf('<svg', h.indexOf('data-engine-flow'));
  assert.ok(start >= 0, 'engine flow svg found');
  return h.slice(start, h.indexOf('</section>', start));
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');

test('hero copy comes from json', () => {
  const h = decode(html());
  for (const k of ['eyebrow', 'subhead', 'note']) assert.ok(h.includes(heroJson[k]), `hero.${k} on page`);
  for (const s of heroJson.tagline.split(/(?<=\.)\s+/)) assert.ok(h.includes(s), `tagline part "${s}"`);
});

test('eye is in the hero', () => {
  assert.match(html(), /data-engine-flow/);
  assert.match(flowSvg(), /class="fib"/);
});

test('six focusable platforms', () => {
  const f = flowSvg();
  assert.equal(f.match(/class="plat" tabindex="0"/g)?.length, 6);
  for (const label of ['Facebook: Reels', 'Instagram: Reels · Carousels', 'YouTube: Shorts', 'X: Threads', 'LinkedIn: Posts', 'Blog: Articles'])
    assert.ok(decode(f).includes(`aria-label="${label}"`), label);
});

test('player is unnamed', () => {
  const texts = [...flowSvg().matchAll(/>([^<>]+)</g)].map((m) => decode(m[1]).trim()).filter(Boolean);
  const allowed = new Set(['12:04 / 42:18', 'CC', 'your long video', 'Reels', 'Reels · Carousels', 'Shorts', 'Threads', 'Posts', 'Articles']);
  for (const t of texts) assert.ok(allowed.has(t), `unexpected text "${t}"`);
});

test('all keyTimes valid', () => {
  const lists = [...html().matchAll(/keyTimes="([^"]+)"/g)].map((m) => m[1].split(';').map(Number));
  assert.ok(lists.length > 0);
  for (const k of lists) {
    assert.equal(k[0], 0, `starts at 0: ${k}`);
    assert.equal(k.at(-1), 1, `ends at 1: ${k}`);
    for (let i = 1; i < k.length; i++) assert.ok(k[i] >= k[i - 1] && k[i] <= 1, `ascending, ≤1: ${k}`);
  }
});

// ---------- How it works (Task 5) ----------
const howJson = JSON.parse(readFileSync(new URL('../src/data/content/how-it-works.json', import.meta.url), 'utf8'));

test('pipeline uses json copy', () => {
  const h = decode(html());
  assert.ok(h.includes(howJson.heading), 'heading');
  assert.equal(howJson.steps.length, 4);
  for (const s of howJson.steps) {
    assert.ok(h.includes(s.title), s.title);
    assert.ok(h.includes(s.body), s.body);
  }
});

test('pipeline labels', () => {
  for (const l of ['INPUT', 'DETECT', 'RESHAPE', 'REACH']) assert.match(html(), new RegExp(`>${l}<`));
});
