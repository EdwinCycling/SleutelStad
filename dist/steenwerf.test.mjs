import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {
  PARTS, HOME_LAYOUT, SHED_LAYOUT, ROOM_ROOF, hasRoomRoofSupports, STARTER_STOCK, STARTING_BALANCE, QUEST_REWARD, LOCAL_TEST_DUKATEN,
  PARCEL, KORENBLOEM_ASSETS, BUILD_ZONE_HALF,
  captureBuildSnapshot, restoreBuildSnapshot,
  initialState, restoreState, grantLocalTestDukaten, awardQuest, awardCityQuest, buyPart, canPlace, STORAGE_KEY,
  walkCollisionShapes, isWalkBlocked
} from './steenwerf-core.js';

const index = JSON.parse(await readFile(
  new URL('./catalogus/index.json', import.meta.url), 'utf8'
));
const byId = new Map(index.items.map(item => [item.id, item]));

test('bouwdelen zijn vastgepind op de bestaande catalogusversies', async () => {
  for (const part of PARTS) {
    if (part.builtin) { assert.ok(part.bounds.size.every(n => n > 0)); continue; }
    if (part.modelPath) {
      const pin = KORENBLOEM_ASSETS[part.id] || (part.sha256 && {path:part.modelPath,sha256:part.sha256});
      assert.ok(pin, `assetpin mist voor ${part.id}`);
      assert.equal(pin.path, part.modelPath);
      assert.match(part.version, /^1\.\d+\.\d+$/);
      assert.ok(part.bounds?.size?.every(n => n > 0));
      const bytes = await readFile(new URL(`./models/${part.modelPath}`, import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), pin.sha256, part.id);
      if(part.fullPath){
        assert.match(part.fullSha256,/^[a-f0-9]{64}$/);
        assert.equal(createHash('sha256').update(await readFile(new URL(`./models/${part.fullPath}`,import.meta.url))).digest('hex'),part.fullSha256);
      }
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

test('Korenbloemdeur houdt jamben vast, opent alleen de twee bladeren en gebruikt bewaarde draaiing', () => {
  const geometry = new Map(byId);
  for (const part of PARTS) {
    if (part.bounds) geometry.set(part.id, {
      version: part.version, bounds: part.bounds, sockets: part.sockets || {}
    });
  }
  const door = { key: 'door-a', partId: 'kb-deur', version: '1.0.0', ix: 0, iz: 0, turn: 0 };
  const wall = { key: 'wall-a', partId: 'kb-wand', version: '1.0.0', ix: 0, iz: 2, turn: 0 };
  const closed = walkCollisionShapes([door, wall], geometry);
  assert.equal(closed.filter(shape => shape.kind === 'door-frame').length, 2);
  assert.equal(closed.filter(shape => shape.kind === 'door-leaf').length, 2);
  assert.equal(isWalkBlocked(0, 0, 0.24, closed), true);
  assert.equal(isWalkBlocked(-0.95, 0, 0.24, closed), true); // left jamb
  assert.equal(isWalkBlocked(0, 2.4, 0.24, closed), true); // attached wall

  const open = walkCollisionShapes([door, wall], geometry, new Set(['door-a']));
  assert.equal(open.filter(shape => shape.kind === 'door-frame').length, 2);
  assert.equal(open.filter(shape => shape.kind === 'door-leaf').length, 0);
  assert.equal(isWalkBlocked(0, 0, 0.24, open), false);
  assert.equal(isWalkBlocked(-0.95, 0, 0.24, open), true); // jamb still blocks
  assert.equal(isWalkBlocked(0, 2.4, 0.24, open), true); // wall still blocks

  const turned = walkCollisionShapes([{ ...door, turn: 1 }], geometry);
  assert.equal(isWalkBlocked(0.1, 0, 0.24, turned), true);
  assert.equal(isWalkBlocked(1, 0, 0.24, turned), false);

  const oldDoor = { key: 'old-door', partId: 'deur', version: '1.0.0', ix: 3, iz: 0, turn: 0 };
  const oldDoorShapes = walkCollisionShapes([oldDoor], geometry, new Set(['old-door']));
  assert.equal(oldDoorShapes.length, 1);
  assert.equal(oldDoorShapes[0].kind, 'wall');
});

test('een kamer sluit rondom en is met gekochte onderdelen te bouwen', () => {
  const state = initialState();
  grantLocalTestDukaten(state, 'localhost');
  const placed = state.pieces;
  const add = (partId, ix, iz, turn = 0) => {
    const part = PARTS.find(item => item.id === partId);
    const candidate = { key: `room-${placed.length}`, partId, version: part.version, ix, iz, turn };
    buyPart(state, partId);
    assert.equal(state.stock[partId], 1);
    assert.equal(canPlace(candidate, placed, byId), true, `${partId} op ${ix},${iz}, draai ${turn}`);
    state.stock[partId]--;
    placed.push(candidate);
    return candidate.key;
  };

  for (const [ix, iz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) add('kb-vloer', ix, iz);
  const door = add('kb-deur', -1, 2);
  add('kb-wand', 1, 2);
  add('kb-raam', -1, -2, 2);
  add('kb-wand', 1, -2, 2);
  for (const iz of [-1, 1]) {
    add('kb-wand', -2, iz, 3);
    add('kb-wand', 2, iz, 1);
  }

  assert.equal(placed.length, 12);
  assert.equal(state.balance, STARTING_BALANCE + LOCAL_TEST_DUKATEN - 46);
  const restored = restoreState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.pieces.map(({key, partId, version, ix, iz, turn}) => ({key, partId, version, ix, iz, turn})), placed);
  assert.deepEqual(restored.stock, state.stock);
  assert.equal(restored.balance, state.balance);
  const closed = walkCollisionShapes(restored.pieces, byId);
  const opened = walkCollisionShapes(restored.pieces, byId, new Set([door]));
  const radius = 0.24;
  for (let d = -2.4; d <= 2.4; d += 0.12) {
    for (const [x, z] of [[d, 2.4], [d, -2.4], [2.4, d], [-2.4, d]]) {
      assert.equal(isWalkBlocked(x, z, radius, closed), true, `gat bij ${x},${z}`);
    }
  }
  assert.equal(isWalkBlocked(-1.2, 2.4, radius, opened), false);
  assert.equal(isWalkBlocked(1.2, 2.4, radius, opened), true);
  assert.equal(isWalkBlocked(0, 0, radius, opened), false);
  const roof = {key: 'test-roof', partId: ROOM_ROOF.id, version: '1.0.0', ix: 0, iz: 0, turn: 0};
  assert.equal(canPlace(roof, [], byId), false);
  assert.equal(canPlace({...roof, ix: 1}, placed, byId), false);
  assert.equal(canPlace(roof, placed, byId), true);
  assert.equal(canPlace({...roof, key: 'twin'}, [...placed, roof], byId), false);
  assert.equal(hasRoomRoofSupports(roof, placed.slice(0,-1)), false);
  const complete = restoreState(JSON.parse(JSON.stringify({...state, pieces: [...placed, roof]})));
  assert.equal(complete.pieces.at(-1).partId, ROOM_ROOF.id);
  assert.deepEqual(walkCollisionShapes(complete.pieces, byId, new Set([door])), opened);
});

test('de leestafel is koopbaar, draaibaar en vormt een echt obstakel na herladen', () => {
  const state = initialState();
  grantLocalTestDukaten(state, 'localhost');
  const start = state.balance;
  const table = {key: 'table', partId: 'leestafel', version: '1.0.0', ix: 1, iz: -1, turn: 1};
  assert.equal(buyPart(state, table.partId), true);
  assert.equal(state.balance, start - 6);
  assert.equal(canPlace(table, [], byId), true);
  assert.equal(canPlace({...table, key: 'other'}, [table], byId), false);
  const prePlace = captureBuildSnapshot(state.pieces, {leestafel: -1});
  state.stock.leestafel--;
  state.pieces.push(table);
  const restored = restoreState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.pieces, [{...table, x:1.2, z:-1.2, rotationY:Math.PI / 2}]);
  assert.equal(restored.stock.leestafel, 0);
  assert.equal(restored.balance, start - 6);
  const shapes = walkCollisionShapes(restored.pieces, byId);
  assert.equal(isWalkBlocked(1.2, -1.2, .24, shapes), true);
  assert.equal(isWalkBlocked(0, -1.2, .24, shapes), false);
  restored.pieces = restoreBuildSnapshot(restored, prePlace);
  assert.equal(restored.stock.leestafel, 1);
  assert.equal(restored.pieces.length, 0);
});

test('parket en boekenkast gebruiken de gewone voorraad zonder kavelstukken te overlappen', () => {
  const state = initialState();
  grantLocalTestDukaten(state, 'localhost');
  const start = state.balance;
  const piece = (partId, key, ix, iz, turn = 0) => ({partId, key, ix, iz, turn, version:'1.0.0'});
  const parquet = piece('parket','vloer',-1,-1);
  const cupboard = piece('kast','kast',-1,-1,1);
  assert.equal(buyPart(state,'parket'), true);
  assert.equal(buyPart(state,'kast'), true);
  assert.equal(state.balance, start - 12);
  assert.equal(canPlace(parquet, [], byId), true);
  assert.equal(canPlace(piece('kb-vloer','overlap',0,-1),[parquet],byId),false);
  assert.equal(canPlace(piece('parket','overlap',0,-1),[piece('kb-vloer','hout',-1,-1)],byId),false);
  assert.equal(canPlace(piece('parket','naast',1,-1),[parquet],byId),true);
  assert.equal(canPlace(cupboard,[parquet],byId),true);
  const saved = restoreState({...state,pieces:[parquet,cupboard]});
  assert.equal(saved.pieces.length, 2);
  assert.equal(isWalkBlocked(-1.2,-1.2,.24,walkCollisionShapes(saved.pieces,byId)),true);
  assert.equal(isWalkBlocked(-.5,-1.2,.24,walkCollisionShapes(saved.pieces,byId)),false);
});

test('alleen geldige binnenafwerking op Korenbloemwanden overleeft opslag, draaien en undo', () => {
  const part=(key,partId,finish,turn=0)=>({key,partId,finish,turn,version:'1.0.0',ix:0,iz:0});
  const first=part('first','kb-wand','saliegroen');
  const records=[first,part('second','kb-wand','linnen',2),
    part('old','kb-wand',undefined),part('unknown','kb-wand','aftermarket'),
    part('door','kb-deur','saliegroen')];
  const state=restoreState({...initialState(),pieces:records});
  assert.deepEqual(state.pieces.map(p=>p.finish),['saliegroen','linnen',undefined,undefined,undefined]);
  assert.equal(state.pieces[1].turn,2);
  const old=captureBuildSnapshot(state.pieces);
  state.pieces[0].finish='linnen';
  assert.equal(restoreBuildSnapshot(state,old)[0].finish,'saliegroen');
});
