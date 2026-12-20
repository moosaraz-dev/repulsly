import { test } from 'node:test';
import assert from 'node:assert/strict';
import { platforms } from '../src/data/platforms.ts';

test('six platforms in order', () => {
  assert.deepEqual(platforms.map((p) => p.key), ['facebook', 'instagram', 'youtube', 'x', 'linkedin', 'blog']);
  assert.deepEqual(platforms.map((p) => p.name), ['Facebook', 'Instagram', 'YouTube', 'X', 'LinkedIn', 'Blog']);
});

test('tips match spec', () => {
  assert.deepEqual(platforms.map((p) => p.tip), ['Reels', 'Reels · Carousels', 'Shorts', 'Threads', 'Posts', 'Articles']);
});

test('colours match spec', () => {
  assert.deepEqual(platforms.map((p) => p.color), ['#1877F2', '#DD2A7B', '#FF0000', '#0F1419', '#0A66C2', '#10B981']);
});
