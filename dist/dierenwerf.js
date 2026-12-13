import { analyzePathLayout, componentForKey, validatePathEdit } from './dierenwerf-path-topology.js';
import { CITY_PATH_VERSION, createGardenPath } from './dierenwerf-pad.js';
import * as T from './vendor/three.module.min.js';
import { canvasRenderer } from './fallback.js';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';

const $ = s => document.querySelector(s);
let canvas = $('#yard');
const CELL = 1.2, CELLS = 8, SIZE = CELL * CELLS;
const ORIGIN = -SIZE / 2;
const STORAGE_KEY = 'sleutelstad:kinderboerderij:v1';
const DIRECTIONS = [{ x: 1, z: 0 }, { x: 0, z: 1 }, { x: -1, z: 0 }, { x: 0, z: -1 }];
const ANIMALS = new Set(['konijn-wildkleur', 'konijn-bont', 'dwerggeit']);
const loader = new GLTFLoader();
const cache = new Map();

const TOOLS = [
  { id: 'pad-recht', label: 'Rechte padtegel', kind: 'path', asset: 'pad-recht' },
  { id: 'pad-hoek', label: 'Bochttegel', kind: 'path', asset: 'pad-hoek' },
  { id: 'schuilhuis', label: 'Schuilhuis', kind: 'item', asset: 'schuilhuis' },
  { id: 'schuilstal', label: 'Schuilstal', kind: 'item', asset: 'schuilstal' },
  { id: 'voederbak', label: 'Voederbak', kind: 'item', asset: 'voederbak' },
  { id: 'konijn-wildkleur', label: 'Konijn · wildkleur', kind: 'animal', asset: 'konijn-wildkleur' },
  { id: 'konijn-bont', label: 'Konijn · bont', kind: 'animal', asset: 'konijn-bont' },
  { id: 'dwerggeit', label: 'Dwerggeit', kind: 'animal', asset: 'dwerggeit' },
  { id: 'gaashek-laag', label: 'Laag gaashek', kind: 'fence', level: 'low', asset: 'gaashek-laag' },
  { id: 'lattenhek', label: 'Hoog lattenhek', kind: 'fence', level: 'high', asset: 'lattenhek' },
  { id: 'poort-laag', label: 'Lage poort', kind: 'gate', level: 'low', asset: 'poort-laag' },
  { id: 'draaipoort', label: 'Hoge poort', kind: 'gate', level: 'high', asset: 'draaipoort' }
];
const toolById = new Map(TOOLS.map(t => [t.id, t]));

const scene = new T.Scene();
scene.background = new T.Color(0x26352e);
const camera = new T.PerspectiveCamera(43, 1, 0.1, 90);
let renderer = null, cpu = false;

try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
} catch {
  const replacement = canvas.cloneNode(false);
  canvas.replaceWith(replacement);
  canvas = replacement;
  renderer = canvasRenderer(canvas);
  cpu = true;
}

scene.add(new T.HemisphereLight(0xf0f3df, 0x425344, 2.1));
const sun = new T.DirectionalLight(0xfff1d2, 2.5);
sun.position.set(-5, 10, 7);
sun.castShadow = true;
scene.add(sun);

const floor = new T.Mesh(
  new T.PlaneGeometry(SIZE, SIZE),
  new T.MeshStandardMaterial({ color: 0x718366, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.02;
floor.receiveShadow = true;
scene.add(floor);
if (!cpu) scene.add(new T.GridHelper(SIZE, CELLS, 0xd7d1a2, 0xb9bd91));
else {
  const quad=(x,z,X,Z,y)=>[[x,y,z],[x,y,Z],[X,y,Z],[X,y,z]];
  floor.geometry=new T.BoxGeometry(SIZE,.04,SIZE);
  floor.rotation.x=0; floor.position.y=-.02;
  floor.userData.groundFaces=[quad(ORIGIN,ORIGIN,-ORIGIN,-ORIGIN,.02)];
  floor.userData.groundOrder=-99;
  const grid = new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xabba85}));
  grid.userData.groundOrder=-98;grid.userData.groundFaces=[];
  for(let i=0;i<=CELLS;i++){
    const q=ORIGIN+i*CELL;
    grid.userData.groundFaces.push(quad(ORIGIN,q-.014,-ORIGIN,q+.014,.013),quad(q-.014,ORIGIN,q+.014,-ORIGIN,.013));
  }
  scene.add(grid);
}

let manifest;
let activeTool = null;
let activeTurn = 0;
let preview = null;
let previewToken = 0;
let selectedKey = null;
let drag = null;
let pointerNdc = new T.Vector2();
let pointerKnown = false;
let yaw = 0.72, elevation = 0.55, distance = 15.5;
let reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
let lastAnimalMessage = '';

const records = { edges: [], items: [] };
let editingPathKey = null;
const isPath = r => toolById.get(r?.asset)?.kind === 'path';
const gardenPaths = () => records.items.filter(isPath);
const gardenPathState = () => analyzePathLayout(gardenPaths(), records.edges);
const checkPathEdit = (afterPaths, afterEdges = records.edges, options = {}) =>
  validatePathEdit(gardenPaths(), afterPaths, records.edges, afterEdges, options);
const edgeObjects = new Map();
const itemObjects = new Map();
const postMap = new Map();
const actors = new Map();
const raycaster = new T.Raycaster();
const clock = new T.Clock();

function setStatus(text) { $('#status').textContent = text; }
function nodeKey(ix, iz) { return `${ix},${iz}`; }
function worldNode(ix, iz) { return [ORIGIN + ix * CELL, ORIGIN + iz * CELL]; }
function worldCell(ix, iz) { return [ORIGIN + (ix + 0.5) * CELL, ORIGIN + (iz + 0.5) * CELL]; }
function nodePos(key) { return key.split(',').map(Number); }
function setOwner(root, key) {
  root.traverse(o => { if (o.isMesh) o.userData.ownerKey = key; });
}
function setShadow(root) {
  root.traverse(o => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if(cpu){ o.userData.renderRealGeometry=true; o.userData.realSkin=o.isSkinnedMesh; } }
  });
}
function recordFor(key) {
  return records.edges.find(r => r.key === key) || records.items.find(r => r.key === key);
}
function edgePoints(r) {
  const d = DIRECTIONS[r.turn];
  return [[r.ix, r.iz], [r.ix + d.x, r.iz + d.z]];
}
function edgeId(r) {
  return edgePoints(r).map(p => nodeKey(...p)).sort().join('|');
}
function edgeInBounds(r) {
  const [a, b] = edgePoints(r);
  return [a, b].every(([x, z]) => x >= 0 && x <= CELLS && z >= 0 && z <= CELLS);
}
function toolForEdge(r) {
  return TOOLS.find(t => t.asset === r.asset && t.kind === r.kind);
}
function isAnimal(id) { return ANIMALS.has(id); }

async function getGltf(id, fresh = false) {
  const meta = manifest.assets[id];
  if (!meta) throw new Error(`Asset ${id} staat niet in het manifest.`);
  const base = new URL('./models/dierenwerf/', import.meta.url);
  const url = new URL(meta.path, base).href;
  if (fresh || isAnimal(id)) return loader.loadAsync(url);
  if (!cache.has(id)) {
    cache.set(id, loader.loadAsync(url).catch(e => { cache.delete(id); throw e; }));
  }
  return cache.get(id);
}
async function modelRoot(id) {
  const gltf = await getGltf(id);
  const root = gltf.scene.clone(true);
  setShadow(root);
  return { root, gltf };
}
async function makeBundle(tool, gateOpen = false) {
  const group = new T.Group();
  let root, gltf, leaf = null;

  if (tool.kind === 'path') {
  root = createGardenPath(tool.asset);
  setShadow(root);
  group.add(root);
} else if (tool.kind === 'gate') {
    const hingeId = tool.level === 'low' ? 'scharnier-laag' : 'scharnier';
    const [gate, hinge] = await Promise.all([modelRoot(tool.asset), modelRoot(hingeId)]);
    const offset = manifest.connections.gateAndHingeOffset;
    gate.root.position.set(...offset);
    hinge.root.position.set(...offset);
    group.add(hinge.root, gate.root);
    gate.root.rotation.y = gateOpen ? -Math.PI / 2 : 0;
    root = gate.root;
    leaf = gate.root;
    gltf = gate.gltf;
  } else if (isAnimal(tool.asset)) {
    gltf = await getGltf(tool.asset, true);
    root = gltf.scene;
    setShadow(root);
    group.add(root);
  } else {
    const model = await modelRoot(tool.asset);
    root = model.root;
    gltf = model.gltf;
    group.add(root);
  }

  const originals = [];
  group.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const original = o.material;
    const ghost = m => {
      const copy = m.clone();
      copy.transparent = true;
      copy.opacity = 0.52;
      copy.depthWrite = false;
      return copy;
    };
    o.material = Array.isArray(original) ? original.map(ghost) : ghost(original);
    originals.push([o, original]);
  });
  return { group, root, gltf, leaf, originals };
}
function restoreMaterials(bundle) {
  for (const [mesh, material] of bundle.originals) mesh.material = material;
  bundle.originals.length = 0;
}
function dropPreview() {
  previewToken++;
  if (preview) scene.remove(preview.group);
  preview = null;
}
async function loadPreview(tool) {
  dropPreview();
  if (!tool) return;
  const token = previewToken;
  try {
    const bundle = await makeBundle(tool);
    if (token !== previewToken) return;
    preview = { ...bundle, toolId: tool.id, valid: false };
    scene.add(preview.group);
  } catch (e) {
    setStatus(`Preview laden lukte niet: ${e.message}`);
  }
}
function cameraUpdate() {
  const horizontal = distance * Math.cos(elevation);
  camera.position.set(horizontal * Math.sin(yaw), distance * Math.sin(elevation), horizontal * Math.cos(yaw));
  camera.lookAt(0, 0, 0);
}
cameraUpdate();

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();
  pointerNdc.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  pointerKnown = true;
}
function groundHit() {
  if (!pointerKnown) return null;
  raycaster.setFromCamera(pointerNdc, camera);
  return raycaster.intersectObject(floor, false)[0]?.point || null;
}
function snapNode(point) {
  const ix = Math.max(0, Math.min(CELLS, Math.round((point.x - ORIGIN) / CELL)));
  const iz = Math.max(0, Math.min(CELLS, Math.round((point.z - ORIGIN) / CELL)));
  return { ix, iz };
}
function snapCell(point) {
  const ix = Math.max(0, Math.min(CELLS - 1, Math.floor((point.x - ORIGIN) / CELL)));
  const iz = Math.max(0, Math.min(CELLS - 1, Math.floor((point.z - ORIGIN) / CELL)));
  return { ix, iz };
}
function setWorldTransform(group, r, edge) {
  const [x, z] = edge ? worldNode(r.ix, r.iz) : worldCell(r.ix, r.iz);
  group.position.set(x, 0, z);
  group.rotation.set(0, -r.turn * Math.PI / 2, 0);
}
function updatePreview() {
  if (!preview || !activeTool) return;
  const point = groundHit();
  if (!point) { preview.group.visible = false; return; }
  preview.group.visible = true;
  const edge = activeTool.kind === 'fence' || activeTool.kind === 'gate';
  const spot = edge ? snapNode(point) : snapCell(point);
  const fake = { ...spot, turn: activeTurn };
  setWorldTransform(preview.group, fake, edge);
  preview.valid = !edge || edgeInBounds({ ...fake, kind: activeTool.kind, asset: activeTool.asset, level: activeTool.level });
}

function toolClick(id) {
  editingPathKey = null;
  activeTool = toolById.get(id);
  activeTurn = 0;
  selectedKey = null;
  $('#selection').textContent = `Preview: ${activeTool.label}. Klik op het erf om te plaatsen.`;
  renderControls();
  loadPreview(activeTool);
}
function renderControls() {
  document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === activeTool?.id));
  const pathState = gardenPathState();
  const selectedPath = isPath(recordFor(selectedKey));
  const legacy = pathState.legacyKeys.has(selectedKey);
  $('#rotate').disabled = !activeTool && !selectedPath;
  $('#move-selected').disabled = !selectedPath;
  $('#remove-legacy').hidden = !legacy;
  $('#cancel').disabled = !activeTool && !selectedKey;
  const selectedEdge = records.edges.find(r => r.key === selectedKey && r.kind === 'gate');
  $('#gate').disabled = !selectedEdge;
  $('#gate').textContent = selectedEdge?.open ? 'Sluit poort' : 'Open poort';
  $('#remove').disabled = !selectedKey || legacy;
  const list=$('#placed');
  list.replaceChildren(new Option('Geen selectie',''));
  for(const r of [...records.edges,...records.items]){
    const label=toolById.get(r.asset)?.label||r.asset;
    list.add(new Option(label+(r.kind==='gate'?(r.open?' · open':' · dicht'):'') + (pathState.legacyKeys.has(r.key) ? ' · oud los pad' : ''),r.key));
  }
  list.value=selectedKey||'';
  if (!activeTool && !selectedKey) $('#selection').textContent = 'Kies een onderdeel. Klik daarna op het erf.';
  if (selectedKey) {
    const r = recordFor(selectedKey);
    $('#selection').textContent = legacy ? 'Oud los pad. Sluit het aan op een poort of verwijder de losse tak.' : r ? `Geselecteerd: ${toolForEdge(r)?.label || TOOLS.find(t => t.asset === r.asset)?.label || r.asset}.` : 'Onderdeel geselecteerd.';
  }
}

function canAddEdge(r) {
  if (!edgeInBounds(r)) return 'Dit hekstuk past niet op het raster.';
  if (records.edges.some(e => edgeId(e) === edgeId(r))) return 'Op deze plek staat al een hekstuk.';
  const proposed = new Set(edgePoints(r).map(p => nodeKey(...p)));
  for (const existing of records.edges) {
    if (existing.level !== r.level && edgePoints(existing).some(p => proposed.has(nodeKey(...p)))) {
      return 'Houd één hoogte aan in een aaneengesloten verblijf.';
    }
  }
  return '';
}
async function clonePost(id) {
  const { root } = await modelRoot(id);
  return root;
}
function ownerForPost(entry) {
  const first = entry.owners.values().next().value;
  setOwner(entry.group, first);
}
async function mountEdge(r, bundle) {
  const points = edgePoints(r);
  const postId = r.level === 'low' ? 'paal-laag' : 'paal';
  const missing = points.map(p => nodeKey(...p)).filter(k => !postMap.has(k));
  const newPosts = await Promise.all(missing.map(async key => {
    const [ix, iz] = nodePos(key);
    const [x, z] = worldNode(ix, iz);
    const root = await clonePost(postId);
    const group = new T.Group();
    group.position.set(x, 0, z);
    group.add(root);
    return [key, group];
  }));

  for (const [key, group] of newPosts) {
    postMap.set(key, { group, owners: new Set() });
    scene.add(group);
  }
  r.kind === 'gate' && bundle.leaf && (bundle.leaf.rotation.y = r.open ? -Math.PI / 2 : 0);
  setWorldTransform(bundle.group, r, true);
  setOwner(bundle.group, r.key);
  scene.add(bundle.group);
  edgeObjects.set(r.key, { group: bundle.group, leaf: bundle.leaf });
  for (const p of points) {
    const key = nodeKey(...p);
    const entry = postMap.get(key);
    entry.owners.add(r.key);
    ownerForPost(entry);
  }
  if (!records.edges.some(e => e.key === r.key)) records.edges.push(r);
}
async function mountItem(r, bundle) {
  setWorldTransform(bundle.group, r, false);
  setOwner(bundle.group, r.key);
  scene.add(bundle.group);
  itemObjects.set(r.key, bundle.group);
  if (!records.items.some(e => e.key === r.key)) records.items.push(r);
  if (isAnimal(r.asset)) mountAnimal(r, bundle);
}
function mountAnimal(r, bundle) {
  const meta = manifest.assets[r.asset];
  const clips = meta.clips || [];
  const restMeta = clips.find(c => c.name.endsWith('.Rust'));
  const moveMeta = clips.find(c => c.name.endsWith('.Hup')) || clips.find(c => c.name.endsWith('.Stap'));
  const findClip = c => c && (bundle.gltf.animations.find(a => a.name === c.name) || bundle.gltf.animations.find(a => a.name.endsWith(c.name.split('.').at(-1))));
  const mixer = new T.AnimationMixer(bundle.root);
  const restClip = findClip(restMeta), moveClip = findClip(moveMeta);
  const actor = {
    key: r.key, asset: r.asset, group: bundle.group, mixer,
    restAction: restClip ? mixer.clipAction(restClip) : null,
    moveAction: moveClip ? mixer.clipAction(moveClip) : null,
    moveMeta, hopping: false, wait: 6.5
  };
  mixer.addEventListener('loop', e => {
    if (e.action === actor.moveAction && actor.hopping && !moveByRoot(actor)) stopMotion(actor);
  });
  mixer.addEventListener('finished', e => {
    if (e.action === actor.moveAction && actor.hopping) {
      moveByRoot(actor);
      stopMotion(actor);
    }
  });
  actors.set(r.key, actor);
  actor.mixer.timeScale = reducedMotion ? 0 : 1;
  playRest(actor);
}
function playRest(actor) {
  actor.mixer.stopAllAction();
  actor.hopping = false;
  if (actor.restAction) {
    actor.restAction.reset();
    actor.restAction.setLoop(T.LoopRepeat, Infinity);
    actor.restAction.play();
  }
}
function stopMotion(actor) {
  playRest(actor);
  actor.wait = 6.5;
}
function pointInPoly(x, z, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    const cross = ((a.z > z) !== (b.z > z)) &&
      (x < ((b.x - a.x) * (z - a.z)) / ((b.z - a.z) || 1e-9) + a.x);
    if (cross) inside = !inside;
  }
  return inside;
}
function edgeDistance(x, z, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz));
}
function pathBetween(start, goal, skipKey) {
  const graph = new Map();
  for (const e of records.edges) {
    if (e.key === skipKey || (e.kind === 'gate' && e.open)) continue;
    const [a, b] = edgePoints(e).map(p => nodeKey(...p));
    if (!graph.has(a)) graph.set(a, []);
    if (!graph.has(b)) graph.set(b, []);
    graph.get(a).push(b); graph.get(b).push(a);
  }
  const queue = [start], previous = new Map([[start, null]]);
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    if (at === goal) break;
    for (const next of graph.get(at) || []) {
      if (!previous.has(next)) { previous.set(next, at); queue.push(next); }
    }
  }
  if (!previous.has(goal)) return null;
  const path = [];
  for (let p = goal; p !== null; p = previous.get(p)) path.push(p);
  return path.reverse();
}
function pens() {
  const out = [];
  for (const gate of records.edges.filter(e => e.kind === 'gate' && !e.open)) {
    const [a, b] = edgePoints(gate).map(p => nodeKey(...p));
    const path = pathBetween(a, b, gate.key);
    if (!path || path.length < 4 || new Set(path).size !== path.length) continue;
    const points = path.map(k => {
      const [ix, iz] = nodePos(k), [x, z] = worldNode(ix, iz);
      return { x, z };
    });
    let twiceArea = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i], q = points[(i + 1) % points.length];
      twiceArea += p.x * q.z - q.x * p.z;
    }
    if (Math.abs(twiceArea) / 2 + 1e-8 < 4 * CELL * CELL) continue;
    out.push(points);
  }
  return out;
}
function penAt(x, z) {
  const radius = 0.14;
  for (const poly of pens()) {
    if (!pointInPoly(x, z, poly)) continue;
    let clear = true;
    for (let i = 0; i < poly.length; i++) {
      if (edgeDistance(x, z, poly[i], poly[(i + 1) % poly.length]) < radius) { clear = false; break; }
    }
    if (clear) return poly;
  }
  return null;
}
function moveByRoot(actor) {
  if (!actor.moveMeta || !penAt(actor.group.position.x, actor.group.position.z)) return false;
  const [dx0, , dz0] = actor.moveMeta.rootMotion;
  const baseYaw = actor.group.rotation.y;
  for (let i = 0; i < 4; i++) {
    const angle = baseYaw + i * Math.PI / 2;
    const dx = dx0 * Math.cos(angle) + dz0 * Math.sin(angle);
    const dz = -dx0 * Math.sin(angle) + dz0 * Math.cos(angle);
    if (penAt(actor.group.position.x + dx, actor.group.position.z + dz)) {
      actor.group.rotation.y = angle;
      actor.group.position.x += dx;
      actor.group.position.z += dz;
      return true;
    }
  }
  return false;
}
function startMotion(actor) {
  if (reducedMotion || !actor.moveAction || !penAt(actor.group.position.x, actor.group.position.z)) return;
  actor.mixer.stopAllAction();
  actor.moveAction.reset();
  actor.moveAction.setLoop(T.LoopRepeat, actor.asset === 'dwerggeit' ? 2 : 3);
  actor.moveAction.clampWhenFinished = true;
  actor.moveAction.play();
  actor.hopping = true;
}
function updateAnimals(dt) {
  for (const actor of actors.values()) {
    if (actor.hopping && !penAt(actor.group.position.x, actor.group.position.z)) stopMotion(actor);
    actor.mixer.timeScale = reducedMotion ? 0 : 1;
    actor.mixer.update(dt);
    if (!reducedMotion && !actor.hopping && penAt(actor.group.position.x, actor.group.position.z)) {
      actor.wait -= dt;
      if (actor.wait <= 0) startMotion(actor);
    }
  }

  const list = [...actors.values()];
  let message;
  if (!list.length) message = 'Plaats een konijn. Huppen staat pas aan binnen een gesloten verblijf.';
  else if (reducedMotion) message = 'Minder bewegen staat aan; de dieren blijven in hun rustpose.';
  else if (!pens().length) message = 'Geen gesloten verblijf: de konijnen blijven rusten en routebegrenzing is niet actief.';
  else if (!list.some(a => penAt(a.group.position.x, a.group.position.z))) message = 'Een dier staat buiten het gesloten verblijf; daar is geen routebegrenzing actief.';
  else message = 'Dier binnen een gesloten proefomheining. Een konijn rust/snuffelt en hopt af en toe een klein stukje.';
  if (message !== lastAnimalMessage) {
    $('#animal-status').textContent = message;
    lastAnimalMessage = message;
  }
}

function recordVersion(id) {
  return manifest.assets[id]?.version ??
    (toolById.get(id)?.kind === 'path' ? CITY_PATH_VERSION : null);
}
function makeKey() { return `erf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schema: 1, assetVersion: manifest.version, reducedMotion,
      edges: records.edges.map(({ key, kind, level, asset, ix, iz, turn, open }) => ({
        key, kind, level, asset, version: recordVersion(asset), ix, iz, turn, open: !!open
      })),
      items: records.items.map(({ key, asset, ix, iz, turn }) => ({
        key, asset, version: recordVersion(asset), ix, iz, turn
      }))
    }));
    setStatus('Bewaard op dit apparaat.');
  } catch {
    setStatus('Opslaan lukte niet; controleer de browseropslag op dit apparaat.');
  }
}
function validStored(r, edge) {
  return r && typeof r.key === 'string' && toolById.has(r.asset) &&
    (edge ? ['fence', 'gate'].includes(r.kind) : ['item', 'animal', 'path'].includes(toolById.get(r.asset).kind)) &&
    Number.isInteger(r.ix) && Number.isInteger(r.iz) &&
    Number.isInteger(r.turn) && r.turn >= 0 && r.turn < 4 &&
    r.version === recordVersion(r.asset);
}
async function restore() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}
  if (!saved || saved.schema !== 1) return;
  if (saved.assetVersion === manifest.version && typeof saved.reducedMotion === 'boolean') {
    reducedMotion = saved.reducedMotion;
  }
  $('#less-motion').checked = reducedMotion;

  for (const r of Array.isArray(saved.edges) ? saved.edges : []) {
    if (!validStored(r, true) || !edgeInBounds(r) || !toolForEdge(r) || records.edges.some(e => edgeId(e) === edgeId(r))) continue;
    const tool = toolForEdge(r);
    const bundle = await makeBundle(tool, !!r.open);
    await mountEdge(r, bundle);
  }
  for (const r of Array.isArray(saved.items) ? saved.items : []) {
    if (!validStored(r, false)) continue;
    const tool = toolById.get(r.asset);
    const bundle = await makeBundle(tool);
    await mountItem(r, bundle);
  }
}
function removeSelected() {
  if (!selectedKey) return;
  const edgeIndex = records.edges.findIndex(r => r.key === selectedKey);
  if (edgeIndex >= 0) {
    const r = records.edges[edgeIndex];
    if (r.kind === 'gate') {
      const result = checkPathEdit(gardenPaths(), records.edges.filter(e => e.key !== r.key));
      if (!result.ok) { setStatus('Deze poort is de enige aansluiting voor een pad.'); return; }
    }
    scene.remove(edgeObjects.get(r.key)?.group);
    edgeObjects.delete(r.key);
    for (const p of edgePoints(r)) {
      const key = nodeKey(...p), post = postMap.get(key);
      if (!post) continue;
      post.owners.delete(r.key);
      if (!post.owners.size) { scene.remove(post.group); postMap.delete(key); }
      else ownerForPost(post);
    }
    records.edges.splice(edgeIndex, 1);
  } else {
    const index = records.items.findIndex(r => r.key === selectedKey);
    if (index >= 0) {
      const r = records.items[index];
      if (isPath(r)) {
        const result = checkPathEdit(gardenPaths().filter(p => p.key !== r.key));
        if (!result.ok) { setStatus(result.reason); return; }
      }
      removeItems(new Set([r.key]));
    }
  }
  selectedKey = null;
  renderControls();
  save();
}
function removeItems(keys) {
  for (const key of keys) {
    scene.remove(itemObjects.get(key));
    itemObjects.delete(key);
    actors.delete(key);
  }
  records.items = records.items.filter(r => !keys.has(r.key));
}
function removeLegacyBranch() {
  const component = componentForKey(gardenPathState(), selectedKey);
  if (!component?.legacy) return;
  const keys = new Set(component.keys);
  const result = checkPathEdit(gardenPaths().filter(r => !keys.has(r.key)), records.edges,
    { allowLegacyRemovalKeys: keys });
  if (!result.ok) { setStatus(result.reason); return; }
  removeItems(keys);
  selectedKey = null;
  renderControls();
  save();
}
function beginMoveSelectedPath() {
  const r = recordFor(selectedKey);
  if (!isPath(r)) return;
  editingPathKey = r.key;
  activeTool = toolById.get(r.asset);
  activeTurn = r.turn;
  selectedKey = null;
  $('#selection').textContent = 'Klik op de nieuwe plek. Het pad moet aangesloten blijven.';
  renderControls();
  loadPreview(activeTool);
}
function rotatePathOrPreview() {
  if (activeTool) { activeTurn = (activeTurn + 1) % 4; return; }
  const r = recordFor(selectedKey);
  if (!isPath(r)) return;
  const next = { ...r, turn: (r.turn + 1) % 4 };
  const result = checkPathEdit(gardenPaths().map(p => p.key === r.key ? next : p),
    records.edges, { requireConnectedKey: r.key });
  if (!result.ok) { setStatus(result.reason); return; }
  r.turn = next.turn;
  setWorldTransform(itemObjects.get(r.key), r, false);
  renderControls();
  save();
}
function toggleGate() {
  const r = records.edges.find(e => e.key === selectedKey && e.kind === 'gate');
  if (!r) return;
  r.open = !r.open;
  const leaf = edgeObjects.get(r.key)?.leaf;
  if (leaf) leaf.rotation.y = r.open ? -Math.PI / 2 : 0;
  renderControls();
  save();
}
async function placeAt(point) {
  if (!activeTool || !preview) return;
  const tool = activeTool, bundle = preview;
  const edge = tool.kind === 'fence' || tool.kind === 'gate';
  const spot = edge ? snapNode(point) : snapCell(point);
  const r = {
    key: editingPathKey ?? makeKey(), kind: tool.kind, level: tool.level, asset: tool.asset,
    version: recordVersion(tool.asset), ...spot, turn: activeTurn, open: false
  };
  if (edge) {
    const issue = canAddEdge(r);
    if (issue) { setStatus(issue); return; }
  }

  if (tool.kind === 'fence') {
    const result = checkPathEdit(gardenPaths(), [...records.edges, r]);
    if (!result.ok) { setStatus('Dit hek zou een pad blokkeren. Gebruik hier een poort.'); return; }
  }
  if (tool.kind === 'path') {
    const paths = gardenPaths().filter(p => p.key !== r.key);
    if (paths.some(p => p.ix === r.ix && p.iz === r.iz)) {
      setStatus('Hier ligt al een padtegel.'); return;
    }
    const result = checkPathEdit([...paths, r], records.edges, { requireConnectedKey: r.key });
    if (!result.ok) { setStatus(result.reason); return; }
    if (editingPathKey) {
      const original = recordFor(editingPathKey);
      const group = itemObjects.get(editingPathKey);
      Object.assign(original, spot, { turn: r.turn });
      setWorldTransform(group, original, false);
      dropPreview();
      activeTool = null;
      selectedKey = editingPathKey;
      editingPathKey = null;
      renderControls();
      save();
      return;
    }
  }
  restoreMaterials(bundle);
  preview = null;
  activeTool = null;
  selectedKey = null;
  renderControls();

  try {
    if (edge) await mountEdge(r, bundle);
    else await mountItem(r, bundle);
    save();
    if (edge) setStatus('Geplaatst. Deel een hoekpaal met het volgende hekstuk.');
    else setStatus('Geplaatst op het raster.');
  } catch (e) {
    scene.remove(bundle.group);
    setStatus(`Plaatsen lukte niet: ${e.message}`);
  }
  renderControls();
}

function selectOwner(key) {
  if (!recordFor(key)) return;
  editingPathKey = null;
  dropPreview();
  activeTool = null;
  selectedKey = key;
  renderControls();
}
function screenRay(event) {
  updatePointer(event);
  raycaster.setFromCamera(pointerNdc, camera);
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const owned = activeTool ? null : raycaster.intersectObjects(scene.children, true)
    .find(hit => hit.object.userData.ownerKey);
  return { owned: owned?.object.userData.ownerKey, ground: groundHit() };
}

for (const button of document.querySelectorAll('[data-tool]')) {
  button.addEventListener('click', () => toolClick(button.dataset.tool));
}
$('#rotate').addEventListener('click', rotatePathOrPreview);
$('#move-selected').addEventListener('click', beginMoveSelectedPath);
$('#remove-legacy').addEventListener('click', removeLegacyBranch);
$('#cancel').addEventListener('click', () => {
  dropPreview(); activeTool = null; editingPathKey = null; selectedKey = null; renderControls();
});
$('#placed').onchange=e=>{
  if(e.target.value)selectOwner(e.target.value);
  else {selectedKey=null; renderControls();}
};
$('#remove').addEventListener('click', removeSelected);
$('#gate').addEventListener('click', toggleGate);
$('#less-motion').checked = reducedMotion;
$('#less-motion').addEventListener('change', () => {
  reducedMotion = $('#less-motion').checked;
  for (const actor of actors.values()) {
    if (reducedMotion) stopMotion(actor);
    actor.mixer.timeScale = reducedMotion ? 0 : 1;
  }
  save();
});

canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, moved: false };
});
canvas.addEventListener('pointermove', e => {
  updatePointer(e);
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  if (drag.moved) {
    yaw -= dx * 0.006;
    elevation = Math.max(0.18, Math.min(1.2, elevation + dy * 0.005));
    drag.x = e.clientX; drag.y = e.clientY;
    cameraUpdate();
  }
});
canvas.addEventListener('pointerup', async e => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  if (moved) return;
  const hit = screenRay(e);
  if (hit.owned) { selectOwner(hit.owned); return; }
  if (activeTool && hit.ground) await placeAt(hit.ground);
});
window.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'r' && activeTool) {
    activeTurn = (activeTurn + 1) % 4;
  }
});

function resize() {
  if (!renderer) return;
  const {width:w,height:h}=canvas.getBoundingClientRect();
  renderer.setSize(w,h,false);
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

async function boot() {
  try {
    const response = await fetch(new URL('./models/dierenwerf/manifest.json', import.meta.url));
    if (!response.ok) throw new Error('Manifest ontbreekt.');
    manifest = await response.json();
    if (manifest.version !== '1.0.0' || manifest.grid !== CELL || manifest.up !== '+Y' || manifest.front !== '+Z') {
      throw new Error('Onverwachte catalogusversie of rastermaat.');
    }
    await restore();
    canvas.dataset.renderer=cpu?'Canvas':'WebGL';
    $('#less-motion').checked = reducedMotion;
    renderControls();
    setStatus(records.edges.length || records.items.length ? 'Je erf is geladen.' : 'Begin je eerste pad bij een poort.');
  } catch (e) {
    setStatus(`De speelproef kan niet starten: ${e.message}`);
  }
}
let lastDraw=0;
function frame(t=0) {
  requestAnimationFrame(frame);
  if(cpu&&t-lastDraw<70)return;
  lastDraw=t;
  const dt = Math.min(clock.getDelta(), 0.12);
  if (renderer) {
    updatePreview();
    updateAnimals(dt);
    renderer.render(scene, camera);
  }
}
if (renderer) {
  boot();
  frame();
}
