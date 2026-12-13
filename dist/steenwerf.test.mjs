import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {
  PARTS, HOME_LAYOUT, SHED_LAYOUT, STARTER_STOCK, STARTING_BALANCE, QUEST_REWARD,
  PARCEL, KORENBLOEM_ASSETS, BUILD_ZONE_HALF,
  captureBuildSnapshot, restoreBuildSnapshot,
  initialState, restoreState, awardQuest, awardCityQuest, buyPart, canPlace, STORAGE_KEY
} from './steenwerf-core.js';

const index = JSON.parse(await readFile(
  new URL('./catalogus/index.json', import.meta.url), 'utf8'
));
const byId = new Map(index.items.map(item => [item.id, item]));

test('bouwdelen zijn vastgepind op de bestaande catalogusversies', async () => {
  for (const part of PARTS) {
    if (part.builtin) { assert.ok(part.bounds.size.every(n => n > 0)); continue; }
    if (part.modelPath) {
      const pin = KORENBLOEM_ASSETS[part.id];
      assert.ok(pin, `assetpin mist voor ${part.id}`);
      assert.equal(pin.path, part.modelPath);
      assert.equal(part.version, '1.0.0');
      assert.ok(part.bounds?.size?.every(n => n > 0));
      const bytes = await readFile(new URL(`./kromme-erf/web/${part.id.slice(3)}.glb`, import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), pin.sha256, part.id);
      continue;
    }
    const item = byId.get(part.id);
    assert.ok(item, `catalogus mist ${part.id}`);
    assert.equal(item.version, part.version);
    assert.ok(item.bounds?.size?.every(n => n > 0));
    assert.ok(item.variants?.lite || item.variants?.full);
    const model = item.variants.lite || item.variants.full;
    await access(new URL(`./${model.path}`, import.meta.url));
  }
});

test('proefopdracht verdient eenmaal testdukaten; het huisje moet zelf worden gekocht', () => {
  const state = initialState();
  assert.equal(state.balance, STARTING_BALANCE);
  assert.equal(awardQuest(state, 24), false);
  assert.equal(awardQuest(state, 36), true);
  assert.equal(awardQuest(state, 36), false);
  assert.equal(state.balance, STARTING_BALANCE + QUEST_REWARD);
  assert.deepEqual(state.stock, initialState().stock);
});

test('het voorbeeldhuis past precies binnen het demo-tegoed', () => {
  const state = initialState();
  awardQuest(state, 36);
  const price = HOME_LAYOUT.reduce((sum, piece) =>
    sum + PARTS.find(part => part.id === piece.partId).price, 0);
  assert.equal(price, STARTING_BALANCE + QUEST_REWARD);
  for (const piece of HOME_LAYOUT) assert.equal(buyPart(state, piece.partId), true);
  assert.equal(state.balance, 0);
  assert.equal(state.stock.blind, STARTER_STOCK.blind + 4);
  assert.equal(state.stock.raam, STARTER_STOCK.raam + 1);
  assert.equal(state.stock.deur, STARTER_STOCK.deur + 1);
  assert.equal(state.stock.dakpannen, 1);
});

test('voorraad kan niet onder nul en het raster laat de voorbeeldindeling toe', () => {
  const state = initialState();
  assert.equal(buyPart(state, 'dakpannen'), false);

  const placed = [];
  for (const [i, item] of HOME_LAYOUT.entries()) {
    const spec = PARTS.find(part => part.id === item.partId);
    const candidate = { ...item, key: `p${i}`, version: spec.version };
    assert.equal(canPlace(candidate, placed, byId), true, item.partId);
    placed.push(candidate);
  }

  const duplicate = { ...placed[0], key: 'duplicate' };
  assert.equal(canPlace(duplicate, placed, byId), false);
  assert.equal(STORAGE_KEY, 'sleutelstad:steenwerf:v1');
});

test('opslag wordt beperkt tot het schema van deze proef', () => {
  const state = restoreState({
    schema: 1,
    balance: 7,
    jobDone: true,
    stock: { blind: 2 },
    pieces: [{ key: 'x', partId: 'deur', version: '1.0.0', ix: 0, iz: 2, turn: 0 }]
  });
  assert.equal(state.balance, 7);
  assert.equal(state.jobDone, true);
  assert.equal(state.stock.blind, 2 + STARTER_STOCK.blind);
  assert.equal(state.pieces.length, 1);
  assert.equal(restoreState({ schema: 99 }).balance, STARTING_BALANCE);
});

test('oud opgeslagen werk en voorraad blijven staan; de startset wordt één keer toegevoegd', () => {
  const old = restoreState({
    schema: 1, balance: 7, stock: { blind: 2 },
    pieces: [{ key: 'oud', partId: 'deur', version: '1.0.0', ix: 0, iz: 2, turn: 0 }]
  });
  assert.equal(old.balance, 7);
  assert.equal(old.pieces[0].key, 'oud');
  assert.equal(old.stock.blind, 2 + STARTER_STOCK.blind);
  assert.equal(old.starterKitGranted, true);

  const nextLoad = restoreState({
    schema: 1, balance: old.balance, stock: old.stock,
    starterKitGranted: true, pieces: old.pieces
  });
  assert.equal(nextLoad.stock.blind, old.stock.blind);
});

test('de gratis losse set past als handmatig gebouwd schuurtje', () => {
  const placed = [];
  for (const [i, part] of SHED_LAYOUT.entries()) {
    const spec = PARTS.find(item => item.id === part.partId);
    const candidate = { ...part, key: `shed-${i}`, version: spec.version };
    assert.equal(canPlace(candidate, placed, byId), true, part.partId);
    placed.push(candidate);
  }
  assert.equal(placed.length, 12);
  assert.equal(new Set(placed.map(piece => piece.key)).size, placed.length);
});

test('ongedaan herstelt bouwdeel en voorraad zonder een latere aankoop terug te draaien', () => {
  const state = initialState();
  const piece = {
    key: 'vloer-1', partId: 'vloer-vlonder', version: '1.0.0',
    ix: 0, iz: -1, turn: 0
  };
  const undo = captureBuildSnapshot([piece], { 'vloer-vlonder': -1 });

  state.stock['vloer-vlonder'] -= 1; // plaatsen
  assert.equal(buyPart(state, 'vloer-vlonder'), true); // latere aankoop
  const balanceAfterPurchase = state.balance;

  const restored = restoreBuildSnapshot(state, undo);
  assert.deepEqual(restored, [piece]);
  assert.equal(state.stock['vloer-vlonder'], STARTER_STOCK['vloer-vlonder'] + 1);
  assert.equal(state.balance, balanceAfterPurchase);
  assert.equal(new Set(restored.map(item => item.key)).size, restored.length);
});


test('een oude stadswerf-save migreert naar de benoemde 500m-kavel zonder wallet- of bouwwerkverlies', () => {
  const old = restoreState({
    schema: 1, balance: 41, jobDone: true, cityRewardDone: true, starterKitGranted: true,
    stock: { blind: 2, 'dakpaneel-links': 1 },
    pieces: [{ key: 'oud-deur', partId: 'deur', version: '1.0.0', ix: 0, iz: 2, turn: 0 }]
  });
  assert.deepEqual(
    { id: old.parcel.id, version: old.parcel.version, name: old.parcel.name,
      width: old.parcel.width, depth: old.parcel.depth, units: old.parcel.units },
    { id: PARCEL.id, version: '1.0.0', name: 'Het Kromme Erf · De Steenwerf',
      width: 500, depth: 500, units: 'm' }
  );
  assert.equal(old.balance, 41);
  assert.equal(old.jobDone, true);
  assert.equal(old.cityRewardDone, true);
  assert.equal(old.stock.blind, 2);
  assert.equal(old.pieces[0].key, 'oud-deur');
  assert.equal(old.pieces[0].x, 0);
  assert.equal(old.pieces[0].z, 2.4);
  assert.equal(old.pieces[0].rotationY, 0);

  const roundTrip = restoreState(JSON.parse(JSON.stringify({
    ...old, schema: 2, parcel: { ...old.parcel, name: 'Edwins bouwkavel' }
  })));
  assert.equal(roundTrip.parcel.name, 'Edwins bouwkavel');
  assert.equal(roundTrip.balance, 41);
  assert.equal(roundTrip.cityRewardDone, true);
  assert.equal(roundTrip.pieces[0].key, 'oud-deur');
  assert.equal(roundTrip.pieces[0].x, 0);
  assert.equal(roundTrip.pieces[0].z, 2.4);
});

test('Korenbloem plus straatbank volgen dezelfde winkel, voorraad, plaatsing en undo-regels', () => {
  const state = initialState();
  assert.equal(state.schema, 2);
  assert.equal(awardQuest(state, 36), true);
  assert.equal(awardCityQuest(state), true);
  const balanceAfterRewards = state.balance;
  for (const id of ['kb-vloer', 'kb-wand', 'bank']) assert.equal(buyPart(state, id), true, id);
  assert.equal(awardCityQuest(state), false);
  assert.equal(state.balance, balanceAfterRewards - 10);

  const floor = { key: 'floor-kb', partId: 'kb-vloer', version: '1.0.0', ix: 0, iz: 0, turn: 0 };
  const wall = { key: 'wall-kb', partId: 'kb-wand', version: '1.0.0', ix: 0, iz: 2, turn: 0 };
  const roof = { key: 'roof-kb', partId: 'kb-dakvlak', version: '1.0.0', ix: 0, iz: 2, turn: 0 };
  const bench = { key: 'street-bench', partId: 'bank', version: '1.0.0', ix: 2, iz: 0, turn: 0 };
  assert.equal(canPlace(floor, [], byId), true);
  assert.equal(canPlace(wall, [floor], byId), true);
  assert.equal(canPlace(roof, [floor, wall], byId), true);
  assert.equal(canPlace(bench, [floor, wall, roof], byId), true);
  assert.equal(canPlace({ ...bench, key: 'blocked-bench', ix: 0, iz: 2 }, [floor, wall, roof], byId), false);
  assert.equal(canPlace({ ...wall, key: 'connected-wall', ix: 2 }, [floor, wall], byId), true);
  assert.equal(canPlace({ ...wall, key: 'outside', ix: 10 }, [floor, wall], byId), false);

  const snapshot = captureBuildSnapshot([floor, wall, roof, bench], { bank: -1 });
  state.stock.bank -= 1;
  const afterUndo = restoreBuildSnapshot(state, snapshot);
  assert.deepEqual(afterUndo.map(piece => piece.partId), ['kb-vloer', 'kb-wand', 'kb-dakvlak', 'bank']);
  assert.equal(state.stock.bank, 1);
  assert.equal(state.balance, balanceAfterRewards - 10);
  assert.equal(BUILD_ZONE_HALF, 12);
  assert.equal(STORAGE_KEY, 'sleutelstad:steenwerf:v1');
});
