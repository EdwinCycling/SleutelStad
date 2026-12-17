import {SHARED_YARD_PARTS} from './steenwerf-gedeelde-delen.js';
import {normalizeComo} from './como-quests.js';
import {entryGate} from './steenwerf-poort.js';
import {YARD_CELL,ZONE_HALF,ZONE_GRID_HALF,EXPANSION_ID,LARGE_EXPANSION_ID,yardZones,placementCell,placementBounds,extensionPathReserved} from './steenwerf-zones.js';
import {FARM_PARTS} from './steenwerf-erfdelen.js';
import { savedWallFinish } from './steenwerf-finish.js';
import {PARKSPOOR_PARTS as PARKSPOOR_BASE_PARTS} from './parkspoor-data.js';
import {SPRINTER_PARTS} from './parkspoor-sprinter-data.js';
import {PARK_COACH,canCoupleParkCoach} from './parkspoor-train.js';
const PARKSPOOR_PARTS=Object.freeze([...PARKSPOOR_BASE_PARTS,...SPRINTER_PARTS]);
export const STORAGE_KEY = 'sleutelstad:steenwerf:v1';
export const CELL = YARD_CELL;
export const GRID_LIMIT = ZONE_GRID_HALF;
export const BUILD_ZONE_HALF = ZONE_HALF;
export const PLACEMENT_LIMIT = 3000;
export const placementLimit=()=>PLACEMENT_LIMIT;
// School yards still store pieces and history in one Firestore document.
export const schoolPlacementLimit=parcel=>yardZones(parcel).length>=3?320:144;
export const PARCEL = Object.freeze({
  id: 'kromme-erf-werf', version: '1.0.0', name: 'Het Kromme Erf · De Steenwerf',
  width: 500, depth: 500, units: 'm', orientation: '+X=oost, +Z=zuid',
  gate: { x: 0, z: -12 }, buildZone: { id: 'poortvak', width: 24, depth: 24, cell: 1.2 }
});

export const KORENBLOEM_ASSETS = Object.freeze({
  'kb-vloer': { path: '../kromme-erf/web/vloer.glb', sha256: 'd56aa7ccadbaeec4024736937182d88baa1410cc0410e6d1f5ac97018f1ec142' },
  'kb-wand': { path: '../kromme-erf/web/wand.glb', sha256: '3dac4269f779608b3a652a1e3b4099de4ca59271bd75a9184b8ee933eb967f1d' },
  'kb-raam': { path: '../kromme-erf/web/raam.glb', sha256: '49b5c497308f533f8ab96e9b2369277bf299883619b1f636313cd438c34ff7b8' },
  'kb-deur': { path: '../kromme-erf/web/deur.glb', sha256: 'fa17a0768f269a4e766c3974bbe245248dd83f267cc875af9393fe32142e1fb3' },
  'kb-dakvlak': { path: '../kromme-erf/web/dakvlak.glb', sha256: '458b8d023929947aba35ceb103d97aca770733408c5dabab07a69441bf484a44' },
  'kb-nok': { path: '../kromme-erf/web/nok.glb', sha256: 'd574c557782ca388149105e6b2d502d292d5eb4db01cf5b8538bf7f60225229d' }
});
export const STARTING_BALANCE = 8;
export const QUEST_REWARD = 36;
export const QUEST_ANSWER = 36;
export const CITY_QUEST_REWARD = 12;
export const LOCAL_TEST_DUKATEN = 650;
const isLocalTest = host => ['localhost', '127.0.0.1', '::1', '[::1]'].includes(host);
export function grantLocalTestDukaten(state, host) {
  if (!isLocalTest(host) || state.testDukatenGranted) return false;
  state.balance = Math.min(9999, state.balance + LOCAL_TEST_DUKATEN);
  state.testDukatenGranted = true;
  return true;
}
// Budget for a voluntary, local-only capacity test. No inventory or layout is seeded.
export function grantYardStressBudget(state,host,devTest){
 if(devTest!==true||!isLocalTest(host)||state.stressBudgetGranted)return false;
 state.balance=Math.min(9999,state.balance+2000);
 state.stressBudgetGranted=true;
 return true;
}
export function cityShopUnlocked(state, host) {
  return state.cityRewardDone || (isLocalTest(host) && state.testDukatenGranted === true);
}


export function grantLargeYardBudget(state,host,devTest){
 if(devTest!==true||!isLocalTest(host)||state.largeBudgetGranted)return false;
 state.balance=9999;state.largeBudgetGranted=true;return true;
}
export const STARTER_STOCK = Object.freeze({
  'erf-klinkers': 2,
  'vloer-vlonder': 2,
  blind: 4,
  raam: 1,
  deur: 1,
  'dakpaneel-links': 2,
  'dakpaneel-rechts': 2
});

const FLOOR_BOUNDS = {
  min: [-1.2, 0, -1.2], max: [1.2, 0.12, 1.2], size: [2.4, 0.12, 2.4]
};
const ROOF_PANEL_BOUNDS = {
  min: [-0.63, -0.42, -1.2], max: [0.63, 0.42, 1.2], size: [1.26, 0.84, 2.4]
};
const WALL_SOCKETS = Object.freeze({
  base: { position: [0, 0, 0] }, left: { position: [-1.2, 0, 0] },
  right: { position: [1.2, 0, 0] }, top: { position: [0, 3.2, 0] }
});
const KB_FLOOR_BOUNDS = { min: [-1.2, -0.087, -1.2], max: [1.2, 0, 1.2], size: [2.4, 0.087, 2.4] };
const KB_WALL_BOUNDS = { min: [-1.2, -0.084, -0.0005], max: [1.2, 3.2033, 0.179], size: [2.4, 3.2873, 0.1795] };
const KB_WINDOW_BOUNDS = { min: [-1.2, -0.084, -0.025], max: [1.2, 3.2033, 0.2935], size: [2.4, 3.2873, 0.3185] };
const KB_DOOR_BOUNDS = { min: [-1.2, -0.084, -0.032], max: [1.2, 3.2033, 0.323], size: [2.4, 3.2873, 0.355] };
const KB_ROOF_BOUNDS = { min: [-0.435, -0.1559, -1.2], max: [1.219, 1.0668, 1.2], size: [1.654, 1.2227, 2.4] };
const KB_RIDGE_BOUNDS = { min: [-0.1675, 0.715, -1.2], max: [0.1675, 1.12, 1.2], size: [0.335, 0.405, 2.4] };

export const ROOM_ROOF = Object.freeze({
  id: 'kb-zadeldak-48', wallHalf: 2.4, eaveHalf: 2.58, rise: 1.34, thickness: 0.09
});
const ROOM_ROOF_BOUNDS = { min: [-2.64, -0.18, -2.60], max: [2.64, 1.48, 2.60], size: [5.28, 1.66, 5.20] };

export const PARTS = [
  {
    id: 'vloer-beton', label: 'Betonnen vloer', version: '1.0.0',
    price: 2, y: 0, layer: 'floor', builtin: 'floor-concrete', bounds: FLOOR_BOUNDS
  },
  {
    id: 'vloer-vlonder', label: 'Houten vloer', version: '1.0.0',
    price: 3, y: 0, layer: 'floor', builtin: 'floor-wood', bounds: FLOOR_BOUNDS
  },
  { id: 'blind', label: 'Muurpaneel', version: '1.0.0', price: 4, y: 0, layer: 'wall' },
  { id: 'raam', label: 'Raam / open geveldeel', version: '1.0.0', price: 8, y: 0, layer: 'wall' },
  { id: 'deur', label: 'Deur', version: '1.0.0', price: 8, y: 0, layer: 'wall' },
  { id: 'dakpannen', label: 'Pannendak', version: '1.0.0', price: 12, y: 3.2, layer: 'roof' },
  {
    id: 'dakpaneel-links', label: 'Hellend dakpaneel · links', version: '1.0.0',
    price: 5, y: 3.6, offsetX: -0.6, layer: 'roof',
    builtin: 'roof-left', bounds: ROOF_PANEL_BOUNDS
  },
  {
    id: 'dakpaneel-rechts', label: 'Hellend dakpaneel · rechts', version: '1.0.0',
    price: 5, y: 3.6, offsetX: 0.6, layer: 'roof',
    builtin: 'roof-right', bounds: ROOF_PANEL_BOUNDS
  },
  { id: 'kb-vloer', label: 'Korenbloemvloer', version: '1.0.0', price: 3, y: 0, layer: 'floor',
    modelPath: KORENBLOEM_ASSETS['kb-vloer'].path, bounds: KB_FLOOR_BOUNDS },
  { id: 'kb-wand', label: 'Korenbloemwand', version: '1.0.0', price: 4, y: 0, layer: 'wall',
    modelPath: KORENBLOEM_ASSETS['kb-wand'].path, bounds: KB_WALL_BOUNDS, sockets: WALL_SOCKETS },
  { id: 'kb-raam', label: 'Korenbloemraam', version: '1.0.0', price: 5, y: 0, layer: 'wall',
    modelPath: KORENBLOEM_ASSETS['kb-raam'].path, bounds: KB_WINDOW_BOUNDS, sockets: WALL_SOCKETS },
  { id: 'kb-deur', label: 'Korenbloemdeur', version: '1.0.0', price: 5, y: 0, layer: 'wall',
    modelPath: KORENBLOEM_ASSETS['kb-deur'].path, bounds: KB_DOOR_BOUNDS, sockets: WALL_SOCKETS },
  { id: 'kb-dakvlak', label: 'Korenbloemdakvlak', version: '1.0.0', price: 5, y: 3.2, layer: 'roof',
    modelPath: KORENBLOEM_ASSETS['kb-dakvlak'].path, bounds: KB_ROOF_BOUNDS,
    sockets: { base: { position: [0, 0, 0] } } },
  { id: 'kb-nok', label: 'Korenbloemnok', version: '1.0.0', price: 3, y: 3.2, layer: 'roof',
    modelPath: KORENBLOEM_ASSETS['kb-nok'].path, bounds: KB_RIDGE_BOUNDS },
  { id: ROOM_ROOF.id, label: 'Korenbloemzadeldak · 4,8 m', version: '1.0.0', price: 18,
    y: 3.2, layer: 'roof', builtin: ROOM_ROOF.id, bounds: ROOM_ROOF_BOUNDS },
  { id: 'parket', label: 'Parketvloer', version: '1.0.0', price: 4, y: 0, layer: 'floor' },
  { id: 'kast', label: 'Boekenkast', version: '1.0.0', price: 8, y: 0, layer: 'prop', solid: true },
  { id: 'leestafel', label: 'Leestafel', version: '1.0.0', price: 6, y: 0, layer: 'prop', solid: true },
  { id: 'bank', label: 'Straatbank', version: '1.0.0', price: 3, y: 0, layer: 'prop' },
  { id: 'plantenbak', label: 'Plantenbak', version: '1.0.0', price: 4, y: 0, layer: 'prop' },
  { id: 'fontein', label: 'Erffontein', version: '1.0.0', price: 9, y: 0, layer: 'prop', solid: true },
  { id: 'lantaarn', label: 'Erflantaarn', version: '1.0.0', price: 4, y: 0, layer: 'prop', solid: true },
  { id: 'wegwijzer', label: 'Wegwijzer', version: '1.0.0', price: 4, y: 0, layer: 'prop', solid: true },
  { id: 'erf-stoel', label: 'Houten stoel', version: '1.0.0', price: 4, y: 0, layer: 'prop', solid: true,
    builtin:'farm-chair',bounds:{min:[-.29,0,-.31],max:[.29,.94,.29],size:[.58,.94,.60]} },
  ...FARM_PARTS, ...SHARED_YARD_PARTS, ...PARKSPOOR_PARTS
];
const specs = new Map(PARTS.map(part => [part.id, part]));

const CITY_SHOP_IDS = new Set(['blind', ...Object.keys(KORENBLOEM_ASSETS), ROOM_ROOF.id, 'parket', 'kast', 'leestafel', 'bank', 'plantenbak', ...FARM_PARTS.map(p=>p.id), ...SHARED_YARD_PARTS.map(p=>p.id), ...PARKSPOOR_PARTS.map(p=>p.id)]);
export function cityShopParts(state) {
  const placed = new Map();
  for (const piece of state.pieces) placed.set(piece.partId, (placed.get(piece.partId) ?? 0) + 1);
  return PARTS.filter(part => CITY_SHOP_IDS.has(part.id)).map(part => ({
    part, stock: state.stock[part.id] ?? 0, placed: placed.get(part.id) ?? 0
  }));
}

export const HOME_LAYOUT = [
  { partId: 'deur', ix: 0, iz: 2, turn: 0 },
  { partId: 'raam', ix: 0, iz: -2, turn: 0 },
  { partId: 'blind', ix: -1, iz: 1, turn: 3 },
  { partId: 'blind', ix: -1, iz: -1, turn: 3 },
  { partId: 'blind', ix: 1, iz: 1, turn: 1 },
  { partId: 'blind', ix: 1, iz: -1, turn: 1 },
  { partId: 'dakpannen', ix: 0, iz: 0, turn: 0 }
];

export const SHED_LAYOUT = [
  { partId: 'vloer-vlonder', ix: 0, iz: -1, turn: 0 },
  { partId: 'vloer-vlonder', ix: 0, iz: 1, turn: 0 },
  { partId: 'deur', ix: 0, iz: 2, turn: 0 },
  { partId: 'raam', ix: 0, iz: -2, turn: 0 },
  { partId: 'blind', ix: -1, iz: 1, turn: 3 },
  { partId: 'blind', ix: -1, iz: -1, turn: 3 },
  { partId: 'blind', ix: 1, iz: 1, turn: 1 },
  { partId: 'blind', ix: 1, iz: -1, turn: 1 },
  { partId: 'dakpaneel-links', ix: 0, iz: -1, turn: 0 },
  { partId: 'dakpaneel-links', ix: 0, iz: 1, turn: 0 },
  { partId: 'dakpaneel-rechts', ix: 0, iz: -1, turn: 0 },
  { partId: 'dakpaneel-rechts', ix: 0, iz: 1, turn: 0 }
];

export function normalizePlayName(value) {
  if(typeof value!=='string')return null;
  const name=value.normalize('NFKC').trim().replace(/ +/g,' ');
  return name&&[...name].length<=24&&/^[\p{L}\p{M}\p{N} _-]+$/u.test(name)?name:null;
}

export function initialState() {
  return {
    schema: 2,
    parcel: { ...PARCEL, gate: { ...PARCEL.gate }, buildZone: { ...PARCEL.buildZone } },
    playerName: null,
    firstIntroDone: false,
    balance: STARTING_BALANCE,
    jobDone: false,
    cityRewardDone: false,
    testDukatenGranted: false,
    starterKitGranted: true,
    stock: Object.fromEntries(PARTS.map(part => [part.id, STARTER_STOCK[part.id] || 0])),
    pieces: [], railway:{version:1,tracks:[],trains:[]}
  };
}

export function restoreState(raw) {
  const state = initialState();
  if (!raw || ![1, 2].includes(raw.schema)) return state;
  if (raw.schema === 2 && raw.parcel?.id === PARCEL.id &&
      raw.parcel.version === PARCEL.version && raw.parcel.width === PARCEL.width &&
      raw.parcel.depth === PARCEL.depth && raw.parcel.units === PARCEL.units &&
      typeof raw.parcel.name === 'string' && raw.parcel.name.trim()) {
    state.parcel = {
      ...PARCEL, name: raw.parcel.name.trim().slice(0, 80),
      ...([EXPANSION_ID,LARGE_EXPANSION_ID].includes(raw.parcel.zones)?{zones:raw.parcel.zones}:{}),
      ...(entryGate(raw.parcel.entryGateId)?{entryGateId:raw.parcel.entryGateId}:{}),
      gate: { ...PARCEL.gate }, buildZone: { ...PARCEL.buildZone }
    };
  }

  state.playerName=normalizePlayName(raw.playerName);
  state.firstIntroDone=Boolean(state.playerName)&&raw.firstIntroDone===true;
  if (Number.isSafeInteger(raw.balance) && raw.balance >= 0) {
    state.balance = Math.min(raw.balance, 9999);
  }
  state.jobDone = raw.jobDone === true;
  state.cityRewardDone = raw.cityRewardDone === true;
  const como=normalizeComo(raw.como);
  if(Object.keys(como).length)state.como=como;
  state.testDukatenGranted = raw.testDukatenGranted === true;
  if(raw.stressBudgetGranted===true)state.stressBudgetGranted=true;
  if(raw.largeBudgetGranted===true)state.largeBudgetGranted=true;

  state.stock = Object.fromEntries(PARTS.map(part => [part.id, 0]));
  for (const part of PARTS) {
    const count = raw.stock?.[part.id];
    if (Number.isSafeInteger(count) && count >= 0) {
      state.stock[part.id] = Math.min(count, 99);
    }
  }
  if (raw.starterKitGranted !== true) {
    for (const [id, count] of Object.entries(STARTER_STOCK)) {
      state.stock[id] = Math.min(99, (state.stock[id] || 0) + count);
    }
  }
  state.starterKitGranted = true;

  state.pieces = (Array.isArray(raw.pieces) ? raw.pieces : [])
    .map(piece => {
      const ix = Number.isInteger(piece?.ix) ? piece.ix
        : Number.isFinite(piece?.x) ? Math.round(piece.x / CELL) : NaN;
      const iz = Number.isInteger(piece?.iz) ? piece.iz
        : Number.isFinite(piece?.z) ? Math.round(piece.z / CELL) : NaN;
      return { ...piece, ix, iz };
    })
    .filter(piece => {
      const part = specs.get(piece?.partId);
      const x = Number.isFinite(piece.x) ? piece.x : piece.ix * CELL;
      const z = Number.isFinite(piece.z) ? piece.z : piece.iz * CELL;
      return part && piece.version === part.version &&
        placementCell(state.parcel,piece.ix,piece.iz) &&
        Math.abs(x - piece.ix * CELL) <= 0.003 &&
        Math.abs(z - piece.iz * CELL) <= 0.003 &&
        Number.isInteger(piece.turn) && piece.turn >= 0 && piece.turn <= 3;
    })
    .slice(0,placementLimit(state.parcel))
    .map((piece, i) => ({
      key: typeof piece.key === 'string' ? piece.key.slice(0, 48) : `restore-${i}`,
      partId: piece.partId,
      version: piece.version,
      ix: piece.ix,
      iz: piece.iz,
      x: piece.ix * CELL,
      z: piece.iz * CELL,
      turn: piece.turn,
      rotationY: piece.turn * Math.PI / 2,
      ...savedWallFinish(piece.partId, piece.finish)
    }));

  state.railway=restoreParkspoor(raw.railway);
  return state;
}

export function restoreParkspoor(raw){
 const known=new Map(PARKSPOOR_PARTS.map(p=>[p.id,p]));
 const tracks=Array.isArray(raw?.tracks)?raw.tracks.slice(0,600).filter(t=>['track','trackProp'].includes(known.get(t?.partId)?.layer)&&typeof t.id==='string'&&t.id.length<=60&&[t.x,t.z,t.yaw].every(Number.isFinite)&&Math.abs(t.x)<245&&Math.abs(t.z)<245&&t.yaw>=0&&t.yaw<360&&Math.abs(t.yaw/15-Math.round(t.yaw/15))<1e-5).map(t=>{const p=known.get(t.partId);return{id:t.id,partId:t.partId,x:Number(t.x.toFixed(4)),z:Number(t.z.toFixed(4)),yaw:t.yaw,y:.0565,...(p.id.includes('wissel')?{state:{branch:t.state?.branch===1?1:0}}:p.layer==='trackProp'?{state:{aspect:t.state?.aspect==='groen'?'groen':'rood'},...(typeof t.edgeId==='string'?{edgeId:t.edgeId}:{})}:{})};}):[];
 const trains=Array.isArray(raw?.trains)?raw.trains.slice(0,4)
  .filter(t=>known.get(t?.partId)?.layer==='railVehicle'&&typeof t.id==='string'&&t.id.length<=60&&[t.x,t.z,t.yaw].every(Number.isFinite))
  .map(t=>{
   const part=known.get(t.partId),newAnchor=t.railDirection===1||t.railDirection===-1;
   return {id:t.id,partId:t.partId,label:part.label,edgeId:typeof t.edgeId==='string'?t.edgeId:'',
    x:t.x,z:t.z,yaw:t.yaw,direction:t.direction===-1?-1:1,
    ...(newAnchor?{railDirection:t.railDirection}:{}),
    distance:Number.isFinite(t.distance)?Math.max(0,Math.min(2.6,t.distance)):0,
    ...(canCoupleParkCoach(t.partId)&&t.coachId===PARK_COACH?{coachId:PARK_COACH}:{})};
  }):[];
 return {version:1,tracks,trains};
}

export function captureBuildSnapshot(pieces, stockDelta = {}) {
  return {
    pieces: pieces.map(piece => ({ ...piece })),
    stockDelta: { ...stockDelta }
  };
}

export function restoreBuildSnapshot(state, snapshot) {
  const nextStock = { ...state.stock };
  for (const [id, delta] of Object.entries(snapshot.stockDelta || {})) {
    const next = (nextStock[id] || 0) - delta;
    if (!Number.isSafeInteger(next) || next < 0 || next > 99) return null;
    nextStock[id] = next;
  }
  state.stock = nextStock;
  return snapshot.pieces.map(piece => ({ ...piece }));
}

export function awardQuest(state, answer) {
  if (state.jobDone || Number(answer) !== QUEST_ANSWER) return false;
  state.jobDone = true;
  state.balance += QUEST_REWARD;
  return true;
}

export function buyPart(state, id) {
  const part = specs.get(id);
  if (!part || state.balance < part.price || state.stock[id] >= 99) return false;
  state.balance -= part.price;
  state.stock[id] += 1;
  return true;
}

export function snapIndex(metres) {
  return Math.max(-GRID_LIMIT, Math.min(GRID_LIMIT, Math.round(metres / CELL)));
}

function worldBox(piece, item) {
  const spec = specs.get(piece.partId);
  if (!spec || !item?.bounds) return null;
  const angle = piece.turn * Math.PI / 2;
  const c = Math.round(Math.cos(angle));
  const s = Math.round(Math.sin(angle));
  const [minX, minY, minZ] = item.bounds.min;
  const [maxX, maxY, maxZ] = item.bounds.max;
  const xs = [], zs = [];
  const ox = spec.offsetX || 0, oz = spec.offsetZ || 0;
  const baseX = piece.ix * CELL + ox * c + oz * s;
  const baseZ = piece.iz * CELL - ox * s + oz * c;

  for (const x of [minX, maxX]) {
    for (const z of [minZ, maxZ]) {
      xs.push(baseX + x * c + z * s);
      zs.push(baseZ - x * s + z * c);
    }
  }

  return {
    minX: Math.min(...xs), maxX: Math.max(...xs),
    minY: spec.y + minY, maxY: spec.y + maxY,
    minZ: Math.min(...zs), maxZ: Math.max(...zs)
  };
}

export function walkCollisionShapes(placed, catalogById, openDoors = new Set()) {
  if (!Array.isArray(placed)) return [];
  const shapes = [];
  for (const piece of placed) {
    const spec = specs.get(piece.partId);
    if (!spec || (spec.layer !== 'wall' && !spec.solid)) continue;
    const item = catalogById?.get(piece.partId) || (spec.bounds
      ? { version: spec.version, bounds: spec.bounds, sockets: spec.sockets || {} }
      : null);
    if (!item || item.version !== spec.version || piece.version !== spec.version) continue;

    // The Korenbloem GLB places Scharnier.L/R at ±0.746 m. Keep the jambs
    // solid at those measured pivots; only its two named leaves swing clear.
    if (piece.partId === 'kb-deur') {
      const [minX, minY, minZ] = item.bounds.min;
      const [maxX, maxY, maxZ] = item.bounds.max;
      const fragments = [
        { kind: 'door-frame', min: [minX, minY, minZ], max: [-0.746, maxY, maxZ] },
        { kind: 'door-frame', min: [0.746, minY, minZ], max: [maxX, maxY, maxZ] }
      ];
      if (!openDoors?.has(piece.key)) {
        fragments.push(
          { kind: 'door-leaf', min: [-0.746, minY, minZ], max: [0, maxY, maxZ] },
          { kind: 'door-leaf', min: [0, minY, minZ], max: [0.746, maxY, maxZ] }
        );
      }
      for (const fragment of fragments) {
        const bounds = worldBox(piece, { ...item, bounds: { min: fragment.min, max: fragment.max } });
        if (bounds) shapes.push({
          key: piece.key, partId: piece.partId, kind: fragment.kind,
          minX: bounds.minX, maxX: bounds.maxX,
          minZ: bounds.minZ, maxZ: bounds.maxZ
        });
      }
      continue;
    }

    if(spec.openArch){
      for(const [a,b] of [[-1.2,-.75],[.75,1.2]]){
        const bounds=worldBox(piece,{...item,bounds:{min:[a,0,item.bounds.min[2]],max:[b,2.1,item.bounds.max[2]]}});
        shapes.push({key:piece.key,partId:piece.partId,kind:'door-frame',minX:bounds.minX,maxX:bounds.maxX,minZ:bounds.minZ,maxZ:bounds.maxZ});
      }
      continue;
    }
    if((spec.smallGate||spec.id==='erf-draaipoort') && openDoors?.has(piece.key)){
      const offsets=spec.smallGate?[-.57,.57]:[0,1.14];
      for(const mid of offsets){
        const bounds=worldBox(piece,{...item,bounds:{min:[mid-.035,0,-.045],max:[mid+.035,.56,.045]}});
        shapes.push({key:piece.key,partId:piece.partId,kind:'door-frame',minX:bounds.minX,maxX:bounds.maxX,minZ:bounds.minZ,maxZ:bounds.maxZ});
      }
      continue;
    }
    // Other door records have no verified swing pivots; keep their full bounds solid.
    const bounds = worldBox(piece, spec.walkBounds?{...item,bounds:spec.walkBounds}:item);
    if (!bounds) continue;
    shapes.push({
      key: piece.key, partId: piece.partId, kind: spec.solid ? 'furniture' : 'wall',
      minX: bounds.minX, maxX: bounds.maxX,
      minZ: bounds.minZ, maxZ: bounds.maxZ
    });
  }
  return shapes;
}

export function isWalkBlocked(x, z, radius, shapes) {
  if (![x, z, radius].every(Number.isFinite) || !Array.isArray(shapes)) return true;
  const r = Math.max(0, radius);
  return shapes.some(shape => {
    const nearestX = Math.max(shape.minX, Math.min(x, shape.maxX));
    const nearestZ = Math.max(shape.minZ, Math.min(z, shape.maxZ));
    return Math.hypot(x - nearestX, z - nearestZ) <= r;
  });
}

function socketPoint(piece, item, key) {
  const socket = item.sockets?.[key];
  if (!socket?.position) return null;
  const spec = specs.get(piece.partId);
  const [x, y, z] = socket.position;
  const angle = piece.turn * Math.PI / 2;
  const c = Math.round(Math.cos(angle));
  const s = Math.round(Math.sin(angle));
  return [
    piece.ix * CELL + x * c + z * s,
    spec.y + y,
    piece.iz * CELL - x * s + z * c
  ];
}

function sharesSocket(a, itemA, b, itemB) {
  const matches = (endA, endB) => {
    const pointA = socketPoint(a, itemA, endA);
    const pointB = socketPoint(b, itemB, endB);
    return pointA && pointB && Math.hypot(
      pointA[0] - pointB[0],
      pointA[1] - pointB[1],
      pointA[2] - pointB[2]
    ) < 0.02;
  };
  // Keep the legacy side-socket behavior; a roof base can also meet a wall top.
  for (const endA of ['left', 'right', 'front', 'back']) {
    for (const endB of ['left', 'right', 'front', 'back']) {
      if (matches(endA, endB)) return true;
    }
  }
  return matches('top', 'base') || matches('base', 'top');
}

export function hasRoomRoofSupports(roof, items) {
  if (roof.partId !== ROOM_ROOF.id) return true;
  const angle = roof.turn * Math.PI / 2;
  const c = Math.round(Math.cos(angle)), s = Math.round(Math.sin(angle));
  const expected = [];
  for (const edge of [-2, 2]) for (const middle of [-1, 1]) {
    expected.push([edge, middle, 1], [middle, edge, 0]);
  }
  return expected.every(([x, z, orientation]) => items.some(item =>
    ['kb-wand', 'kb-raam', 'kb-deur'].includes(item.partId) &&
    item.ix === roof.ix + x * c + z * s && item.iz === roof.iz - x * s + z * c &&
    item.turn % 2 === (orientation + roof.turn) % 2
  ));
}

function fenceEnds(piece) {
  const step = [[1,0],[0,-1],[-1,0],[0,1]][piece.turn];
  return step ? [[piece.ix,piece.iz],[piece.ix+step[0],piece.iz+step[1]]] : [];
}

function fenceEdge(piece) {
  return fenceEnds(piece).map(point => point.join(',')).sort().join(':');
}

// Shared joints are derived, not purchased or stored as extra pieces.
export function fenceJoints(pieces) {
  const posts = new Set(pieces.filter(p => p.partId === 'erf-paal').map(p => `${p.ix},${p.iz}`));
  const edges = new Set(), ends = new Map();
  for (const piece of pieces) {
    const spec = specs.get(piece.partId);
    if (spec?.layer !== 'fence') continue;
    const edge = fenceEdge(piece);
    if (edges.has(edge)) continue;
    edges.add(edge);
    for (const [ix,iz] of fenceEnds(piece)) {
      const key = `${ix},${iz}`;
      const height = spec.bounds.max[1];
      const joint = ends.get(key) || {ix,iz,height,count:0};
      joint.count++;
      joint.height = Math.max(height,joint.height);
      ends.set(key,joint);
    }
  }
  return [...ends].filter(([key,joint]) => joint.count >= 2 && !posts.has(key))
    .map(([, {ix,iz,height}]) => ({ix,iz,height}));
}

export function canPlace(candidate, placed, catalogById,parcel=PARCEL) {
  return placementIssue(candidate, placed, catalogById,parcel) === null;
}

export function placementIssue(candidate, placed, catalogById,parcel=PARCEL) {
  const spec = specs.get(candidate.partId);
  const catalogItem = id => catalogById.get(id) || (() => {
    const part = specs.get(id);
    return part?.bounds
      ? { version: part.version, bounds: part.bounds, sockets: part.sockets || {} }
      : null;
  })();
  const item = catalogItem(candidate.partId);
  if (!spec || !item || item.version !== spec.version ||
      candidate.version !== spec.version ||
      !placementCell(parcel,candidate.ix,candidate.iz) ||
      !Number.isInteger(candidate.turn) || candidate.turn < 0 || candidate.turn > 3) {
    return 'Kies een plek binnen een open bouwvak.';
  }

  const configuration = [...placed.filter(other => other.key !== candidate.key), candidate];
  if (!configuration.filter(p=>p.partId===ROOM_ROOF.id).every(part => hasRoomRoofSupports(part, configuration))) {
    return candidate.partId === ROOM_ROOF.id ? 'Dit dak past op een gesloten Korenbloemkamer.' : 'Haal eerst het dak weg voordat je deze wand verplaatst.';
  }

  const a = worldBox(candidate, item);
  if (!placementBounds(parcel,a)) return 'Dit onderdeel steekt buiten je bouwvak.';
  if (extensionPathReserved(parcel,candidate.ix,candidate.iz,a)) return 'Laat het erfpad vrij.';

  for (const other of placed) {
    if (candidate.key && candidate.key === other.key) continue;
    if(Math.abs(candidate.ix-other.ix)>9||Math.abs(candidate.iz-other.iz)>9)continue;
    const otherSpec = specs.get(other.partId);
    const otherItem = catalogItem(other.partId);
    if (!otherSpec || !otherItem || other.version !== otherSpec.version) continue;

    if (spec.layer === 'fence' && otherSpec.layer === 'fence' && fenceEdge(candidate) === fenceEdge(other)) {
      return `Hier staat al een ${otherSpec.label.toLowerCase()}.`;
    }
    if (spec.layer === otherSpec.layer && !['roof','fence'].includes(spec.layer) &&
        candidate.ix === other.ix && candidate.iz === other.iz) return `Hier staat al: ${otherSpec.label}.`;

    const gear=spec.horseGear??otherSpec.horseGear,horse=spec.horseRide??otherSpec.horseRide;
    if(gear&&horse&&candidate.ix===other.ix&&candidate.iz===other.iz){
      if(gear.size!==horse.size)return 'Kies voor dit dier een zadel of dekje in de juiste maat.';
      continue; // Fitting is a saved grid relationship, not a second stored object position.
    }

    // Vloeren mogen onder muren, deuren en ramen liggen.
    if ((spec.layer === 'floor') !== (otherSpec.layer === 'floor')) continue;

    const b = worldBox(other, otherItem);
    if (!b) continue;
    const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
    const oy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
    const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);

    // Thin parquet is a floor choice, not an overlay that can cover a second floor.
    if (spec.layer === 'floor' && otherSpec.layer === 'floor' &&
        (spec.id === 'parket' || otherSpec.id === 'parket') && ox > 0.08 && oz > 0.08) return `Hier ligt al een vloer: ${otherSpec.label}.`;
    if (ox <= 0.08 || oy <= 0.08 || oz <= 0.08) continue;
    // The fascia drops slightly below the Korenbloem wall-top joint.
    const roofWall = spec.id === ROOM_ROOF.id ? otherSpec : otherSpec.id === ROOM_ROOF.id ? spec : null;
    if (roofWall && ['kb-wand', 'kb-raam', 'kb-deur'].includes(roofWall.id) && oy < 0.2) continue;
    if (sharesSocket(candidate, item, other, otherItem)) continue;
    return `Dit botst met: ${otherSpec.label}.`;
  }
  return null;
}

export function awardCityQuest(state) {
  if (state.cityRewardDone) return false;
  state.cityRewardDone = true;
  state.balance = Math.min(9999,state.balance+CITY_QUEST_REWARD);
  return true;
}
