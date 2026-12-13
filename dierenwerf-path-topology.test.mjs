import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePathLayout, componentForKey, pathPorts, validatePathEdit
} from './dist/dierenwerf-path-topology.js';

const p = (key, asset, ix, iz, turn = 0) => ({ key, asset, ix, iz, turn });
const westGate = (ix = 0, iz = 0) => ({ key: 'poort-w', kind: 'gate', ix, iz, turn: 1 });
const line = [
  p('a', 'pad-recht', 0, 0),
  p('b', 'pad-recht', 1, 0),
  p('c', 'pad-recht', 2, 0)
];
const gate = [westGate()];

test('poorten volgen de gedraaide geometrie', () => {
  assert.deepEqual(pathPorts(p('s', 'pad-recht', 0, 0, 0)).sort(), ['E', 'W']);
  assert.deepEqual(pathPorts(p('s', 'pad-recht', 0, 0, 1)).sort(), ['N', 'S']);
  assert.deepEqual(pathPorts(p('c', 'pad-hoek', 0, 0, 0)).sort(), ['N', 'W']);
  assert.deepEqual(pathPorts(p('c', 'pad-hoek', 0, 0, 1)).sort(), ['E', 'N']);
});

test('een passend pad aan de poort verbindt de hele tak', () => {
  const state = analyzePathLayout(line, gate);
  assert.deepEqual([...state.connectedKeys].sort(), ['a', 'b', 'c']);
  assert.equal(state.legacyKeys.size, 0);
});

test('een verkeerd gerichte aansluiting wordt niet verbonden', () => {
  const state = analyzePathLayout([p('wrong', 'pad-recht', 0, 0, 1)], gate);
  assert.equal(state.connectedKeys.size, 0);
  assert.equal(state.legacyKeys.has('wrong'), true);
});

test('een los nieuw stuk wordt geweigerd', () => {
  const candidate = [...line, p('far', 'pad-recht', 5, 5)];
  const result = validatePathEdit(line, candidate, gate, gate, { requireConnectedKey: 'far' });
  assert.equal(result.ok, false);
});

test('middenstuk verwijderen wordt geweigerd; eindstuk verwijderen mag', () => {
  assert.equal(validatePathEdit(line, [line[0], line[2]], gate, gate).ok, false);
  assert.equal(validatePathEdit(line, [line[0], line[1]], gate, gate).ok, true);
});

test('draaien wordt geaccepteerd met geldige alternatieve poort en anders geweigerd', () => {
  const one = [p('one', 'pad-recht', 0, 0)];
  const northGate = { key: 'poort-n', kind: 'gate', ix: 0, iz: 0, turn: 0 };
  assert.equal(
    validatePathEdit(one, [p('one', 'pad-recht', 0, 0, 1)],
      [westGate(), northGate], [westGate(), northGate],
      { requireConnectedKey: 'one' }).ok,
    true
  );
  assert.equal(
    validatePathEdit(one, [p('one', 'pad-recht', 0, 0, 1)],
      [westGate()], [westGate()], { requireConnectedKey: 'one' }).ok,
    false
  );
});

test('verplaatsen naar aansluiting mag; verplaatsen naar losse plek niet', () => {
  const paths = [
    p('a', 'pad-recht', 4, 0), p('b', 'pad-recht', 5, 0), p('c', 'pad-recht', 6, 0)
  ];
  const validMove = [paths[0], paths[1], p('c', 'pad-recht', 3, 0)];
  const invalidMove = [paths[0], paths[1], p('c', 'pad-recht', 0, 6)];
  assert.equal(validatePathEdit(paths, validMove, [westGate(4)], [westGate(4)],
    { requireConnectedKey: 'c' }).ok, true);
  assert.equal(validatePathEdit(paths, invalidMove, [westGate(4)], [westGate(4)],
    { requireConnectedKey: 'c' }).ok, false);
});

test('oude losse paden blijven herkenbaar en kunnen via een geldige draai worden hersteld', () => {
  const connected = [p('a', 'pad-recht', 0, 0), p('b', 'pad-recht', 1, 0)];
  const old = p('old', 'pad-recht', 2, 0, 1);
  const before = [...connected, old];
  const state = analyzePathLayout(before, gate);
  assert.equal(state.legacyKeys.has('old'), true);
  assert.equal(componentForKey(state, 'old').legacy, true);

  const repaired = [...connected, p('old', 'pad-recht', 2, 0, 0)];
  assert.equal(validatePathEdit(before, repaired, gate, gate,
    { requireConnectedKey: 'old' }).ok, true);
});

test('een losse oude tak wordt alleen als volledige tak expliciet verwijderd', () => {
  const oldBranch = [p('old-a', 'pad-recht', 5, 5), p('old-b', 'pad-recht', 6, 5)];
  const before = [...line, ...oldBranch];
  const allow = new Set(['old-a', 'old-b']);
  assert.equal(validatePathEdit(before, line, gate, gate,
    { allowLegacyRemovalKeys: allow }).ok, true);
  assert.equal(validatePathEdit(before, [...line, oldBranch[1]], gate, gate,
    { allowLegacyRemovalKeys: allow }).ok, false);
});

test('een poort verwijderen die het enige toegangspunt is wordt geweigerd', () => {
  assert.equal(validatePathEdit(line, line, gate, []).ok, false);
});

test('een dicht hek tussen twee padstukken mag de route niet doorsnijden', () => {
  const fence = { kind: 'fence', ix: 1, iz: 0, turn: 1 };
  assert.equal(validatePathEdit(line, line, gate, [...gate, fence]).ok, false);
});

test('zonder poort kan een nieuw pad niet starten', () => {
  assert.equal(validatePathEdit([], [line[0]], [], [], { requireConnectedKey: 'a' }).ok, false);
});
