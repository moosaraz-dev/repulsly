import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderEye } from '../src/lib/eye.ts';

const base = { id: 'e', cx: 100, cy: 100, r: 50 };

test('is deterministic', () => {
  assert.equal(renderEye(base), renderEye(base));
});

test('draws the requested fibres', () => {
  const out = renderEye({ ...base, fibers: 140 });
  assert.equal(out.match(/class="fib"/g)?.length, 140);
});

test('defaults to 170 fibres', () => {
  assert.equal(renderEye(base).match(/class="fib"/g)?.length, 170);
});

test('has no dashed ring', () => {
  const withoutVeins = renderEye(base).replace(/<path[^>]*class="vein"[^>]*\/>/g, '');
  assert.doesNotMatch(withoutVeins, /stroke-dasharray/);
});

test('pupil loop matches spec', () => {
  const out = renderEye(base);
  assert.match(out, /keyTimes="0;\.14;\.42;\.8;1"/);
  assert.match(out, /attributeName="r" values="21\.00;9\.50;9\.50;21\.00;21\.00"/);
});

test('all keyTimes are valid', () => {
  const out = renderEye(base);
  const lists = [...out.matchAll(/keyTimes="([^"]+)"/g)].map((m) => m[1].split(';').map(Number));
  assert.ok(lists.length > 0);
  for (const k of lists) {
    assert.equal(k[0], 0, `starts at 0: ${k}`);
    assert.equal(k.at(-1), 1, `ends at 1: ${k}`);
    for (let i = 1; i < k.length; i++) assert.ok(k[i] >= k[i - 1] && k[i] <= 1, `ascending, ≤1: ${k}`);
  }
});

test('ids are scoped', () => {
  const ids = (s: string) => new Set([...s.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  const a = ids(renderEye({ ...base, id: 'a' }));
  const b = ids(renderEye({ ...base, id: 'b' }));
  assert.ok(a.size > 0);
  for (const id of a) assert.ok(!b.has(id), `shared id ${id}`);
});

test('static mode has no animation', () => {
  const out = renderEye({ ...base, animated: false });
  assert.doesNotMatch(out, /<animate/);
  assert.doesNotMatch(out, /class="(vein|iris-turn|iris-flex)/);
  assert.match(out, /<circle[^>]*r="15\.00"[^>]*fill="url\(#pu-e\)"/);
});

test('no hard white catchlight dot', () => {
  assert.doesNotMatch(renderEye(base), /<circle[^>]*fill="#fff" opacity="\.9"/);
});

test('small detail draws a lighter eye without changing the default', () => {
  const full = renderEye(base);
  const small = renderEye({ ...base, detail: 'small' });
  assert.ok(small.length < full.length * 0.75, `${small.length} vs ${full.length}`);
  assert.equal(renderEye({ ...base, detail: 'full' }), full);
});
