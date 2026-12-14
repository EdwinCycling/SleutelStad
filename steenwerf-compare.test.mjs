import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Steenwerf opts into the shared comparison gate and keeps the controls hidden by default', async () => {
  const script = await readFile(new URL('./dist/steenwerf.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('./dist/steenwerf.html', import.meta.url), 'utf8');
  assert.match(script, /if \(localComparisonEnabled\(location\)\) wireRendererComparison\(\)/);
  assert.match(script, /chooseStreetRenderer\(mode,/);
  assert.match(html, /id="werf-render-compare" hidden/);
});

test('Steenwerf rapporteert mediane en langzame beeldtijden per bewegingsproef', async () => {
  const { summarizeFrameTimes } = await import('./dist/steenwerf-frame-times.js').catch(() => ({}));
  assert.equal(typeof summarizeFrameTimes, 'function');
  assert.equal(summarizeFrameTimes([12, 14]), null);
  const durations = [...Array(55).fill(16), ...Array(5).fill(42), NaN, -1];
  assert.deepEqual(summarizeFrameTimes(durations), {count:60, median:16, p95:42});
});
