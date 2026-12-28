// Run with: node --experimental-strip-types --test tests/spoilers.test.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { hideScores } from '../src/lib/sports/spoilers.ts';

test('scores are hidden as the shared vectors say', () => {
  const vectors = JSON.parse(
    readFileSync(new URL('./score_vectors.json', import.meta.url), 'utf8')
  ) as [string, string][];
  for (const [given, wanted] of vectors)
    assert.equal(hideScores(given), wanted, given);
});
