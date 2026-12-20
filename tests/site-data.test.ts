import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withHowItWorksDefaults, HOW_IT_WORKS_HEADING } from '../src/lib/content-defaults.ts';

test('heading defaults when missing', () => {
  assert.equal(HOW_IT_WORKS_HEADING, 'Record once. The engine handles the rest.');
  assert.equal(withHowItWorksDefaults({ steps: [] }).heading, HOW_IT_WORKS_HEADING);
});

test('heading defaults when blank', () => {
  assert.equal(withHowItWorksDefaults({ heading: '  ', steps: [] }).heading, HOW_IT_WORKS_HEADING);
});

test('heading from CMS is kept', () => {
  assert.equal(withHowItWorksDefaults({ heading: 'Mine', steps: [] }).heading, 'Mine');
});
