const PATH_ASSETS = new Set(['pad-recht', 'pad-hoek']);
const DELTA = {
  N: { x: 0, z: -1 }, E: { x: 1, z: 0 },
  S: { x: 0, z: 1 }, W: { x: -1, z: 0 }
};
const OPPOSITE = { N: 'S', E: 'W', S: 'N', W: 'E' };
const SIDE_FOR_VECTOR = new Map([
  ['0,-1', 'N'], ['1,0', 'E'], ['0,1', 'S'], ['-1,0', 'W']
]);

function isPath(r) {
  return PATH_ASSETS.has(r?.asset) || r?.kind === 'path';
}

export function pathPorts(r) {
  if (!PATH_ASSETS.has(r?.asset) ||
      !Number.isInteger(r.turn) || r.turn < 0 || r.turn > 3) return [];

  const vectors = r.asset === 'pad-recht'
    ? [{ x: -1, z: 0 }, { x: 1, z: 0 }]
    : [{ x: -1, z: 0 }, { x: 0, z: -1 }];

  for (let turn = 0; turn < r.turn; turn++) {
    for (const v of vectors) [v.x, v.z] = [-v.z, v.x];
  }
  return vectors.map(v => SIDE_FOR_VECTOR.get(`${v.x},${v.z}`));
}

const nodeId = (x, z) => `${x},${z}`;
const cellId = (x, z) => `${x},${z}`;
const segmentId = (a, b) => [nodeId(...a), nodeId(...b)].sort().join('|');

function gateSegment(g) {
  const dirs = [{ x: 1, z: 0 }, { x: 0, z: 1 }, { x: -1, z: 0 }, { x: 0, z: -1 }];
  if (!Number.isInteger(g.turn) || g.turn < 0 || g.turn > 3) return null;
  const d = dirs[g.turn];
  return segmentId([g.ix, g.iz], [g.ix + d.x, g.iz + d.z]);
}

function cellSideSegment(ix, iz, side) {
  if (side === 'N') return segmentId([ix, iz], [ix + 1, iz]);
  if (side === 'E') return segmentId([ix + 1, iz], [ix + 1, iz + 1]);
  if (side === 'S') return segmentId([ix, iz + 1], [ix + 1, iz + 1]);
  return segmentId([ix, iz], [ix, iz + 1]); // W
}

export function analyzePathLayout(records, edges) {
  const paths = (records || []).filter(isPath);
  const entries = paths.map((record, i) => ({
    record,
    key: record.key ?? `@missing-${i}`
  }));
  const byKey = new Map();
  const byCell = new Map();
  const duplicateCells = new Map();
  const duplicateKeys = new Set();
  const invalidKeys = new Set();

  for (const entry of entries) {
    const { record: r, key } = entry;
    if (r.key == null || r.key === '' || pathPorts(r).length === 0) invalidKeys.add(key);
    if (byKey.has(key)) duplicateKeys.add(key);
    else byKey.set(key, entry);

    const c = cellId(r.ix, r.iz);
    const atCell = byCell.get(c) || [];
    atCell.push(entry);
    byCell.set(c, atCell);
  }
  for (const [c, atCell] of byCell) {
    if (atCell.length > 1) duplicateCells.set(c, atCell.map(e => e.key));
  }

  const gateSegments = new Set(
    (edges || []).filter(e => e.kind === 'gate').map(gateSegment).filter(Boolean)
  );
  const blockedSegments = new Set(
    (edges || []).filter(e => e.kind === 'fence').map(gateSegment).filter(Boolean)
  );
  const links = new Map([...byKey.keys()].map(key => [key, new Set()]));
  const gateRoots = new Set();

  for (const entry of entries) {
    const { record: r, key } = entry;
    const ports = new Set(pathPorts(r));
    if (!ports.size) continue;

    for (const side of ports) {
      const segment = cellSideSegment(r.ix, r.iz, side);
      if (blockedSegments.has(segment)) continue;
      if (gateSegments.has(segment)) gateRoots.add(key);

      const d = DELTA[side];
      const adjacent = byCell.get(cellId(r.ix + d.x, r.iz + d.z)) || [];
      for (const other of adjacent) {
        if (new Set(pathPorts(other.record)).has(OPPOSITE[side])) {
          links.get(key)?.add(other.key);
          links.get(other.key)?.add(key);
        }
      }
    }
  }

  const seen = new Set();
  const components = [];
  const connectedKeys = new Set();
  const legacyKeys = new Set();

  for (const key of byKey.keys()) {
    if (seen.has(key)) continue;
    const queue = [key], keys = [];
    seen.add(key);
    for (let i = 0; i < queue.length; i++) {
      const at = queue[i];
      keys.push(at);
      for (const next of links.get(at) || []) {
        if (!seen.has(next)) { seen.add(next); queue.push(next); }
      }
    }
    const connected = keys.some(k => gateRoots.has(k));
    const component = { keys, connected, legacy: !connected };
    components.push(component);
    for (const k of keys) (connected ? connectedKeys : legacyKeys).add(k);
  }

  return { components, connectedKeys, legacyKeys, duplicateCells, duplicateKeys, invalidKeys };
}

export function componentForKey(analysis, key) {
  return analysis.components.find(c => c.keys.includes(key)) || null;
}

export function validatePathEdit(beforePaths, afterPaths, beforeEdges, afterEdges, options = {}) {
  const before = analyzePathLayout(beforePaths, beforeEdges);
  const after = analyzePathLayout(afterPaths, afterEdges);
  const afterKeys = new Set((afterPaths || []).filter(isPath).map(r => r.key));
  const allowLegacy = new Set(options.allowLegacyRemovalKeys || []);

  if (after.duplicateCells.size || after.duplicateKeys.size || after.invalidKeys.size) {
    return { ok: false, reason: 'Er staat een dubbele of ongeldige padtegel in de kandidaat-aanleg.' };
  }

  for (const component of before.components.filter(c => c.legacy)) {
    const removed = component.keys.filter(key => !afterKeys.has(key));
    if (!removed.length) continue;
    if (removed.length !== component.keys.length) {
      return { ok: false, reason: 'Verwijder een losse oude tak in één keer; de overige tegels blijven bewaard.' };
    }
    if (!component.keys.every(key => allowLegacy.has(key))) {
      return { ok: false, reason: 'Dit is een losse oude tak. Herstel hem of gebruik ‘Verwijder losse oude tak’.' };
    }
  }

  for (const key of before.connectedKeys) {
    if (afterKeys.has(key) && !after.connectedKeys.has(key)) {
      return { ok: false, reason: 'Deze wijziging maakt een bestaand aangesloten pad los.' };
    }
  }

  const requiredKey = options.requireConnectedKey;
  if (requiredKey != null && !after.connectedKeys.has(requiredKey)) {
    return { ok: false, reason: 'De tegel sluit niet aan op een poort of een aangesloten pad.' };
  }

  if (requiredKey != null) {
    const previousComponent = componentForKey(before, requiredKey);
    if (previousComponent?.legacy &&
        !previousComponent.keys.every(key => after.connectedKeys.has(key))) {
      return { ok: false, reason: 'Herstel de hele losse tak voordat je deze wijziging bewaart.' };
    }
  }

  const beforeKeys = new Set((beforePaths || []).filter(isPath).map(r => r.key));
  for (const key of afterKeys) {
    if (!beforeKeys.has(key) && !after.connectedKeys.has(key)) {
      return { ok: false, reason: 'Een nieuw padstuk moet op een poort of aangesloten tak beginnen.' };
    }
  }

  return { ok: true, reason: '', analysis: after };
}
