export const STORAGE_KEY = 'sleutelstad:steenwerf:v1';
export const CELL = 1.2;
export const GRID_LIMIT = 9;
export const BUILD_ZONE_HALF = 12;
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
export const LOCAL_TEST_DUKATEN = 500;
const isLocalTest = host => ['localhost', '127.0.0.1', '[::1]'].includes(host);
export function grantLocalTestDukaten(state, host) {
  if (!isLocalTest(host) || state.testDukatenGranted) return false;
  state.balance = Math.min(9999, state.balance + LOCAL_TEST_DUKATEN);
  state.testDukatenGranted = true;
  return true;
}
export function cityShopUnlocked(state, host) {
  return state.cityRewardDone || (isLocalTest(host) && state.testDukatenGranted === true);
}


export const STARTER_STOCK = Object.freeze({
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
  { id: 'bank', label: 'Straatbank', version: '1.0.0', price: 3, y: 0, layer: 'prop' },
  { id: 'plantenbak', label: 'Plantenbak', version: '1.0.0', price: 4, y: 0, layer: 'prop' }
];
const specs = new Map(PARTS.map(part => [part.id, part]));

const CITY_SHOP_IDS = new Set(['blind', ...Object.keys(KORENBLOEM_ASSETS), 'bank', 'plantenbak']);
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

export function initialState() {
  return {
    schema: 2,
    parcel: { ...PARCEL, gate: { ...PARCEL.gate }, buildZone: { ...PARCEL.buildZone } },
    balance: STARTING_BALANCE,
    jobDone: false,
    cityRewardDone: false,
    testDukatenGranted: false,
    starterKitGranted: true,
    stock: Object.fromEntries(PARTS.map(part => [part.id, STARTER_STOCK[part.id] || 0])),
    pieces: []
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
      gate: { ...PARCEL.gate }, buildZone: { ...PARCEL.buildZone }
    };
  }

  if (Number.isSafeInteger(raw.balance) && raw.balance >= 0) {
    state.balance = Math.min(raw.balance, 9999);
  }
  state.jobDone = raw.jobDone === true;
  state.cityRewardDone = raw.cityRewardDone === true;
  state.testDukatenGranted = raw.testDukatenGranted === true;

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
        Number.isInteger(piece.ix) && Math.abs(piece.ix) <= GRID_LIMIT &&
        Number.isInteger(piece.iz) && Math.abs(piece.iz) <= GRID_LIMIT &&
        Math.abs(x - piece.ix * CELL) <= 0.003 &&
        Math.abs(z - piece.iz * CELL) <= 0.003 &&
        Number.isInteger(piece.turn) && piece.turn >= 0 && piece.turn <= 3;
    })
    .slice(0, 100)
    .map((piece, i) => ({
      key: typeof piece.key === 'string' ? piece.key.slice(0, 48) : `restore-${i}`,
      partId: piece.partId,
      version: piece.version,
      ix: piece.ix,
      iz: piece.iz,
      x: piece.ix * CELL,
      z: piece.iz * CELL,
      turn: piece.turn,
      rotationY: piece.turn * Math.PI / 2
    }));

  return state;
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

export function canPlace(candidate, placed, catalogById) {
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
      !Number.isInteger(candidate.ix) || Math.abs(candidate.ix) > GRID_LIMIT ||
      !Number.isInteger(candidate.iz) || Math.abs(candidate.iz) > GRID_LIMIT ||
      !Number.isInteger(candidate.turn) || candidate.turn < 0 || candidate.turn > 3) {
    return false;
  }

  const a = worldBox(candidate, item);
  if (!a || a.minX < -BUILD_ZONE_HALF || a.maxX > BUILD_ZONE_HALF ||
      a.minZ < -BUILD_ZONE_HALF || a.maxZ > BUILD_ZONE_HALF) return false;

  for (const other of placed) {
    if (candidate.key && candidate.key === other.key) continue;
    const otherSpec = specs.get(other.partId);
    const otherItem = catalogItem(other.partId);
    if (!otherSpec || !otherItem || other.version !== otherSpec.version) continue;

    if (spec.layer === otherSpec.layer && spec.layer !== 'roof' &&
        candidate.ix === other.ix && candidate.iz === other.iz) return false;

    // Vloeren mogen onder muren, deuren en ramen liggen.
    if ((spec.layer === 'floor') !== (otherSpec.layer === 'floor')) continue;

    const b = worldBox(other, otherItem);
    if (!b) continue;
    const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
    const oy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
    const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);

    if (ox <= 0.08 || oy <= 0.08 || oz <= 0.08) continue;
    if (sharesSocket(candidate, item, other, otherItem)) continue;
    return false;
  }
  return true;
}

export function awardCityQuest(state) {
  if (state.cityRewardDone) return false;
  state.cityRewardDone = true;
  state.balance = Math.min(9999,state.balance+CITY_QUEST_REWARD);
  return true;
}
