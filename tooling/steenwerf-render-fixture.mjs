// Reproducible, synthetic renderer fixture. Emits a save to stdout only.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PARTS, initialState, grantLocalTestDukaten, buyPart, canPlace, restoreState } from '../dist/steenwerf-core.js';

const {items} = JSON.parse(await readFile(new URL('../dist/catalogus/index.json', import.meta.url), 'utf8'));
const catalog = new Map(items.map(item => [item.id, item]));
const state = initialState();
grantLocalTestDukaten(state, 'localhost');
const positions = [
  ['kb-vloer',-1,-1], ['kb-vloer',1,-1], ['kb-vloer',-1,1], ['kb-vloer',1,1],
  ['kb-deur',-1,2], ['kb-wand',1,2], ['kb-raam',-1,-2,2], ['kb-wand',1,-2,2],
  ['kb-wand',-2,-1,3], ['kb-wand',2,-1,1], ['kb-wand',-2,1,3], ['kb-wand',2,1,1],
  ['kb-zadeldak-48',0,0], ['leestafel',1,-1,1],
];
positions.forEach(([partId,ix,iz,turn=0], index) => {
  const part = PARTS.find(value => value.id === partId);
  assert.ok(part, partId);
  const piece = {key:'render-'+index,partId,version:part.version,ix,iz,turn};
  assert.ok(buyPart(state,partId), 'koop '+partId);
  assert.ok(canPlace(piece,state.pieces,catalog), 'plaats '+piece.key);
  state.stock[partId]--;
  state.pieces.push(piece);
});
const saved = restoreState(JSON.parse(JSON.stringify(state)));
assert.equal(saved.pieces.length, 14);
assert.equal(saved.balance, 438);
console.log(JSON.stringify(saved));
