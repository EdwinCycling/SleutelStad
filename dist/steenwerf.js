import * as T from './vendor/three.module.min.js';
import { nativePiece } from './props.js';
import { canvasRenderer } from './fallback.js';
import { catalog } from './catalogus-data.js';
import {
  PARTS, CELL, GRID_LIMIT, BUILD_ZONE_HALF, PARCEL, KORENBLOEM_ASSETS, STORAGE_KEY, HOME_LAYOUT,
  initialState, restoreState, grantLocalTestDukaten, awardQuest, buyPart, snapIndex, canPlace, captureBuildSnapshot, restoreBuildSnapshot
} from './steenwerf-core.js';
import {createActiveClock,mountMyCity,partCard} from './ui/mijn-stad.js';

const $ = selector => document.querySelector(selector);
const fromCity = new URLSearchParams(location.search).get('from') === 'city';
if (fromCity) {
  $('#back-link').href = './index.html?return=werf';
  $('#back-link').textContent = '← Door de poort terug naar de stad';
  $('#walk-erf').href = './kromme-erf/index.html?from=city';
}
const canvas = $('#yard');
const scene = new T.Scene();
const renderer = canvasRenderer(canvas);
const camera = new T.PerspectiveCamera(43, 1, 0.1, 600);
const raycaster = new T.Raycaster();
const pointer = new T.Vector2();
const floorSize = PARCEL.width;
const floor = new T.Mesh(
  new T.BoxGeometry(floorSize, 0.08, PARCEL.depth),
  new T.MeshBasicMaterial({ color: 0x6f8952 })
);
floor.position.y = -0.04;
scene.add(floor);

const quad = (x1, z1, x2, z2, y) => [[x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1]];
floor.userData.groundFaces = [quad(-PARCEL.width/2,-PARCEL.depth/2,PARCEL.width/2,PARCEL.depth/2,0)];
floor.userData.groundOrder = -99;
const gridMaterial = new T.MeshBasicMaterial({ color: 0xb6a98d });
const grid = new T.Mesh(new T.BoxGeometry(),gridMaterial);
grid.userData.groundOrder = -98;
grid.userData.groundFaces = [];
for (let i=-9;i<=9;i++) {
  const pos=i*CELL;
  grid.userData.groundFaces.push(
    quad(-BUILD_ZONE_HALF,pos-.014,BUILD_ZONE_HALF,pos+.014,.013),
    quad(pos-.014,-BUILD_ZONE_HALF,pos+.014,BUILD_ZONE_HALF,.013)
  );
}
for (const [x1,z1,x2,z2] of [
  [-12,-12,12,-12],[-12,12,12,12],[-12,-12,-12,12],[12,-12,12,12]
]) grid.userData.groundFaces.push(quad(x1,z1,x2,z2,.025));
scene.add(grid);

let state = initialState();
try {
  state = restoreState(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
} catch {
  state = initialState();
}

const savedBeforeTestGrant = JSON.stringify(state);
if (grantLocalTestDukaten(state, location.hostname)) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    state = restoreState(JSON.parse(savedBeforeTestGrant));
  }
}

let catalogById = new Map();
let placed = [];
let activeId = null;
let activeTurn = 0;
let selectedKey = null;
let busy = false;
let dirty = true;
let viewYaw = Math.PI;
let viewElevation = 0.48;
let drag = null;
let previewObject = null;
let previewToken = 0;
let previewSpot = null;
let lastPointer = null;
let moveKey = null;
let retainedPieces = [];
const undoStack = [];
const activeClock=createActiveClock();
function routeAssignments(){
  try{
    const saved=JSON.parse(sessionStorage.getItem('sleutelstad:werf-return:v1')||'null');
    const questions=saved?.lesson?.questions||[],done=new Set(saved?.completed||[]);
    const next=questions.find(q=>!done.has(q.id));
    return questions.map(q=>({id:q.id,title:q.title,subject:q.subject,level:q.level,station:q.station,done:done.has(q.id),available:q.id===next?.id,next:next?.station,hintEnabled:Boolean(saved?.lesson?.hints&&q.hint),reward:q.level*10}));
  }catch{return [];}
}
const cityPanel=mountMyCity({clock:activeClock,getSnapshot:()=>({wallet:state,placed:currentPieceRecords(),assignments:routeAssignments(),time:activeClock.read()}),onChoosePart:id=>choosePart(id)});
const cityEntry=document.createElement('button');cityEntry.type='button';cityEntry.className='ss-button ss-button-primary ss-city-entry';cityEntry.textContent='Mijn stad';cityEntry.addEventListener('click',()=>cityPanel.open());$('.topbar').append(cityEntry);
window.addEventListener('pointerdown',()=>activeClock.activity(),{passive:true});
for(const control of document.querySelectorAll('.panel button,#back-link'))control.classList.add('ss-button');
const builderPanel = $('#builder-panel');
$('#panel-side').addEventListener('click', event => {
  const left = builderPanel.classList.toggle('left-side');
  event.currentTarget.setAttribute('aria-label', left ? 'Verplaats zijpaneel naar rechts' : 'Verplaats zijpaneel naar links');
  event.currentTarget.title = left ? 'Zijpaneel naar rechts' : 'Zijpaneel naar links';
});
$('#panel-collapse').addEventListener('click', event => {
  const collapsed = builderPanel.classList.toggle('collapsed');
  event.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  event.currentTarget.setAttribute('aria-label', collapsed ? 'Klap zijpaneel open' : 'Klap zijpaneel in');
  event.currentTarget.textContent = collapsed ? 'Open' : 'Inklappen';
});
$('#parcel-name-input').value = state.parcel?.name || PARCEL.name;
$('#parcel-meta').textContent = `${PARCEL.width} × ${PARCEL.depth} m · raster ${String(CELL).replace('.', ',')} m`;
$('#parcel-save-name').addEventListener('click', () => {
  const name = $('#parcel-name-input').value.trim().slice(0, 80);
  if (!name) {
    setStatus('Geef de kavel eerst een naam.');
    $('#parcel-name-input').focus();
    return;
  }
  state.parcel = { ...(state.parcel || PARCEL), name };
  save();
  setStatus(`Kavelnaam bewaard: ${name}.`);
});

function setStatus(text) { $('#status').textContent = text; }

function currentPieceRecords() {
  const visible = placed.map(partRecord);
  const visibleKeys = new Set(visible.map(piece => piece.key));
  return [
    ...visible,
    ...retainedPieces.filter(piece => !visibleKeys.has(piece.key))
  ];
}

function save() {
  try {
    const pieces = currentPieceRecords();
    state.pieces = pieces;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schema: 2,
      parcel: state.parcel || PARCEL,
      balance: state.balance,
      jobDone: state.jobDone,
      cityRewardDone: state.cityRewardDone,
      testDukatenGranted: state.testDukatenGranted,
      starterKitGranted: true,
      stock: state.stock,
      pieces
    }));
    setStatus('Opgeslagen op dit apparaat. De rest van Sleutelstad is niet aangepast.');
  } catch {
    setStatus('Opslaan lukte niet; controleer de browseropslag op dit apparaat.');
  }
}

function button(label, onClick, disabled = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.disabled = disabled;
  b.addEventListener('click', onClick);
  return b;
}

function renderUI() {
  cityEntry.textContent = `${state.balance} dukaten · Mijn stad`;
  $('#balance').textContent = `${state.balance} dukaten`;
  if(fromCity) $('.job').hidden=true;
  $('#job-status').textContent = state.jobDone
    ? 'Opdracht afgerond. De 36 testdukaten zijn al bijgeschreven.'
    : 'De opdracht levert eenmalig 36 testdukaten op.';
  for (const answer of document.querySelectorAll('[data-answer]')) {
    answer.disabled = state.jobDone;
  }

  const store = $('#store');
  const stock = $('#stock');
  store.replaceChildren();
  stock.replaceChildren();

  for (const part of PARTS) {
    const meta = catalogById.get(part.id);
    const partPlaced = currentPieceRecords().filter(piece => piece.partId === part.id).length;
    store.append(partCard(part, {
      meta, stock: state.stock[part.id], placed: partPlaced, balance: state.balance, canBuy: state.stock[part.id] < 99,
      onBuy: () => purchase(part.id),
      onPlace: () => choosePart(part.id),
      placeLabel: 'Kies om te plaatsen'
    }));
    const stockRow = document.createElement('div');
    stockRow.className = 'stock-row';
    stockRow.textContent = `${part.label}: ${state.stock[part.id]}`;
    stock.append(stockRow);
  }

  const selected = placed.find(piece => piece.key === selectedKey);
  $('#selection').textContent = activeId
    ? `Te plaatsen: ${PARTS.find(p => p.id === activeId).label} · draai ${activeTurn * 90}°`
    : selected
      ? `Geselecteerd: ${PARTS.find(p => p.id === selected.partId).label} · ${selected.turn * 90}°`
      : 'Kies een onderdeel uit je voorraad.';

  $('#move').disabled = busy || !selected || !!activeId;
  $('#undo').disabled = busy || undoStack.length === 0;
  $('#rotate').disabled = busy || (!activeId && !selected);
  $('#remove').disabled = busy || !selected || !!activeId;
    const list = $('#placed-parts');
  list.replaceChildren(new Option('Selecteer een bouwdeel', ''));
  for (const piece of placed) {
    const name = PARTS.find(p => p.id === piece.partId).label;
    list.add(new Option(name, piece.key));
  }
  list.value = selectedKey || '';
  $('#part-count').textContent = placed.length + ' geplaatst';
  $('#cancel').disabled = busy || (!activeId && !selected);
  dirty = true;
}

function purchase(id) {
  if (!buyPart(state, id)) {
    setStatus('Te weinig testdukaten voor dit onderdeel.');
    return;
  }
  save();
  renderUI();
  setStatus('Onderdeel gekocht en aan je voorraad toegevoegd.');
}

function choosePart(id) {
  if (state.stock[id] < 1) return;
  clearPreview();
  activeId = id;
  moveKey = null;
  activeTurn = 0;
  selectedKey = null;
  renderUI();
  setStatus('Bekijk de gekleurde preview en klik op een rastervak. R draait het onderdeel.');
  void loadPlacementPreview();
}

function moveSelectionToPreview() {
  const piece = placed.find(item => item.key === selectedKey);
  if (!piece || busy) return;
  clearPreview();
  activeId = piece.partId;
  moveKey = piece.key;
  activeTurn = piece.turn;
  selectedKey = null;
  renderUI();
  setStatus('Klik op een nieuw rastervak om dit onderdeel te verplaatsen.');
  void loadPlacementPreview();
}

function partRecord(piece) {
  return {
    key: piece.key,
    partId: piece.partId,
    version: piece.version,
    ix: piece.ix,
    iz: piece.iz,
    x: piece.ix * CELL,
    z: piece.iz * CELL,
    turn: piece.turn,
    rotationY: piece.turn * Math.PI / 2
  };
}

function setPieceTransform(object, piece) {
  const spec = PARTS.find(part => part.id === piece.partId);
  const angle = piece.turn * Math.PI / 2;
  const c = Math.round(Math.cos(angle)), s = Math.round(Math.sin(angle));
  const ox = spec.offsetX || 0, oz = spec.offsetZ || 0;
  object.position.set(
    piece.ix * CELL + ox * c + oz * s,
    spec.y + (spec.offsetY || 0),
    piece.iz * CELL - ox * s + oz * c
  );
  object.rotation.set(0, angle, 0);
}

function boxPart(width, height, depth, color, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(),
    new T.MeshStandardMaterial({ color, roughness: 0.92 })
  );
  mesh.userData.renderRealGeometry = true;
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y, z);
  return mesh;
}

function markGateAndPlot() {
  const marker = new T.Group();
  const amber = 0xc8a55c, wood = 0x654833;
  marker.add(boxPart(24, .045, .09, amber, 0, .035, 12));
  marker.add(boxPart(24, .045, .09, amber, 0, .035, -12));
  marker.add(boxPart(.09, .045, 24, amber, -12, .035, 0));
  marker.add(boxPart(.09, .045, 24, amber, 12, .035, 0));
  marker.add(boxPart(.18, 2.1, .18, wood, -1.3, 1.05, PARCEL.gate.z));
  marker.add(boxPart(.18, 2.1, .18, wood, 1.3, 1.05, PARCEL.gate.z));
  marker.add(boxPart(2.7, .16, .18, amber, 0, 2.14, PARCEL.gate.z));
  scene.add(marker);
}
function makeBuiltin(part) {
  const group = new T.Group();
  if (part.builtin === 'floor-concrete') {
    group.add(boxPart(2.4, 0.12, 2.4, 0x96938b, 0, 0.06, 0));
  } else if (part.builtin === 'floor-wood') {
    group.add(boxPart(2.4, 0.12, 2.4, 0x806044, 0, 0.06, 0));
    for (let i = -5; i <= 5; i++) {
      group.add(boxPart(0.025, 0.018, 2.34, 0xb0885b, i * 0.215, 0.13, 0));
    }
  } else {
    const section = new T.Group();
    const pitch = part.builtin === 'roof-left' ? Math.PI / 6 : -Math.PI / 6;
    section.add(boxPart(1.386, 0.12, 2.4, 0x9d4937));
    for (let i = -2; i <= 2; i++) {
      section.add(boxPart(0.035, 0.045, 2.34, 0xc2744f, i * 0.27, 0.065, 0));
    }
    section.rotation.z = pitch;
    group.add(section);
  }
  return group;
}

async function modelFor(id) {
  const part = PARTS.find(item => item.id === id);
  if (part?.builtin) return makeBuiltin(part);
  if (part?.modelPath) return nativePiece(part.modelPath);

  const meta = catalogById.get(id);
  const variant = meta?.variants?.lite || meta?.variants?.full;
  if (!variant || meta.version !== part?.version) {
    throw new Error(`Catalogusversie voor ${id} ontbreekt.`);
  }
  return nativePiece(variant.path.startsWith('models/') ? variant.path.slice(7) : variant.path);
}

markGateAndPlot();

function collides(candidate, exceptKey = null) {
  return !canPlace(
    candidate,
    currentPieceRecords().filter(piece => piece.key !== exceptKey),
    catalogById
  );
}

async function restorePlaced() {
  retainedPieces = [];
  for (const record of state.pieces) {
    try {
      const object = await modelFor(record.partId);
      setPieceTransform(object, record);
      object.userData.steenwerfKey = record.key;
      scene.add(object);
      placed.push({ ...record, object });
    } catch {
      retainedPieces.push({ ...record });
      setStatus('Een bewaard onderdeel bleef behouden, maar kon niet uit de catalogus worden getoond.');
    }
  }
}

function clearPreview() {
  previewToken++;
  if (previewObject) scene.remove(previewObject);
  previewObject = null;
  previewSpot = null;
  dirty = true;
}

function tintPreview(valid) {
  if (!previewObject) return;
  previewObject.traverse(object => {
    if (!object.isMesh || !object.material) return;
    const tint = material => material.color.setHex(valid ? 0x75bd72 : 0xd87562);
    if (Array.isArray(object.material)) object.material.forEach(tint);
    else tint(object.material);
  });
  dirty = true;
}

function placePreviewAt(ix, iz) {
  if (!previewObject || !activeId) return;
  previewSpot = { ix, iz };
  const spec = PARTS.find(part => part.id === activeId);
  const candidate = {
    key: moveKey || 'preview',
    partId: activeId, version: spec.version, ix, iz, turn: activeTurn
  };
  setPieceTransform(previewObject, candidate);
  previewObject.visible = true;
  tintPreview(!collides(candidate, moveKey));
}

function updatePreviewFromEvent(event) {
  if (!activeId || !previewObject || !event) return;
  lastPointer = { clientX: event.clientX, clientY: event.clientY };
  const rect = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObject(floor, false)[0];
  if (!hit) {
    previewObject.visible = false;
    previewSpot = null;
    dirty = true;
    return;
  }
  const ix = snapIndex(hit.point.x), iz = snapIndex(hit.point.z);
  placePreviewAt(ix, iz);
  if (Math.abs(hit.point.x) > BUILD_ZONE_HALF || Math.abs(hit.point.z) > BUILD_ZONE_HALF) {
    tintPreview(false);
    previewSpot = null;
  }
}

function ghostCopy(source) {
  const ghost = source.clone(true);
  ghost.traverse(object => {
    if (!object.isMesh || !object.material) return;
    const makeGhost = material => {
      const copy = material.clone();
      copy.transparent = true;
      copy.opacity = 0.42;
      copy.depthWrite = false;
      return copy;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(makeGhost)
      : makeGhost(object.material);
  });
  return ghost;
}

async function loadPlacementPreview() {
  const token = ++previewToken;
  const id = activeId;
  if (!id) return;
  try {
    const source = await modelFor(id);
    if (token !== previewToken || id !== activeId) return;
    previewObject = ghostCopy(source);
    previewObject.visible = false;
    scene.add(previewObject);
    if (lastPointer) updatePreviewFromEvent(lastPointer);
    if (!previewSpot) placePreviewAt(0, 0);
  } catch (error) {
    setStatus(`Preview laden lukte niet: ${error.message}`);
  }
}

function rememberBuild(stockDelta = {}) {
  undoStack.push(captureBuildSnapshot(currentPieceRecords(), stockDelta));
  if (undoStack.length > 25) undoStack.shift();
}

async function undoLastBuild() {
  if (busy || !undoStack.length) return;
  const saved = undoStack[undoStack.length - 1];
  const trial = { ...state, stock: { ...state.stock } };
  const descriptors = restoreBuildSnapshot(trial, saved);
  if (!descriptors) {
    setStatus('Deze stap kan niet ongedaan: de voorraadlimiet wordt overschreden.');
    return;
  }

  busy = true;
  renderUI();
  clearPreview();
  activeId = null;
  moveKey = null;

  try {
    const restored = [];
    const retained = [];
    for (const record of descriptors) {
      try {
        const object = await modelFor(record.partId);
        setPieceTransform(object, record);
        object.userData.steenwerfKey = record.key;
        restored.push({ ...record, object });
      } catch {
        retained.push({ ...record });
      }
    }

    for (const piece of placed) scene.remove(piece.object);
    placed = restored;
    retainedPieces = retained;
    state.stock = trial.stock;
    undoStack.pop();

    selectedKey = null;
    save();
    setStatus('Laatste bouwstap ongedaan gemaakt; voorraad en schuurtje zijn hersteld.');
  } finally {
    busy = false;
    renderUI();
  }
}

async function placeAt(ix, iz) {
  if (!activeId || busy) return;
  const spec = PARTS.find(part => part.id === activeId);
  const movingKey = moveKey;
  if (!movingKey && state.stock[spec.id] < 1) return;
  if (!movingKey && placed.length + retainedPieces.length >= 100) {
    setStatus('De bouwplaats is vol. Haal eerst een onderdeel weg.');
    return;
  }

  const candidate = {
    key: movingKey || `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    partId: spec.id, version: spec.version, ix, iz, turn: activeTurn
  };
  if (collides(candidate, movingKey)) {
    setStatus('Dit vak past niet. De rode preview botst; kies een ander rastervak of draai het.');
    placePreviewAt(ix, iz);
    return;
  }

  if (movingKey) {
    const piece = placed.find(item => item.key === movingKey);
    if (!piece) {
      setStatus('Dit onderdeel is niet meer beschikbaar om te verplaatsen.');
      return;
    }
    rememberBuild();
    Object.assign(piece, { ix, iz, turn: activeTurn });
    setPieceTransform(piece.object, piece);
    selectedKey = piece.key;
    activeId = null;
    moveKey = null;
    clearPreview();
    save();
    renderUI();
    setStatus('Verplaatst en bewaard.');
    return;
  }

  busy = true;
  renderUI();
  try {
    const object = await modelFor(spec.id);
    rememberBuild({ [spec.id]: -1 });
    setPieceTransform(object, candidate);
    object.userData.steenwerfKey = candidate.key;
    scene.add(object);
    placed.push({ ...candidate, object });
    state.stock[spec.id] -= 1;
    selectedKey = candidate.key;
    activeId = null;
    activeTurn = 0;
    moveKey = null;
    clearPreview();
    save();
    setStatus('Geplaatst. Je kunt het selecteren, draaien, verplaatsen of ongedaan maken.');
  } catch {
    setStatus('Het onderdeel kon niet worden geladen; je voorraad is niet aangepast.');
  } finally {
    busy = false;
    renderUI();
  }
}

function rotateSelection() {
  if (busy) return;
  if (activeId) {
    activeTurn = (activeTurn + 1) % 4;
    if (previewSpot) placePreviewAt(previewSpot.ix, previewSpot.iz);
    renderUI();
    setStatus('De preview is een kwartslag gedraaid.');
    return;
  }
  const piece = placed.find(item => item.key === selectedKey);
  if (!piece) return;
  const candidate = { ...partRecord(piece), turn: (piece.turn + 1) % 4 };
  if (collides(candidate, piece.key)) {
    setStatus('Draaien botst met een ander onderdeel; de vorige draai blijft staan.');
    return;
  }
  rememberBuild();
  piece.turn = candidate.turn;
  setPieceTransform(piece.object, piece);
  save();
  renderUI();
}

function removeSelection() {
  if (busy) return;
  const index = placed.findIndex(piece => piece.key === selectedKey);
  if (index < 0) return;
  const piece = placed[index];
  if (state.stock[piece.partId] >= 99) {
    setStatus('De voorraad is vol. Plaats eerst een deel voordat je dit teruggeeft.');
    return;
  }
  rememberBuild({ [piece.partId]: 1 });
  placed.splice(index, 1);
  scene.remove(piece.object);
  state.stock[piece.partId] += 1;
  selectedKey = null;
  save();
  renderUI();
  setStatus('Onderdeel verwijderd en teruggegeven aan je voorraad.');
}

function socketKeyFromHit(hit) {
  let node = hit?.object;
  while (node && !node.userData.steenwerfKey) node = node.parent;
  return node?.userData.steenwerfKey || null;
}

async function pickOrPlace(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  raycaster.setFromCamera(pointer, camera);

  if (!activeId) {
    const hit = raycaster.intersectObjects(placed.map(p => p.object), true)[0];
    const key = socketKeyFromHit(hit);
    if (key) {
      selectedKey = key;
      renderUI();
      return;
    }
  }

  const groundHit = raycaster.intersectObject(floor, false)[0];
  if (busy) return;
  if (!groundHit) {
    selectedKey = null;
    renderUI();
    return;
  }

  if (!activeId) {
    selectedKey = null;
    renderUI();
    setStatus('Kies een onderdeel uit je voorraad om te bouwen.');
    return;
  }

  if (Math.abs(groundHit.point.x) > BUILD_ZONE_HALF || Math.abs(groundHit.point.z) > BUILD_ZONE_HALF) {
    setStatus('Dit valt buiten het gemarkeerde poortvak. Bouw voorlopig binnen het amberkleurige raster.');
    return;
  }
  const ix = snapIndex(groundHit.point.x);
  const iz = snapIndex(groundHit.point.z);
  await placeAt(ix, iz);
}

function updateCamera() {
  const radius = 20;
  const flat = radius * Math.cos(viewElevation);
  camera.position.set(
    Math.sin(viewYaw) * flat,
    Math.sin(viewElevation) * radius,
    Math.cos(viewYaw) * flat
  );
  camera.lookAt(0, 1.4, 0);
}

function resize() {
  const {width: w,height: h} = canvas.getBoundingClientRect();
  camera.aspect = Math.max(1,w) / Math.max(1,h);
  camera.updateProjectionMatrix();
  renderer.setSize(w,h);
  updateCamera();
  dirty = true;
}

function drawLoop() {
  activeClock.setPlaying(true);
  if (dirty) {
    renderer.render(scene, camera);
    dirty = false;
  }
  requestAnimationFrame(drawLoop);
}

for (const answer of document.querySelectorAll('[data-answer]')) {
  answer.addEventListener('click', () => {
    if (awardQuest(state, answer.dataset.answer)) {
      save();
      renderUI();
      setStatus('Opdracht voltooid: +36 testdukaten. Je kunt nu onderdelen kopen.');
    } else if (!state.jobDone) {
      setStatus('Dat antwoord klopt niet. Probeer opnieuw; er gaat niets van je saldo af.');
    }
  });
}

$('#placed-parts').onchange = event => {
  if (busy) return;
  clearPreview();
  moveKey = null;
  selectedKey = event.target.value || null;
  activeId = null;
  activeTurn = 0;
  renderUI();
};
$('#rotate').addEventListener('click', rotateSelection);
$('#move').addEventListener('click', moveSelectionToPreview);
$('#undo').addEventListener('click', () => void undoLastBuild());
$('#remove').addEventListener('click', removeSelection);
$('#cancel').addEventListener('click', () => {
  clearPreview();
  moveKey = null;
  activeId = null;
  activeTurn = 0;
  selectedKey = null;
  renderUI();
});
$('#reset').addEventListener('click', () => {
  if (confirm('Alleen De Steenwerf-proef op dit apparaat opnieuw beginnen?')) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
});

canvas.addEventListener('pointerdown', event => {
  drag = {
    x: event.clientX, y: event.clientY,
    lastX: event.clientX, lastY: event.clientY,
    moved: false
  };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  lastPointer = {clientX: event.clientX, clientY: event.clientY};
  if (!drag) { updatePreviewFromEvent(event); return; }
  if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 5) drag.moved = true;
  if (drag.moved) {
    viewYaw += (event.clientX - drag.lastX) * 0.008;
    viewElevation = Math.max(0.2, Math.min(0.95, viewElevation - (event.clientY - drag.lastY) * 0.006));
    updateCamera();
    dirty = true;
  }
  drag.lastX = event.clientX;
  drag.lastY = event.clientY;
});
canvas.addEventListener('pointerup', event => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  if (!moved) void pickOrPlace(event);
  else updatePreviewFromEvent(event);
});
canvas.addEventListener('pointercancel', () => { drag = null; });

window.addEventListener('keydown', event => {
  activeClock.activity();
  if (busy || event.target?.matches?.('input,textarea,select,[contenteditable="true"]')) return;
  if (event.key.toLowerCase() === 'r') {
    event.preventDefault();
    rotateSelection();
  } else if (event.key === 'Delete') {
    removeSelection();
  } else if (event.key === 'Escape') {
    clearPreview();
    moveKey = null;
    activeId = null;
    activeTurn = 0;
    selectedKey = null;
    renderUI();
  }
});
window.addEventListener('resize', resize);

async function boot() {
  const data = await catalog();
  catalogById = new Map(data.items.map(item => [item.id, item]));
  for (const part of PARTS) {
    if (part.modelPath) {
      if (!KORENBLOEM_ASSETS[part.id]) throw new Error(`Assetpin voor ${part.id} ontbreekt.`);
      catalogById.set(part.id, {
        id: part.id, name: part.label, version: part.version,
        bounds: part.bounds, sockets: part.sockets || {},
        variants: { lite: { path: part.modelPath } }
      });
      continue;
    }
    if (part.builtin) {
      catalogById.set(part.id, {
        id: part.id, name: part.label, version: part.version,
        bounds: part.bounds, sockets: {}
      });
      continue;
    }
    if (catalogById.get(part.id)?.version !== part.version) {
      throw new Error(`Vaste catalogusversie ${part.id}@${part.version} ontbreekt.`);
    }
  }
  await restorePlaced();
  renderUI();
  setStatus(retainedPieces.length ? 'Kavel geladen. Sommige bewaarde delen zijn niet zichtbaar maar blijven bewaard.' : 'Kavel geladen. Je tegoed, voorraad en huis worden alleen lokaal bewaard.');
  resize();
  requestAnimationFrame(drawLoop);
}

boot().catch(error => {
  setStatus(`De Steenwerf kon niet laden: ${error.message}`);
});
