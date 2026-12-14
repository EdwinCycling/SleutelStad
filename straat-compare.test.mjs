import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseStreetRenderer, FIXED_COMPARE_CAMERA, localComparisonEnabled } from './dist/straat-compare.js';

const location = url => new URL(url);

test('comparison is enabled only for localhost with the explicit flag', () => {
  assert.equal(localComparisonEnabled(location('http://localhost:4173/straat.html?vergelijk=1')), true);
  assert.equal(localComparisonEnabled(location('http://127.0.0.1:4173/straat.html?vergelijk=1')), true);
  assert.equal(localComparisonEnabled(location('http://[::1]:4173/straat.html?vergelijk=1')), true);
  assert.equal(localComparisonEnabled(location('http://localhost:4173/straat.html')), false);
  assert.equal(localComparisonEnabled(location('https://sleutelstad.netlify.app/straat.html?vergelijk=1')), false);
  assert.equal(localComparisonEnabled(location('http://192.168.1.5/straat.html?vergelijk=1')), false);
});

test('comparison camera fixes the same oblique viewpoint about 14.5 m along the route', () => {
  assert.equal(FIXED_COMPARE_CAMERA.distance, 14.5);
  assert.ok(FIXED_COMPARE_CAMERA.yaw > 0 && FIXED_COMPARE_CAMERA.pitch > 0);
});

test('Canvas mode never attempts WebGL', () => {
  let webglCalls = 0;
  const result = chooseStreetRenderer('canvas', {
    createCanvas: () => ({ renderer: 'canvas', canvas: 'canvas-element' }),
    createWebGL: () => { webglCalls++; throw new Error('must not run'); }
  });
  assert.equal(webglCalls, 0);
  assert.equal(result.mode, 'canvas');
  assert.equal(result.fallback, false);
});

test('WebGL2 is selectable only after the depth verification succeeds', () => {
  const renderer = { id: 'three-webgl2' };
  const result = chooseStreetRenderer('webgl2', {
    createCanvas: () => ({ renderer: 'canvas', canvas: 'fallback' }),
    createWebGL: () => ({ renderer, canvas: 'webgl-canvas' }),
    verifyWebGL: value => value === renderer
  });
  assert.equal(result.renderer, renderer);
  assert.equal(result.canvas, 'webgl-canvas');
  assert.equal(result.mode, 'webgl2');
  assert.equal(result.fallback, false);
});

test('missing WebGL2/depth test falls back cleanly and disposes the failed renderer', () => {
  let disposed = false;
  const result = chooseStreetRenderer('webgl2', {
    createCanvas: () => ({ renderer: 'canvas', canvas: 'fresh-2d-canvas' }),
    createWebGL: () => ({ renderer: { dispose: () => { disposed = true; } }, canvas: 'failed-webgl-canvas' }),
    verifyWebGL: () => false
  });
  assert.equal(disposed, true);
  assert.equal(result.renderer, 'canvas');
  assert.equal(result.canvas, 'fresh-2d-canvas');
  assert.equal(result.mode, 'canvas');
  assert.equal(result.fallback, true);
  assert.match(result.reason, /Canvas blijft actief/);
});

test('a WebGL constructor failure is caught and still returns Canvas', () => {
  const result = chooseStreetRenderer('webgl2', {
    createCanvas: () => ({ renderer: 'canvas', canvas: 'fresh-2d-canvas' }),
    createWebGL: () => { throw new Error('no WebGL2'); }
  });
  assert.equal(result.mode, 'canvas');
  assert.equal(result.fallback, true);
});
