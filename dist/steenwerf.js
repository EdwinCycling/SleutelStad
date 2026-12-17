import {YARD_PORTAL,mountErfpoort,mountPortalTravel,renderErfpoortFrame} from './erfpoort.js';
import {printWorkshopMachine} from './factory-machine-model.js';
import {entryGate,entryGateWalkShapes,mountEntryGatePicker} from './steenwerf-poort.js';
import {yardZones,expandYard,expandLargeYard,zoneAt,zoneSnap,yardContains} from './steenwerf-zones.js';
import {attachYardExtension} from './steenwerf-erfuitbreiding.js';
import {mountFarmLandscape,makeYardFountain,makeFarmFlag} from './steenwerf-erfleven.js';
import {yardDoorInReach,yardMotionAllowed,yardSeatPose} from './steenwerf-interactie.js';
import {plant,animate as animateGarden,prune} from './stadsnatuur.js';
import {isFarmProfile,FARM_START} from './steenwerf-boerderij.js';
import {makeYardAnimal,animateYardAnimal,animateSmallKit,animateYardHorse} from './steenwerf-erfdieren.js';
import {advanceHorseRide,horseRideEligibility,ridingBoundary,RIDE_RULES,safeDismountPoint,horseGearAt} from './steenwerf-rijden.js';
import * as T from './vendor/three.module.min.js';
import { nativePiece } from './props.js';
import {PARKSPOOR_MANIFEST as PARKSPOOR_BASE_MANIFEST,PARKSPOOR_PARTS as PARKSPOOR_BASE_PARTS} from './parkspoor-data.js';
import {SPRINTER_MODELS,SPRINTER_PARTS} from './parkspoor-sprinter-data.js';
import {buildTrackGraph,snapToSocket,validateTrackPlacement,poseOnTrack} from './parkspoor-engine.js';
import {PARK_COACH,canCoupleParkCoach,parkCoachIsRideable,parkTrainStopped,parkConsist,parkRouteAt,parkStepAt,parkCarPoses,parkFootprint,parkFits,parkHasFreeFootprint,parkCanStart,reverseParkConsist,locateParkSpawn,advanceParkConsist} from './parkspoor-train.js';
import { canvasRenderer } from './fallback.js';
import { chooseStreetRenderer, localComparisonEnabled } from './straat-compare.js';
import { summarizeFrameTimes } from './steenwerf-frame-times.js';
import { WALL_FINISHES, canFinishWall, savedWallFinish } from './steenwerf-finish.js';
import { decorateInteriorWall } from './steenwerf-wall-visual.js';
import { canOpenDevPrototypes } from './route-guidance.js';
import {loadBouwstadExample} from './steenwerf-bouwstad.js';
import {bouwstadParkspoor,BOUWSTAD_STATION,BOUWSTAD_STATION_ID} from './steenwerf-bouwstad-parkspoor.js';
import {makeSmallFarmShowcase} from './steenwerf-kleine-proef.js';
import {makeHorseTrial,SPRING_COURSE,SPRING_PROPS} from './steenwerf-paarden-proef.js';
import {planHorseJump,advanceHorseJump,springCourseShapes} from './steenwerf-springen.js';
import {mountSpringCourse,mountSpringRider} from './steenwerf-springbeeld.js';
import { catalog } from './catalogus-data.js';
import {
  PARTS, CELL, GRID_LIMIT, BUILD_ZONE_HALF, placementLimit, schoolPlacementLimit, PARCEL, KORENBLOEM_ASSETS, STORAGE_KEY, STARTER_STOCK, HOME_LAYOUT, ROOM_ROOF, hasRoomRoofSupports,
  initialState, restoreState, restoreParkspoor, normalizePlayName, grantLocalTestDukaten, grantYardStressBudget, grantLargeYardBudget, awardQuest, buyPart, placementIssue, fenceJoints, captureBuildSnapshot, restoreBuildSnapshot, walkCollisionShapes, isWalkBlocked
} from './steenwerf-core.js';
import {createActiveClock,mountMyCity,partCard} from './ui/mijn-stad.js';
import {createLocalTestProfiles,restoreProfileWallet} from './ui/test-profiles.js';
import {updateLocalSave} from './ui/local-save.js';
import {connectGamepad,controllerFocus,driveGamepadMenu,menuControls,menuStep} from './ui/gamepad.js';

const $ = selector => document.querySelector(selector);
const PARKSPOOR_MANIFEST={...PARKSPOOR_BASE_MANIFEST,models:{...PARKSPOOR_BASE_MANIFEST.models,...SPRINTER_MODELS}};
const PARKSPOOR_PARTS=[...PARKSPOOR_BASE_PARTS,...SPRINTER_PARTS];
const query=new URLSearchParams(location.search);
const onlineDemo=query.get('demo')==='1';
const demoStudentId=['noor','sam','yara'].includes(query.get('student'))?query.get('student'):'noor';
const schoolYard=query.get('school')==='1'||onlineDemo;
const visitId=onlineDemo?query.get('visit'):(schoolYard?query.get('bezoek'):null);
const bouwstad=!schoolYard&&query.get('bouwstad')==='1';
const smallShowcase=!schoolYard&&!bouwstad&&query.get('dieren')==='1';
const showcase=smallShowcase||bouwstad;
if(bouwstad)document.body.classList.add('class-yard-visitor','bouwstad-visitor');
const horseTrial=!schoolYard&&!showcase&&query.get('paarden')==='1';
const trialSpringShapes=horseTrial?springCourseShapes(SPRING_COURSE,SPRING_PROPS):[];
let springRider=null;
const fromCity=!showcase&&!horseTrial&&(query.get('from')==='city'||schoolYard);
const firstPlay=!schoolYard&&!showcase&&!horseTrial&&query.get('eerste')==='1';
const hasPortal=fromCity&&!schoolYard;
let arriving=hasPortal&&location.hash==='#erfpoort';
const testBudget=(state,host)=>!firstPlay&&canOpenDevPrototypes(location)&&grantLocalTestDukaten(state,host);
let cloudYard=null,cloudBusy=false,cloudFailed=false;
const memory=new Map();
const volatileStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
async function yardRequest(operation){
 if(onlineDemo){
  const {demoRequest}=await import('./demo/firebase.mjs');
  return demoRequest({student:demoStudentId,visit:visitId,...(operation?{operation,rev:cloudYard?.rev??0,state:stateForCloud()}: {})});
 }
 const r=await fetch(operation?'/school/api/yard-write':visitId?'/school/api/yard-visit?id='+encodeURIComponent(visitId):'/school/api/yard',{
  cache:'no-store',...(operation?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({rev:cloudYard.rev,operation})}:{})
 });
 const result=await r.json();if(!r.ok)throw Error(result.error||'De bouwplaats is niet beschikbaar.');
 return result;
}
function stateForCloud(){
 return {schema:2,parcel:state.parcel,playerName:state.playerName,firstIntroDone:state.firstIntroDone,balance:state.balance,
  jobDone:state.jobDone,cityRewardDone:state.cityRewardDone,...(state.como?{como:state.como}:{}),testDukatenGranted:state.testDukatenGranted,
  ...(state.stressBudgetGranted?{stressBudgetGranted:true}:{}),...(state.largeBudgetGranted?{largeBudgetGranted:true}:{}),starterKitGranted:true,stock:state.stock,pieces:currentPieceRecords()};
}
if(schoolYard){
 try{cloudYard=await yardRequest();}
 catch(e){
  document.querySelector('#status').textContent=e.message;
  location.replace(onlineDemo?'/demo/':'/school/mijn-school.html');
  throw e;
 }
}

const visiting=showcase||cloudYard?.visitor===true,pilot=cloudYard?.pilot===true;
const profiles=bouwstad?createLocalTestProfiles({hostname:'',local:volatileStorage,session:volatileStorage}):createLocalTestProfiles(), storage=schoolYard||showcase||horseTrial?volatileStorage:profiles.storage, tabStorage=schoolYard||showcase||horseTrial?volatileStorage:profiles.sessionStorage;
const farmProfile=!schoolYard&&!horseTrial&&!bouwstad&&isFarmProfile(profiles), localLarge=onlineDemo||(!schoolYard&&canOpenDevPrototypes(location)), largeView=localLarge||pilot||bouwstad, reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const motionKey='sleutelstad:kavel-dierenbeweging:v1',weatherKey='sleutelstad:kavel-wind-water:v1';
let motionSetting=null,weatherSetting=null;
try{motionSetting=farmProfile?storage.getItem(motionKey):null;weatherSetting=farmProfile?storage.getItem(weatherKey):null;}catch{}
const weatherAllowed=()=>yardMotionAllowed(weatherSetting,reducedMotion.matches);
const motionAllowed=()=>yardMotionAllowed(motionSetting,reducedMotion.matches);
if(!schoolYard&&!showcase&&!horseTrial&&profiles.enabled&&!profiles.current)location.replace('./index.html#spelers');
if (fromCity) {
  $('#back-link').href = './index.html?return=werf';
  $('#back-link').textContent = '← Terug naar de stad via de Erfpoort';
  $('#reset').hidden = true;
  if(firstPlay){
   $('#back-link').href='./index.html';
   $('#back-link').textContent='← Terug naar start';
   $('#yard-intro').hidden=true;
  }
  if(schoolYard){
   $('#back-link').href='/school/mijn-school.html';
   $('#back-link').textContent='← Terug naar mijn les';
   if(onlineDemo){$('#back-link').href='/demo/';$('#back-link').textContent='← Terug naar testplein';}
   $('.balance > span').textContent='Dukaten';
   $('.balance > small').textContent='Je saldo en bouwwerk worden bij je schoolprofiel bewaard.';
   $('#builder-panel .job').hidden=true;
  }
}
if (canOpenDevPrototypes(location) && !fromCity) {
  $('#walk-erf').hidden = false;
  $('#yard-role').textContent = 'LOKALE BOUWPROEF';
}
let canvas = $('#yard');
const scene = new T.Scene();
let erfpoort=null,showPortalTravel=false;
if(hasPortal){
 erfpoort=mountErfpoort(T,scene,YARD_PORTAL);
 erfpoort.userData.ready.then(ok=>{$('#yard').dataset.erfpoortReady=String(ok);dirty=true;});
 const travel=mountPortalTravel({heading:'Terug naar de stad',onStart:()=>showPortalTravel=Boolean(erfpoort?.userData.activate())});
 if(!firstPlay)$('#back-link').addEventListener('click',e=>{e.preventDefault();travel(e.currentTarget.href);});
 $('#first-city').addEventListener('click',async e=>{
  e.preventDefault();if(!firstPlay||state.firstIntroDone||!state.playerName||!state.parcel.entryGateId||!currentPieceRecords().some(p=>p.partId==='erf-klinkers'))return;
  const link=e.currentTarget;state.firstIntroDone=true;
  if(!await save()){state.firstIntroDone=false;$('#first-journey-copy').textContent='Opslaan lukt even niet. Probeer het nog een keer.';return;}
  travel(link.href);
 });
 $('#walk-erfpoort').onclick=()=>travel($('#back-link').href);
}
let farmGarden, farmGrid, farmMarker, farmSkies;
let renderer = canvasRenderer(canvas);
let rendererMode = 'canvas';
let trackWalkFrame = null;
const camera = new T.PerspectiveCamera(43, 1, 0.1, 600);
const raycaster = new T.Raycaster();
const pointer = new T.Vector2();
const groundPlane=new T.Plane(new T.Vector3(0,1,0),0),groundPoint=new T.Vector3();
const floorSize = farmProfile?24:PARCEL.width;
const floor = new T.Mesh(
  new T.BoxGeometry(floorSize, 0.08, floorSize),
  farmProfile?new T.MeshStandardMaterial({color:0x688446,roughness:.97}):new T.MeshBasicMaterial({color:0x6f8952})
);
floor.position.y = -0.04;
floor.receiveShadow=farmProfile;
scene.add(floor);

const quad = (x1, z1, x2, z2, y) => [[x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1]];
floor.userData.groundFaces = [quad(-floorSize/2,-floorSize/2,floorSize/2,floorSize/2,0)];
floor.userData.groundOrder = -99;
const gridMaterial = new T.MeshBasicMaterial({ color: 0xb6a98d });
const grid = new T.Mesh(new T.BoxGeometry(),gridMaterial);
grid.layers.set(1); // The Canvas polygon pass reads this marker; WebGL must not draw the dummy box.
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

let exampleState;
if(bouwstad){try{exampleState=await loadBouwstadExample();}catch(e){document.querySelector('#status').textContent=e.message;throw e;}}
let state=bouwstad?exampleState:horseTrial?makeHorseTrial():showcase?makeSmallFarmShowcase():schoolYard?restoreState(cloudYard.state):restoreProfileWallet(profiles,{key:STORAGE_KEY,restore:restoreState,grant:testBudget,hostname:location.hostname});
if(!schoolYard&&!showcase&&!horseTrial&&!profiles.enabled){const before=JSON.stringify(state);if(testBudget(state,location.hostname)){try{storage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{state=restoreState(JSON.parse(before));}}}
let savedRaw = null;
try {
  savedRaw = storage.getItem(STORAGE_KEY);
  if(!schoolYard&&!showcase&&!horseTrial)state = restoreState(JSON.parse(savedRaw || 'null'));
} catch {}
const STALE_KAVEL = 'Deze kavel is gewijzigd in een ander tabblad. Je wijziging is niet bewaard. Vernieuw dit tabblad om verder te gaan.';
function ensureCurrentSave() {
  if(showcase)return false;
  if(schoolYard)return !visiting&&!cloudBusy&&!cloudFailed;
  try {
    if (storage.getItem(STORAGE_KEY) === savedRaw) return true;
    setStatus(STALE_KAVEL);
  } catch {
    setStatus('De browseropslag is niet beschikbaar. Je wijziging is niet bewaard.');
  }
  return false;
}


let catalogById = new Map(), activeZone='poortvak',extraGrids=null;
let placed = [];
let activeId = null;
let activeTurn = 0;
let selectedKey = null, hoverKey = null, hoverPointer = null, lastHoverTime = -Infinity;
let railTool=null, railObjects=new Map(), railVehicles=new Map(), railSelectedTrain=null, railRunning=false, railLastFrame=0;
let railEditBusy=false;
let railControlsSignature='',railStatusUntil=0;
const buildDock=$('#build-dock'), buildFeedback=$('#build-feedback'), outline=$('#build-outline');
const jointGroup=new T.Group();
const jointBox=new T.BoxGeometry(1,1,1), jointWood=new T.MeshStandardMaterial({color:0x9a6b45,roughness:.92});
scene.add(jointGroup);
let jointsSignature='';

function syncFenceJoints() {
  const joints=fenceJoints(placed);
  const signature=JSON.stringify(joints);
  if(signature===jointsSignature)return;
  jointsSignature=signature;
  jointGroup.clear();
  for(const {ix,iz,height} of joints){
    const post=new T.Mesh(jointBox,jointWood);
    post.scale.set(.128,height+.025,.128);
    post.position.set(ix*CELL,post.scale.y/2,iz*CELL);
    post.castShadow=true;post.receiveShadow=true;
    jointGroup.add(post);
  }
}

function showBuildFeedback(text,fit='') {
  if(buildFeedback.textContent!==text)buildFeedback.textContent=text;
  if(buildFeedback.dataset.fit!==fit)buildFeedback.dataset.fit=fit;
}

let busy = false;
let dirty = true;
let viewYaw = farmProfile?-.39:Math.PI;
let viewElevation = 0.48;
let drag = null;
let previewObject = null;
let previewToken = 0;
let previewSpot = null;
let lastPointer = null;
let moveKey = null;
let retainedPieces = [];
const undoStack = [];
let walking = false, sitting=null, ride=null, horseNotice=null, horseCheckCache=null;
let parkRide=null;
const partSpec=new Map(PARTS.map(part=>[part.id,part]));
let walkPlayer = { x: 0, z: 0, yaw: 0, pitch: 0 };
let walkKeys = new Set();
const yardPad=connectGamepad(mode=>{if(mode==='gamepad'){walkKeys.clear();drag=null;hoverPointer=null;}});
const yardKey=(keyboard,pad)=>yardPad.mode==='gamepad'?pad:keyboard;
const openDoorKeys = new Set();
const doorSwings = new Map(), pivotCache=new WeakMap();
let walkRecords=null,walkShapes=[],walkShapeKey=null;
let previousFrameTime = performance.now();
const WALK_RADIUS = 0.24;
const WALK_SPEED = 2.5;
const WALK_TURN_SPEED = 2.0;
const activeClock=createActiveClock({storage});
function routeAssignments(){
  try{
    const saved=JSON.parse(tabStorage.getItem('sleutelstad:werf-return:v1')||'null');
    const questions=saved?.lesson?.questions||[],done=new Set(saved?.completed||[]);
    const next=questions.find(q=>!done.has(q.id));
    return questions.map(q=>({id:q.id,title:q.title,subject:q.subject,level:q.level,station:q.station,done:done.has(q.id),available:q.id===next?.id,next:next?.station,hintEnabled:Boolean(saved?.lesson?.hints&&q.hint),reward:q.level*10}));
  }catch{return [];}
}
const cityPanel=mountMyCity({clock:activeClock,profileEnabled:!schoolYard&&profiles.enabled,profileName:()=>onlineDemo?({noor:'Noor · testleerling',sam:'Sam · testleerling',yara:'Yara · testleerling'}[demoStudentId]):schoolYard?'Schoolprofiel':profiles.current?.name||'',onSwitchProfile:()=>location.href=onlineDemo?'/demo/':'./index.html#spelers',getSnapshot:()=>({wallet:state,placed:currentPieceRecords(),assignments:routeAssignments(),time:activeClock.read()}),onChoosePart:id=>choosePart(id)});
const cityEntry=document.createElement('button');cityEntry.type='button';cityEntry.className='ss-button ss-button-primary ss-city-entry';cityEntry.textContent='Mijn stad';cityEntry.addEventListener('click',()=>cityPanel.open());$('.topbar').append(cityEntry);
window.addEventListener('pointerdown',()=>activeClock.activity(),{passive:true});
for(const control of document.querySelectorAll('.panel button,#back-link'))control.classList.add('ss-button');
const builderPanel = $('#builder-panel');
const buildBar = $('.build-toolbar');
const measureBuildClearance = () => {
  const toolbarHeight = buildBar.getBoundingClientRect().height;
  if (toolbarHeight) builderPanel.style.setProperty('--sticky-build-clearance', `${toolbarHeight + 54}px`);
};
measureBuildClearance();
if (typeof ResizeObserver === 'function') new ResizeObserver(measureBuildClearance).observe(buildBar);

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
const railDialog=$('#parkspoor-panel'),railMap=$('#parkspoor-map'),railCtx=railMap.getContext('2d');
$('#parkspoor-close').onclick=()=>railDialog.close();
$('#parkspoor-open').onclick=()=>openRailPanel();
function railParts(layer){return PARKSPOOR_PARTS.filter(p=>p.layer===layer);}
function openRailPanel(partId=null){if(schoolYard||visiting||showcase||horseTrial)return;railTool=partId&&PARKSPOOR_PARTS.some(p=>p.id===partId&&p.layer==='track')?partId:null;if(!railDialog.open)railDialog.showModal();renderRailwayPanel(partId?'Klik op een rood spooreinde om dit stuk aan te sluiten.':'Kies een railstuk in je voorraad en klik op een open aansluiting.');}
function railGraph(){return buildTrackGraph(state.railway.tracks,PARKSPOOR_MANIFEST);}
function railZone(){return currentZone();}
function renderRailwayPanel(message=''){
 if(!railCtx)return;
 const w=railMap.width,h=railMap.height,z=railZone(),half=12,scale=Math.min(w,h)/(half*2),px=x=>w/2+(x-z.x)*scale,pz=v=>h/2+(v-z.z)*scale;
 railCtx.clearRect(0,0,w,h);railCtx.fillStyle='#f0eadc';railCtx.fillRect(0,0,w,h);railCtx.strokeStyle='#d5ccba';railCtx.lineWidth=1;
 for(let i=-10;i<=10;i+=2){railCtx.beginPath();railCtx.moveTo(px(z.x+i),pz(z.z-12));railCtx.lineTo(px(z.x+i),pz(z.z+12));railCtx.moveTo(px(z.x-12),pz(z.z+i));railCtx.lineTo(px(z.x+12),pz(z.z+i));railCtx.stroke();}
 const graph=railGraph();railCtx.lineCap='round';
 for(const track of state.railway.tracks){const model=PARKSPOOR_MANIFEST.models[track.partId];if(!model)continue;for(const edge of graph.edges.filter(e=>e.pieceId===track.id)){const n=Math.max(2,Math.ceil(edge.length/.08));railCtx.strokeStyle=track.partId.includes('wissel')?'#8a653d':'#473f36';railCtx.lineWidth=track.partId==='spoor-halte'?9:6;railCtx.beginPath();for(let i=0;i<=n;i++){const p=poseOnTrack(track,edge,edge.length*i/n,PARKSPOOR_MANIFEST);if(i===0)railCtx.moveTo(px(p.x),pz(p.z));else railCtx.lineTo(px(p.x),pz(p.z));}railCtx.stroke();}}
 for(const port of graph.openEnds){railCtx.fillStyle='#d84335';railCtx.beginPath();railCtx.arc(px(port.point.x),pz(port.point.z),5,0,Math.PI*2);railCtx.fill();}
 for(const signal of state.railway.tracks.filter(t=>PARKSPOOR_MANIFEST.models[t.partId]?.category==='sein')){railCtx.fillStyle=signal.state?.aspect==='groen'?'#20864c':'#d84335';railCtx.beginPath();railCtx.arc(px(signal.x),pz(signal.z),4,0,Math.PI*2);railCtx.fill();}
 for(const t of railVehicles.values())for(const [pose,color] of [[t.position,'#f5cb31'],[t.tailPosition,'#1989ac']]){
  if(!pose)continue;railCtx.fillStyle=color;railCtx.beginPath();railCtx.arc(px(pose.x),pz(pose.z),6,0,Math.PI*2);railCtx.fill();
 }
 const tools=$('#parkspoor-tools'),trains=$('#parkspoor-trains'),kind=$('#parkspoor-train-kind'),switchSelect=$('#parkspoor-switch-kind'),signalSelect=$('#parkspoor-signal-kind'),switches=state.railway.tracks.filter(t=>t.partId.includes('wissel')),signals=state.railway.tracks.filter(t=>PARKSPOOR_MANIFEST.models[t.partId]?.category==='sein');
 const signature=JSON.stringify([railTool,railSelectedTrain,state.stock,state.railway.tracks.map(t=>[t.id,t.partId,t.state?.branch,t.state?.aspect]),state.railway.trains.map(t=>[t.id,t.partId,t.coachId])]);
 if(signature!==railControlsSignature){railControlsSignature=signature;tools.replaceChildren();for(const part of [...railParts('track'),...railParts('trackProp')]){const b=document.createElement('button'),qty=state.stock[part.id]||0;b.textContent=`${part.label} · ${qty} op voorraad`;b.disabled=!qty;b.className=railTool===part.id?'is-selected':'';b.onclick=()=>{railTool=part.id;renderRailwayPanel(part.layer==='trackProp'?'Klik vlak naast een spoor om een sein te plaatsen.':'Klik op een rood spooreinde om aan te sluiten.');};tools.append(b);}trains.replaceChildren();for(const item of state.railway.trains){const b=document.createElement('button'),v=railVehicles.get(item.id);b.dataset.trainId=item.id;b.textContent=`${item.label}${v?` · ${v.speed.toFixed(1)} m/s`:''}`;b.setAttribute('aria-pressed',String(item.id===railSelectedTrain));b.onclick=()=>{railSelectedTrain=item.id;renderRailwayPanel();};trains.append(b);}const oldKind=kind.value;kind.replaceChildren(...railParts('railVehicle').filter(p=>p.id!==PARK_COACH&&(state.stock[p.id]||0)>0).map(p=>new Option(`${p.label} · ${state.stock[p.id]} op voorraad`,p.id)));if([...kind.options].some(o=>o.value===oldKind))kind.value=oldKind;const oldSwitch=switchSelect.value;switchSelect.replaceChildren(...switches.map(t=>new Option(`${PARKSPOOR_PARTS.find(p=>p.id===t.partId)?.label||'Wissel'} · ${t.state?.branch?'afbuigend':'recht'}`,t.id)));if(switches.some(t=>t.id===oldSwitch))switchSelect.value=oldSwitch;else if(switches[0])switchSelect.value=switches[0].id;const oldSignal=signalSelect.value;signalSelect.replaceChildren(...signals.map(t=>new Option(`${t.state?.aspect==='groen'?'Groen':'Rood'} · ${PARKSPOOR_PARTS.find(p=>p.id===t.partId)?.label||'sein'}`,t.id)));if(signals.some(t=>t.id===oldSignal))signalSelect.value=oldSignal;else if(signals[0])signalSelect.value=signals[0].id;}
 const selected=railVehicles.get(railSelectedTrain),coachReady=selected&&canCoupleParkCoach(selected.partId)&&!selected.coachId;
 const reasons={station:'halte',openEnd:'spoor eindigt',occupied:'wacht op trein',signal:'rood sein',invalidTrack:'past niet op de rails'};
 for(const b of trains.querySelectorAll('[data-train-id]')){
  const v=railVehicles.get(b.dataset.trainId),item=state.railway.trains.find(t=>t.id===b.dataset.trainId);
  if(item)b.textContent=item.label+(item.coachId?' + open wagon':'')+(v?` · ${v.speed.toFixed(1)} m/s`+(reasons[v.stopReason]?' · '+reasons[v.stopReason]:''):'');
 }
 if(message){railStatusUntil=performance.now()+3600;$('#parkspoor-status').textContent=message;}
 else if(performance.now()>railStatusUntil)$('#parkspoor-status').textContent=`${state.railway.tracks.length} railstukken · ${graph.openEnds.length} open aansluitingen${graph.openEnds.length?' (rood)':''}.`;
 $('#parkspoor-place-train').disabled=railEditBusy||!kind.value||railRunning;
 $('#parkspoor-drive').disabled=railEditBusy||!selected||selected.partId===PARK_COACH||!parkTrainStopped(selected)||!selected.route;
 $('#parkspoor-stop').disabled=!railRunning;$('#parkspoor-reverse').disabled=railEditBusy||!selected?.route||!parkTrainStopped(selected)||selected.partId===PARK_COACH;
 const attach=$('#parkspoor-attach-coach'),unplace=$('#parkspoor-return-legacy-coach');
 attach.hidden=!coachReady;attach.disabled=railEditBusy||railRunning||!coachReady||!(state.stock[PARK_COACH]>0);
 attach.title=state.stock[PARK_COACH]>0?'Gebruik een open wagon uit je voorraad.':'Koop eerst een open zitwagen bij De Bouwdoos.';
 unplace.hidden=selected?.partId!==PARK_COACH;unplace.disabled=railEditBusy||railRunning||state.stock[PARK_COACH]>=99;
 const selectedSwitch=switches.find(t=>t.id===switchSelect.value),switchOccupied=selectedSwitch&&turnoutLocked(selectedSwitch.id);
 $('#parkspoor-switch').disabled=railEditBusy||railRunning||!selectedSwitch||switchOccupied;$('#parkspoor-switch').title=switchOccupied?'De trein of zijn wagon staat nog op deze wissel.':'Stop de trein om de wissel te bedienen.';
 $('#parkspoor-signal').disabled=railEditBusy||!signals.length||railRunning;
}
function railCanvasPoint(event){const r=railMap.getBoundingClientRect(),z=railZone(),half=12,scale=Math.min(r.width,r.height)/(half*2);return{x:z.x+(event.clientX-r.left-r.width/2)/scale,z:z.z+(event.clientY-r.top-r.height/2)/scale};}
railMap.addEventListener('click',async event=>{
 if(visiting||railEditBusy||railRunning||!railTool||!ensureCurrentSave())return;const part=PARKSPOOR_PARTS.find(p=>p.id===railTool);if(!part||!(state.stock[part.id]>0))return;
 const p=railCanvasPoint(event),graph=railGraph();let candidate={id:`rail-${Date.now()}`,partId:part.id,x:p.x,z:p.z,y:.0565,yaw:0,state:{branch:0}};
 if(part.layer==='trackProp'){let best=null,bestDist=Infinity;for(const edge of graph.edges){const track=state.railway.tracks.find(t=>t.id===edge.pieceId);for(let d=0;d<=edge.length;d+=.08){const pose=poseOnTrack(track,edge,d,PARKSPOOR_MANIFEST),distance=Math.hypot(pose.x-p.x,pose.z-p.z);if(distance<bestDist){bestDist=distance;best={pose,edge};}}}if(!best||bestDist>.65){renderRailwayPanel('Plaats een sein vlak naast de spoorlijn.');return;}candidate={...candidate,x:best.pose.x,z:best.pose.z,y:.0565,yaw:best.pose.yaw,state:{aspect:part.id==='sein-groen'?'groen':'rood'},edgeId:best.edge.id};state.railway.tracks.push(candidate);state.stock[part.id]--;if(!await save()){state.railway.tracks.pop();state.stock[part.id]++;renderRailwayPanel('Niet opgeslagen; sein en voorraad zijn teruggezet.');return;}railTool=null;await syncRailwayObjects();renderRailwayPanel('Sein geplaatst. Rood houdt de trein vóór dit baanvak tegen.');renderUI();return;}
 if(!state.railway.tracks.length){if(!yardContains(state.parcel,candidate.x,candidate.z,.2)){renderRailwayPanel('Dit spoorstuk valt buiten je bouwvak.');return;}state.railway.tracks.push(candidate);state.stock[part.id]--;if(!await save()){state.railway.tracks.pop();state.stock[part.id]++;renderRailwayPanel('Niet opgeslagen; rail en voorraad zijn teruggezet.');return;}railTool=null;await syncRailwayObjects();renderRailwayPanel('Eerste rail ligt. Klik op een rood spooreinde om verder te bouwen.');renderUI();return;}
 if(state.railway.tracks.length){let nearest=null,dist=Infinity;for(const port of graph.openEnds){const d=Math.hypot(port.point.x-p.x,port.point.z-p.z);if(d<dist){dist=d;nearest=port;}}if(!nearest||dist>1.5){renderRailwayPanel('Klik dichtbij een rood spooreinde om het nieuwe stuk aan te sluiten.');return;}const snap=snapToSocket(candidate,nearest,PARKSPOOR_MANIFEST.models[part.id]);if(!snap){renderRailwayPanel('Deze aansluiting past hier niet. Kies een ander rood spooreinde.');return;}candidate=snap.piece;candidate.id=`rail-${Date.now()}`;}
 const check=validateTrackPlacement(candidate,state.railway.tracks,PARKSPOOR_MANIFEST);if(!check.ok){renderRailwayPanel(check.reason);return;}
 if(!yardContains(state.parcel,candidate.x,candidate.z,.2)){renderRailwayPanel('Dit spoorstuk valt buiten je bouwvak.');return;}
 state.railway.tracks.push(candidate);state.stock[part.id]--;
 if(!await save()){state.railway.tracks.pop();state.stock[part.id]++;renderRailwayPanel('Niet opgeslagen; rail en voorraad zijn teruggezet.');return;}
 railTool=null;await syncRailwayObjects();renderRailwayPanel('Rail aangesloten. Open einden zijn rood; verder bouwen kan gewoon.');renderUI();
});
const allRailVehicles=()=>[...railVehicles.values()];
const turnoutLocked=id=>allRailVehicles().some(v=>parkFootprint(v,PARKSPOOR_MANIFEST).has(id)||(v.reserved||[]).includes(id));
const railCanEdit=()=>!railEditBusy&&!railRunning&&!visiting&&!schoolYard&&ensureCurrentSave();
const railModelId=t=>PARKSPOOR_MANIFEST.models[t.partId]?.category==='sein'?(t.state?.aspect==='groen'?'sein-groen':'sein-rood'):t.partId;
function paintRailVehicle(v){
 const poses=parkCarPoses(v,v.route,v.distance,state.railway.tracks,PARKSPOOR_MANIFEST);
 if(!poses)return false;
 const set=(object,p)=>{object.position.set(p.x,p.y,p.z);object.rotation.y=p.yaw*Math.PI/180;};
 v.position=poses.lead;v.tailPosition=poses.tail;set(v.object,v.position);
 if(v.tailObject&&v.tailPosition)set(v.tailObject,v.tailPosition);
 return true;
}
function railSavedAnchor(v){
 const a=parkStepAt(v.route,v.distance);
 return a?{edgeId:a.edge.id,railDirection:a.railDirection,distance:a.distance,direction:v.direction||1,x:v.position.x,z:v.position.z,yaw:v.position.yaw}:null;
}
function railStationPoints(v){
 const assembly=parkConsist(v,PARKSPOOR_MANIFEST);
 return v.route.steps.flatMap((step,i)=>step.edge.partId==='spoor-halte'?[{
  edgeId:step.edge.id,distance:v.route.offsets[i]+step.edge.length*.50+(parkCoachIsRideable(v)&&v.direction!==-1?assembly.spacing:0),
 }]:[]).filter(s=>v.route.closed||s.distance<v.route.total-assembly.front-.08)
 .map(s=>({...s,distance:v.route.closed?s.distance%v.route.total:s.distance}));
}
function refreshRailRoute(v,graph){
 const current=parkStepAt(v.route,v.distance);
 if(!current)return false;
 const route=parkRouteAt(graph,current.edge.id,current.railDirection,current.distance);
 if(!parkFits(v,route,route?.distance,PARKSPOOR_MANIFEST))return false;
 v.route=route;v.distance=route.distance;v.stations=railStationPoints(v);return true;
}
async function syncRailwayObjects(){
 const keep=new Set(state.railway.tracks.map(t=>t.id)),graph=railGraph();
 for(const [id,obj] of railObjects)if(!keep.has(id)||obj.userData.railModel!==railModelId(state.railway.tracks.find(t=>t.id===id))){scene.remove(obj);railObjects.delete(id);}
 const trains=new Set(state.railway.trains.map(t=>t.id));
 for(const [id,v] of railVehicles)if(!trains.has(id)){scene.remove(v.object);if(v.tailObject)scene.remove(v.tailObject);railVehicles.delete(id);}
 for(const t of state.railway.tracks){
  if(railObjects.has(t.id))continue;
  const displayId=railModelId(t),obj=await modelFor(displayId);
  obj.position.set(t.x,t.y??.0565,t.z);obj.rotation.y=(t.yaw||0)*Math.PI/180;obj.userData.railModel=displayId;scene.add(obj);railObjects.set(t.id,obj);
 }
 for(const rec of state.railway.trains){
  const existing=railVehicles.get(rec.id);
  if(existing){if(parkTrainStopped(existing))refreshRailRoute(existing,graph);continue;}
  const route=parkRouteAt(graph,rec.edgeId,rec.railDirection||rec.direction,rec.distance);
  const draft={...rec,direction:rec.railDirection?rec.direction:1,route,distance:route?.distance??0,speed:0,targetSpeed:0,reserved:[],position:{x:rec.x,y:.0665,z:rec.z,yaw:rec.yaw},_positionSaved:true};
  const v=parkFits(draft,route,draft.distance,PARKSPOOR_MANIFEST)&&parkHasFreeFootprint(draft,allRailVehicles(),PARKSPOOR_MANIFEST)?draft:!rec.railDirection?locateParkSpawn(draft,graph,allRailVehicles(),PARKSPOOR_MANIFEST):null;
  if(!v&&rec.partId!==PARK_COACH)continue;
  const runtime=v??{...draft,route:null};
  runtime.object=await modelFor(rec.partId);
  const c=parkConsist(runtime,PARKSPOOR_MANIFEST);
  if(c?.tail)runtime.tailObject=c.tail.id==='parkspoor-sprinter-staart'?await nativePiece('parkspoor/parkspoor-sprinter-staart.glb'):await modelFor(c.tail.id);
  if(!paintRailVehicle(runtime)){
   runtime.object.position.set(rec.x,.0665,rec.z);runtime.object.rotation.y=rec.yaw*Math.PI/180;
  }
  if(runtime.route)runtime.stations=railStationPoints(runtime);
  scene.add(runtime.object);if(runtime.tailObject)scene.add(runtime.tailObject);railVehicles.set(rec.id,runtime);
 }
 if(!railVehicles.has(railSelectedTrain))railSelectedTrain=railVehicles.keys().next().value||null;
 dirty=true;
}
$('#parkspoor-place-train').onclick=async()=>{
 if(!railCanEdit())return;
 if(state.railway.trains.length>=2){renderRailwayPanel('Er kunnen maximaal twee treinen op je baan.');return;}
 const part=railParts('railVehicle').find(p=>p.id===$('#parkspoor-train-kind').value&&p.id!==PARK_COACH);
 if(!part||!state.stock[part.id])return;
 const draft={id:'trein-'+Date.now(),partId:part.id,label:part.label,direction:1},graph=railGraph(),others=allRailVehicles();
 const readyForCoach=canCoupleParkCoach(part.id)&&state.stock[PARK_COACH]>0?locateParkSpawn({...draft,coachId:PARK_COACH},graph,others,PARKSPOOR_MANIFEST):null;
 const candidate=readyForCoach?{...readyForCoach,coachId:undefined}:locateParkSpawn(draft,graph,others,PARKSPOOR_MANIFEST);
 if(!candidate){renderRailwayPanel('Geen vrij, lang genoeg spoor voor de hele trein. Leg meer rails.');return;}
 railEditBusy=true;
 try{
  const {id,partId,label}=candidate;
  const pos=parkCarPoses(candidate,candidate.route,candidate.distance,state.railway.tracks,PARKSPOOR_MANIFEST).lead;
  const record={id,partId,label,...railSavedAnchor({...candidate,position:pos})};
  state.stock[partId]--;state.railway.trains.push(record);
  if(!await save()){state.railway.trains.pop();state.stock[partId]++;renderRailwayPanel('Niet opgeslagen; trein en voorraad zijn teruggezet.');return;}
  railSelectedTrain=id;await syncRailwayObjects();renderRailwayPanel(label+' staat op vrij spoor.');renderUI();
 }catch{renderRailwayPanel('De trein kon niet worden getoond. Herlaad het erf.');}
 finally{railEditBusy=false;renderRailwayPanel();}
};
$('#parkspoor-attach-coach').onclick=async()=>{
 if(!railCanEdit())return;
 const v=railVehicles.get(railSelectedTrain);
 if(!v?.route||!canCoupleParkCoach(v.partId)||v.coachId||!state.stock[PARK_COACH])return;
 const record=state.railway.trains.find(t=>t.id===v.id);
 const candidate=v.direction===-1?reverseParkConsist(v,railGraph(),PARKSPOOR_MANIFEST):{...v};
 if(!record||!candidate)return;
 candidate.coachId=PARK_COACH;
 if(!parkCanStart(candidate,allRailVehicles(),PARKSPOOR_MANIFEST)){
  renderRailwayPanel('Achter de locomotief is te weinig vrij spoor. Rijd een stukje vooruit en stop.');return;
 }
 railEditBusy=true;
 try{
  const wagon=await modelFor(PARK_COACH),anchor=railSavedAnchor(candidate),before={...record};
  Object.assign(record,anchor,{coachId:PARK_COACH});state.stock[PARK_COACH]--;
  if(!await save()){Object.assign(record,before);delete record.coachId;state.stock[PARK_COACH]++;renderRailwayPanel('Niet opgeslagen; wagon blijft in je voorraad.');return;}
  Object.assign(v,candidate,{tailObject:wagon});v.stations=railStationPoints(v);paintRailVehicle(v);scene.add(wagon);dirty=true;
  renderRailwayPanel('Open wagon aangekoppeld. Loop naar de wagon om op te stappen.');renderUI();
 }catch{renderRailwayPanel('De wagon kon niet worden geladen. Je voorraad is niet aangepast.');}
 finally{railEditBusy=false;renderRailwayPanel();}
};
$('#parkspoor-return-legacy-coach').onclick=async()=>{
 if(!railCanEdit()||state.stock[PARK_COACH]>=99)return;
 const i=state.railway.trains.findIndex(t=>t.id===railSelectedTrain&&t.partId===PARK_COACH);
 if(i<0)return;
 const [coach]=state.railway.trains.splice(i,1);state.stock[PARK_COACH]++;
 if(!await save()){state.railway.trains.splice(i,0,coach);state.stock[PARK_COACH]--;return;}
 await syncRailwayObjects();renderRailwayPanel('De losse wagon ligt weer in je voorraad. Kies een locomotief om hem aan te koppelen.');renderUI();
};
function saveRailVehiclePositions(){
 if(visiting)return;
 const pending=allRailVehicles().filter(v=>!v._positionSaved&&parkTrainStopped(v));
 for(const v of pending){
  const record=state.railway.trains.find(t=>t.id===v.id),anchor=railSavedAnchor(v);
  if(record&&anchor)Object.assign(record,anchor);
  v._positionSaved=true;
 }
 if(pending.length)void save();
}
function startRailVehicle(v){
 if(!v||v.partId===PARK_COACH||railEditBusy||!parkTrainStopped(v))return 'Kies een locomotief of de Sprinter.';
 if(!refreshRailRoute(v,railGraph())||!parkCanStart(v,allRailVehicles(),PARKSPOOR_MANIFEST))return 'Niet genoeg vrij spoor voor de hele trein.';
 const previous=v.stationHold;
 if(previous)v.leaveStation=previous;v.stationHold=null;v.stopReason=null;v.targetSpeed=.65;v._positionSaved=false;railRunning=true;
 return null;
}
$('#parkspoor-drive').onclick=()=>{
 const v=railVehicles.get(railSelectedTrain),error=startRailVehicle(v);
 renderRailwayPanel(error||v.label+' vertrekt. De trein remt voor een open einde, rood sein of bezet spoor.');
};
$('#parkspoor-stop').onclick=()=>{
 for(const v of railVehicles.values())v.targetSpeed=0;
 renderRailwayPanel('Stop: de treinen remmen af.');
};
$('#parkspoor-reverse').onclick=()=>{
 if(railEditBusy||visiting)return;
 const v=railVehicles.get(railSelectedTrain),next=v&&reverseParkConsist(v,railGraph(),PARKSPOOR_MANIFEST);
 if(!next){renderRailwayPanel('Stop eerst. De hele trein moet op aangesloten spoor staan.');return;}
 Object.assign(v,next);v.stations=railStationPoints(v);v._positionSaved=false;paintRailVehicle(v);dirty=true;
 saveRailVehiclePositions();renderRailwayPanel('Rijrichting omgekeerd. Locomotief en wagon blijven op hun plek.');
};
$('#parkspoor-switch').onclick=async()=>{
 if(!railCanEdit())return;
 const sw=state.railway.tracks.find(t=>t.id===$('#parkspoor-switch-kind').value);
 if(!sw||turnoutLocked(sw.id)){renderRailwayPanel('Wacht tot de hele trein voorbij de wissel is.');return;}
 const prior=sw.state?.branch||0;sw.state={...sw.state,branch:prior?0:1};
 if(!await save()){sw.state.branch=prior;renderRailwayPanel('Wissel niet opgeslagen; stand teruggezet.');return;}
 const graph=railGraph();for(const v of railVehicles.values())refreshRailRoute(v,graph);
 renderRailwayPanel(sw.state.branch?'Wissel staat afbuigend.':'Wissel staat recht.');
};
$('#parkspoor-switch-kind').onchange=()=>renderRailwayPanel();
$('#parkspoor-signal').onclick=async()=>{
 if(!railCanEdit())return;
 const signal=state.railway.tracks.find(t=>t.id===$('#parkspoor-signal-kind').value);if(!signal)return;
 const prior=signal.state?.aspect||'rood';signal.state={...signal.state,aspect:prior==='groen'?'rood':'groen'};
 if(!await save()){signal.state.aspect=prior;renderRailwayPanel('Sein niet opgeslagen; stand teruggezet.');return;}
 await syncRailwayObjects();renderRailwayPanel(signal.state.aspect==='groen'?'Sein staat groen.':'Sein staat rood en houdt de trein vóór dit baanvak tegen.');
};
$('#parkspoor-gap').onclick=()=>{
 const ends=railGraph().openEnds;
 renderRailwayPanel(ends.length?`Proefcontrole: ${ends.length} losse spooreinden, rood op de kaart. Een trein stopt er vóór.`:'Alle aansluitingen passen.');
};
function stepRailway(dt){
 if(!railVehicles.size)return;
 if(railRunning){
  const all=allRailVehicles(),redEdges=new Set(state.railway.tracks.filter(t=>t.edgeId&&t.state?.aspect==='rood').map(t=>t.edgeId));
  for(const v of all){
   if(!v.route||parkTrainStopped(v))continue;
   const before=v.distance,next=advanceParkConsist(v,all,PARKSPOOR_MANIFEST,dt,{redEdges,stations:v.stations});
   Object.assign(v,next);
   if(v.leaveStation){
    const platform=v.stations?.find(t=>t.edgeId===v.leaveStation);
    if(!platform||Math.min(Math.abs(v.distance-platform.distance),v.route.closed?v.route.total-Math.abs(v.distance-platform.distance):Infinity)>2.6)v.leaveStation=null;
   }
   if(v.distance!==before){paintRailVehicle(v);dirty=true;}
  }
  railRunning=all.some(v=>!parkTrainStopped(v));
  saveRailVehiclePositions();
 }
 if(railDialog.open&&performance.now()-railLastFrame>125){railLastFrame=performance.now();renderRailwayPanel();}
}
railMap.addEventListener('keydown',e=>{if(e.key==='Escape')railDialog.close();});
$('#parcel-name-input').value = state.parcel?.name || PARCEL.name;
$('#parcel-meta').textContent = `${PARCEL.width} × ${PARCEL.depth} m · raster ${String(CELL).replace('.', ',')} m`;
$('#parcel-save-name').addEventListener('click', async () => {
  if (!ensureCurrentSave()) return;
  const name = $('#parcel-name-input').value.trim().slice(0, 80);
  if (!name) {
    setStatus('Geef de kavel eerst een naam.');
    $('#parcel-name-input').focus();
    return;
  }
  state.parcel = { ...(state.parcel || PARCEL), name };
  if (!await save({type:'rename',name})) return;
  setStatus(`Kavelnaam bewaard: ${name}.`);
});

function setStatus(text) { $('#status').textContent = text; }

const currentZone=()=>yardZones(state.parcel).find(z=>z.id===activeZone)??yardZones(state.parcel)[0];
function updateZoneGrid(){
  const central=activeZone==='poortvak';
  grid.visible=!walking&&central;
  if(farmGrid)farmGrid.visible=rendererMode==='webgl2'&&!walking&&central;
  for(const [id,g] of extraGrids||[])g.visible=!walking&&id===activeZone;
}
function selectZone(z){
 activeZone=z.id;clearPreview();lastPointer=null;selectedKey=null;hoverKey=null;
 updateZoneGrid();updateCamera();renderZoneControls();renderUI();
 if(activeId)void loadPlacementPreview();
 dirty=true;
}
function renderZoneControls(){
 const container=$('#parcel-zones'),zones=yardZones(state.parcel),list=$('#parcel-zone-buttons'),large=zones.length>3;
 container.hidden=!farmProfile&&!largeView;
 if(container.hidden)return;
 $('#parcel-expand').hidden=zones.length>1;
 $('#parcel-expand-large').hidden=!localLarge||large||zones.length===1;
 $('#parcel-select-label').hidden=!large;
 if(zones.length>1){
  canvas.setAttribute('aria-label','3D-bouwkavel met '+zones.length+' open vakken. '+(bouwstad?'Kies een vak en klik op Loop in dit vak.':'Kies een vak en klik op de grond om te bouwen.'));
  $('.hint').textContent='Kies een bouwvak · Klik op een onderdeel om het te kiezen · Sleep om rond te kijken';
 }
 $('#parcel-area').textContent=zones.length>1?zones.length+' bouwvakken van 24 × 24 m · samen '+(zones.length*576).toLocaleString('nl-NL')+' m²':'Eerste bouwvak bij de poort: 24 × 24 m.';
 $('#parcel-zone-summary').textContent=zones.length>1?(bouwstad?'Kies een vak om het te bezoeken.':'Kies een vak om er te bouwen. Te voet volg je het erfpad.'):'Breid uit zonder je gebouwen of voorraad te veranderen.';
 list.replaceChildren();
 if(large){
  const picker=$('#parcel-select');
  picker.replaceChildren(...zones.map(z=>new Option(z.label,z.id)));
  picker.value=activeZone;
  picker.onchange=()=>selectZone(zones.find(z=>z.id===picker.value));
 }else if(zones.length>1)for(const z of zones){
  const btn=button(z.label,()=>{selectZone(z);list.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});});
  btn.classList.add('ss-button');btn.setAttribute('aria-pressed',String(z.id===activeZone));list.append(btn);
 }
 updateZoneGrid();
}
function mountExtension(){
 if(extraGrids&&extraGrids.size!==yardZones(state.parcel).length-1){
  const previous=extraGrids.root;
  previous?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  if(previous)scene.remove(previous);
  extraGrids=null;
 }
 if(!extraGrids)extraGrids=attachYardExtension(T,scene,state.parcel);
 renderZoneControls();
}
async function growYard(large){
 const n=yardZones(state.parcel).length;
 if(visiting||(!farmProfile&&!localLarge)||walking||busy||!ensureCurrentSave()||(large?(!localLarge||n!==3):n!==1))return;
 const original=state.parcel;
 state.parcel=large?expandLargeYard(original):expandYard(original);
 if(!await save({type:large?'extend-large':'extend'})){state.parcel=original;return;}
 mountExtension();dirty=true;
 setStatus(large?'25 bouwvakken zijn open. Je bestaande bouwwerken zijn behouden.':'Oostweide en Noorderhof zijn open en bewaard. Je bestaande erf is ongewijzigd.');
}
$('#parcel-expand').onclick=()=>void growYard(false);
$('#parcel-expand-large').onclick=()=>void growYard(true);

function currentPieceRecords() {
  const visible = placed.map(partRecord);
  const visibleKeys = new Set(visible.map(piece => piece.key));
  return [
    ...visible,
    ...retainedPieces.filter(piece => !visibleKeys.has(piece.key))
  ];
}

async function save(operation) {
  if(bouwstad)return false;
  if(schoolYard){
    if(visiting||(!onlineDemo&&!operation)||cloudBusy||cloudFailed)return false;
    cloudBusy=true;
    try{
      cloudYard=await yardRequest(onlineDemo?(operation||{type:'save'}):operation);
      state=restoreState(cloudYard.state);
      setStatus('Bewaard bij je schoolprofiel.');
      return true;
    }catch(error){
      cloudFailed=true;
      setStatus(error.message+' Vernieuw om je bewaarde kavel te openen.');
      const refresh=document.createElement('button');refresh.textContent='Herlaad bewaarde kavel';
      refresh.onclick=()=>location.reload();$('#status').after(refresh);
      return false;
    }finally{cloudBusy=false;}
  }
  try {
    const pieces = currentPieceRecords();
    const next = JSON.stringify({
      schema: 2,
      parcel: state.parcel || PARCEL,
      playerName: state.playerName,
      firstIntroDone: state.firstIntroDone,
      balance: state.balance,
      jobDone: state.jobDone,
      cityRewardDone: state.cityRewardDone,
      ...(state.como?{como:state.como}:{}),
      testDukatenGranted: state.testDukatenGranted,
      ...(state.stressBudgetGranted?{stressBudgetGranted:true}:{}),
      ...(state.largeBudgetGranted?{largeBudgetGranted:true}:{}),
      starterKitGranted: true,
      stock: state.stock,
      pieces,
      railway:state.railway
    });
    if (!updateLocalSave(storage, STORAGE_KEY, savedRaw, next)) {
      setStatus(STALE_KAVEL);
      return false;
    }
    savedRaw = next;
    state.pieces = pieces;
    setStatus(horseTrial?'Bewaard binnen dit oefenerf.':'Opgeslagen op dit apparaat. De rest van Sleutelstad is niet aangepast.');
    return true;
  } catch {
    setStatus('Opslaan lukte niet; controleer de browseropslag op dit apparaat.');
    return false;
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

const stressBudget=farmProfile&&canOpenDevPrototypes(location)&&query.get('bouwstress')==='1'
 ?button('Voeg 2.000 testdukaten toe',async()=>{
   if(!ensureCurrentSave())return;
   const before=state.balance;
   if(!grantYardStressBudget(state,location.hostname,true))return;
   if(!await save()){state.balance=before;delete state.stressBudgetGranted;return;}
   renderUI();setStatus('Testtegoed toegevoegd. Voorraad en bouwwerk zijn ongewijzigd.');
 }):null;
if(stressBudget){stressBudget.classList.add('ss-button');$('.balance').append(stressBudget);}

const largeBudget=localLarge&&query.get('bouwstress')==='1'
 ?button('Vul testtegoed aan tot 9.999',async()=>{
   if(!ensureCurrentSave())return;
   const before=state.balance;
   if(!grantLargeYardBudget(state,location.hostname,true))return;
   if(!await save()){state.balance=before;delete state.largeBudgetGranted;return;}
   renderUI();setStatus('Alleen testtegoed aangevuld. Voorraad en bouwwerk zijn ongewijzigd.');
 }):null;
if(largeBudget){largeBudget.classList.add('ss-button');$('.balance').append(largeBudget);}
const skuCells=new Map();
let optionsSignature='';
let visiblePieces=[];
const limitNow=()=>schoolYard&&!pilot?schoolPlacementLimit(state.parcel):placementLimit(state.parcel);
function partCategory(part){
 return part.horseGear?'Erf en inrichting':part.category||(part.layer==='animal'?'Dieren':['wall','roof'].includes(part.layer)||part.id==='parket'||part.id.includes('vloer')?'Huizen':'Erf en inrichting');
}
function filterStore(){
 const text=$('#store-search').value.trim().toLowerCase(),category=$('#store-category').value;
 for(const {card,part} of skuCells.values())
   card.hidden=Boolean((category==='starter'?!Object.hasOwn(STARTER_STOCK,part.id):category&&partCategory(part)!==category)||(part.trackOnly&&(category!=='Spoor'||schoolYard||visiting||showcase||horseTrial))||(text&&!part.label.toLowerCase().includes(text)&&!part.id.toLowerCase().includes(text)));
}
$('#store-search').addEventListener('input',filterStore);
$('#store-category').addEventListener('change',filterStore);
if(firstPlay){
 const category=$('#store-category');
 category.add(new Option('Gratis bouwpakket','starter'),1);
 category.value='starter';
}
function cullYard(){
 if(placed.length<220){
  for(const a of placed)a.object.visible=true;
  visiblePieces=placed;return;
 }
 const pivot=walking?walkPlayer:currentZone(),radius=walking?42:26;
 visiblePieces=[];
 for(const a of placed){
  const show=Math.abs(a.object.position.x-pivot.x)<radius&&Math.abs(a.object.position.z-pivot.z)<radius;
  a.object.visible=show;if(show)visiblePieces.push(a);
 }
}
function renderUI() {
  syncHorseGear();
  cityEntry.textContent = `${state.balance} dukaten · Mijn stad`;
  $('#balance').textContent = `${state.balance} dukaten`;
  if(stressBudget)stressBudget.disabled=state.stressBudgetGranted===true;
  if(largeBudget)largeBudget.disabled=state.largeBudgetGranted===true;
  if(fromCity) $('.job').hidden=true;
  $('#job-status').textContent = state.jobDone
    ? 'Opdracht afgerond. De 36 testdukaten zijn al bijgeschreven.'
    : 'De opdracht levert eenmalig 36 testdukaten op.';
  for (const answer of document.querySelectorAll('[data-answer]')) {
    answer.disabled = state.jobDone;
  }

  const store = $('#store');
  const stock = $('#stock');
  const totals=new Map();
  for(const piece of placed)totals.set(piece.partId,(totals.get(piece.partId)??0)+1);
  for(const piece of retainedPieces)totals.set(piece.partId,(totals.get(piece.partId)??0)+1);
  for(const part of PARTS){
   let cell=skuCells.get(part.id);
   if(!cell){
    const meta=catalogById.get(part.id);
    const card=partCard(part,{meta,onBuy:()=>purchase(part.id),onPlace:()=>part.trackOnly?openRailPanel(part.id):choosePart(part.id)});
    card.dataset.yardPart=part.id;store.append(card);
    const stockRow=document.createElement('div');stockRow.className='stock-row';stock.append(stockRow);
    const [buy,place]=card.querySelectorAll('.ss-part-actions button');
    cell={card,stockRow,buy,place,quantity:card.querySelector('.ss-part-count'),part};
    skuCells.set(part.id,cell);
   }
   const amount=state.stock[part.id]??0, used=totals.get(part.id)??0;
   cell.quantity.textContent=amount+' op voorraad · '+used+' geplaatst';
   cell.stockRow.textContent=part.label+': '+amount;
   cell.buy.disabled=amount>=99||state.balance<part.price||busy;
   cell.place.disabled=amount<1||busy;
   cell.place.textContent='Kies om te plaatsen · '+amount;
  }
  filterStore();
  cullYard();

  const selected = placed.find(piece => piece.key === selectedKey);
  if(firstPlay)renderFirstJourney(totals,busy);
  const partName=PARTS.find(p=>p.id===(activeId||selected?.partId))?.label;
  $('#selection').textContent = partName || 'Kies een onderdeel uit je voorraad of klik erop in het speelveld.';
  buildDock.hidden=walking||!partName;
  $('#build-mode').textContent=activeId?(moveKey?'Verplaatsen':'Neerzetten'):'Gekozen';
  $('#build-name').textContent=partName||'';
  $('#cancel').textContent=activeId?'Stop':'Klaar';
  $('#move').hidden=!!activeId;
  if(!activeId)showBuildFeedback('Draai of verplaats dit onderdeel.');
  $('.hint').hidden=walking||!buildDock.hidden;

  const finishVisible = Boolean(selected && !activeId && canFinishWall(selected.partId));
  $('#wall-finish-control').hidden = !finishVisible;
  $('#wall-finish').disabled = busy || !finishVisible;
  $('#wall-finish').value = selected?.finish || 'hout';
  $('#move').disabled = busy || !selected || !!activeId;
  $('#undo').disabled = busy || (schoolYard&&!onlineDemo?!cloudYard.canUndo:undoStack.length===0);
  $('#rotate-left').disabled = $('#rotate').disabled = busy || (!activeId && !selected);
  $('#remove').disabled = busy || !selected || !!activeId;
  const list=$('#placed-parts'),z=currentZone();
  const options=placed.length<220?placed:visiblePieces.filter(p=>Math.abs(p.ix-z.ix)<=9&&Math.abs(p.iz-z.iz)<=9||p.key===selectedKey);
  const signature=options.map(p=>p.key).join('|');
  if(signature!==optionsSignature){
   optionsSignature=signature;
   list.replaceChildren(new Option('Selecteer een bouwdeel',''),...options.map(p=>new Option(PARTS.find(a=>a.id===p.partId).label,p.key)));
  }
  list.value=selectedKey||'';
  $('#part-count').textContent=placed.length+' geplaatst';
  $('#part-count').title='Limiet: '+limitNow().toLocaleString('nl-NL')+' onderdelen';
  $('#cancel').disabled = busy || (!activeId && !selected);
  syncFenceJoints();
  const canWalk = Boolean(gateObject) || walkingDoors().length > 0;
  $('#walk-enter').disabled = busy || !canWalk;
  $('#walk-in-zone').hidden=!(largeView&&yardZones(state.parcel).length>3);
  $('#walk-in-zone').disabled=busy;
  $('#walk-gate-note').textContent = canWalk
    ? 'Loop op ooghoogte over je bouwplaats. Met E bedien je deuren.'
    : 'Plaats eerst een Korenbloemdeur met scharnieren om Rondlopen te starten.';
  dirty = true;
}

async function purchase(id) {
  if (!ensureCurrentSave()) return;
  if (!buyPart(state, id)) {
    setStatus('Te weinig testdukaten voor dit onderdeel.');
    return;
  }
  if (!await save({type:'buy',partId:id})) return;
  renderUI();
  setStatus('Onderdeel gekocht en aan je voorraad toegevoegd.');
  if(yardPad.mode==='gamepad')controllerFocus($('#store [data-yard-part="'+CSS.escape(id)+'"] .ss-button-primary:not(:disabled)'));
}

function renderFirstJourney(totals,busy){
 const show=!state.firstIntroDone&&!walking;
 const step=!state.playerName?0:!state.parcel.entryGateId?1:!totals.has('erf-klinkers')?2:3;
 $('#first-yard').hidden=!show;
 $('#builder-panel').classList.toggle('first-only',show);
 const labels=['Welkom op jouw erf!','Kies een poort','Leg je eerste pad','Op naar de stad!'];
 const copy=[
  'Dit stuk grond is van jou. Kies eerst een speelnaam. Die komt straks in gouden letters op je poort.',
  'Welkom, '+state.playerName+'! Kies de ingang die bij jouw erf past. Je eerste poort is gratis.',
  activeId==='erf-klinkers'?'Beweeg naar de grond en klik waar je het pad wilt neerleggen.':'Er liggen twee stukken klinkerpad in je voorraad. Pak er één om te beginnen.',
  'De Erfpoort staat naast je poort. Stap in en je reist naar de stad. Vanuit De Bouwdoos reis je weer naar Mijn erf.'
 ];
 $('#first-yard-title').textContent=labels[step];$('#first-journey-copy').textContent=copy[step];
 ['name','gate','build','city'].forEach((key,i)=>{
  const el=$('#first-step-'+key);el.classList.toggle('done',i<step);
  if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
 $('#first-name-form').hidden=step!==0;
 $('#first-play-choose-gate').hidden=step!==1;
 $('#first-play-choose-gate').disabled=!gatePicker||busy;
 $('#first-path').hidden=step!==2;
 $('#first-path').disabled=busy||!state.stock['erf-klinkers'];
 $('#first-path').textContent=activeId==='erf-klinkers'?'Pad vast · klik op de grond':'Pak je eerste pad';
 $('#first-city-step').hidden=step!==3;
}
$('#first-name-form').onsubmit=async e=>{
 e.preventDefault();const input=$('#first-play-name'),error=$('#first-play-error');
 const name=normalizePlayName(input.value);
 if(!name){error.textContent='Kies een naam van 1 tot 24 tekens, met letters, cijfers, spaties of een streepje.';input.setAttribute('aria-invalid','true');input.focus();return;}
 input.removeAttribute('aria-invalid');error.textContent='';
 const before=state.playerName;state.playerName=name;$('#first-play-save-name').disabled=true;
 if(!await save()){state.playerName=before;error.textContent='De naam kon niet worden bewaard. Probeer opnieuw.';}
 $('#first-play-save-name').disabled=false;
 renderUI();if(state.playerName)$('#first-play-choose-gate').focus();
};
$('#first-play-choose-gate').onclick=()=>gatePicker?.open(true);
$('#first-path').onclick=()=>{choosePart('erf-klinkers');canvas.focus({preventScroll:true});};

function choosePart(id) {
  if (state.stock[id] < 1) return;
  clearPreview();
  activeId = id;
  moveKey = null;
  activeTurn = 0;
  selectedKey = null;
  renderUI();
  const instructions=yardKey('Draai met de pijlen. Klik op een plek om te bouwen.','Draai met LB/RB. Wijs een plek aan en druk op A.');
  showBuildFeedback(instructions);setStatus(instructions);
  if(yardPad.mode==='gamepad')canvas.focus({preventScroll:true});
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
  const instructions=yardKey('Klik op de nieuwe plek.','Wijs de nieuwe plek aan en druk op A.');
  showBuildFeedback(instructions);setStatus(instructions);
  if(yardPad.mode==='gamepad')canvas.focus({preventScroll:true});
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
    rotationY: piece.turn * Math.PI / 2,
    ...savedWallFinish(piece.partId, piece.finish)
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
  if (canFinishWall(piece.partId)) decorateInteriorWall(object, piece.finish);
}

function doorPivots(object) {
  if (!object) return null;
  if(pivotCache.has(object))return pivotCache.get(object);
  // GLTFLoader sanitizes node.name; the Blender source name stays in userData.
  const find = (root, name) => {
    let match = null;
    root?.traverse(node => { if (!match && node.userData.name === name) match = node; });
    return match || root?.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
  };
  const base = find(object, 'deur.Basis');
  const left = find(object, 'Scharnier.L');
  const right = find(object, 'Scharnier.R');
  const leftLeaf = find(left, 'deur.Scharnier.L');
  const rightLeaf = find(right, 'deur.Scharnier.R');
  const value=base&&left&&right&&leftLeaf&&rightLeaf?{base,left,right}:null;
  pivotCache.set(object,value);
  return value;
}

function yardHorseFit(horse){
  return horseGearAt(horse,placed,partSpec);
}
function gearPose(object,horse){
  const bone=partSpec.get(horse.partId).horseRide;
  const joint=new T.Vector3(...bone.anchor).applyEuler(horse.object.rotation).add(horse.object.position);
  object.position.copy(joint);
  object.rotation.copy(horse.object.rotation);
  object.scale.set(...bone.gearScale);
}
function syncHorseGear(){
  const worn=new Map();
  for(const horse of placed)if(partSpec.get(horse.partId)?.horseRide){
    const gear=yardHorseFit(horse);
    if(gear)worn.set(gear.key,horse);
  }
  for(const gear of placed)if(partSpec.get(gear.partId)?.horseGear){
    const horse=worn.get(gear.key);
    if(horse)gearPose(gear.object,horse);
    else {gear.object.scale.setScalar(1);setPieceTransform(gear.object,gear);}
  }
}
function nearbyHorse(){
  if(!walkPlayer||visiting||sitting)return null;
  let match=null,best=2.15;
  for(const piece of visiblePieces){
    if(!partSpec.get(piece.partId)?.horseRide)continue;
    const d=Math.hypot(walkPlayer.x-piece.object.position.x,walkPlayer.z-piece.object.position.z);
    if(d<best){match=piece;best=d;}
  }
  return match;
}
const HORSE_HINT={
  'saddle-required':'Plaats in Bouwen een passend zadel precies op het vak van het dier.',
  'too-small':'Maak de gesloten rijweide minstens 100 m² groot.',
  'too-close-to-fence':'Zet het dier iets verder van de omheining.',
  'obstructed':'Er staat iets in de weg. Maak ruimte rond het dier.',
  'not-enclosed':'Sluit de weidepoort en maak de omheining helemaal dicht.'
};
function checkHorse(horse){
  const gear=yardHorseFit(horse),position=horse.object.position;
  const unlatched=new Set(openDoorKeys);
  for(const [key,swing] of doorSwings)if(swing.target||swing.angle>.001)unlatched.add(key);
  const stamp=JSON.stringify([horse.key,gear?.key,position.x,position.z,[...unlatched]]);
  if(horseCheckCache?.stamp===stamp&&horseCheckCache.records===walkRecords)return horseCheckCache.result;
  const result=horseRideEligibility({
    horse,horsePart:partSpec.get(horse.partId),gear:gear?{...gear,horseKey:horse.key}:null,
    gearPart:partSpec.get(gear?.partId),pieces:walkRecords||currentPieceRecords(),
    openGateKeys:unlatched,visitor:visiting
  });
  const radius=partSpec.get(horse.partId).bounds.size[2]/2+.06,shapes=walkingCollision();
  const outcome=result.allowed&&isWalkBlocked(position.x,position.z,radius,shapes)?{allowed:false,reason:'obstructed'}:result;
  horseCheckCache={stamp,records:walkRecords,result:outcome};
  return outcome;
}
function switchHorse(horse=nearbyHorse()){
  if(ride){
    if(ride.jump)return;
    const shapes=walkingCollision();
    const spot=safeDismountPoint(ride,(x,z)=>canWalkTo(x,z,shapes)&&ridingBoundary({x,z},ride.polygon).inside);
    if(!spot){horseNotice='Hier kun je niet afstappen. Rijd een stukje naar een open plek.';updateWalkPrompt();return;}
    Object.assign(walkPlayer,spot,{yaw:ride.yaw+Math.PI,pitch:0});
    ride=null;springRider?.hide();horseNotice=null;
  }else if(horse&&!busy&&!visiting){
    const result=checkHorse(horse);
    if(!result.allowed){updateWalkPrompt();return;}
    const {x,z}=horse.object.position,yaw=horse.object.rotation.y,gear=yardHorseFit(horse);
    const radius=partSpec.get(horse.partId).bounds.size[2]/2+.06;
    ride={horse,gear,x,z,yaw,polygon:result.polygon,radius,distance:0,jump:null,y:0,forward:0};
    syncSpringRider(0);
    Object.assign(walkPlayer,{x,z,yaw:yaw+Math.PI,pitch:0});horseNotice=null;
  }else return;
  walkKeys.clear();updateCamera();updateWalkPrompt();dirty=true;
}
function syncSpringRider(progress){
  if(springRider&&ride){
    const horse=ride.horse;
    springRider.place(horse,progress,partSpec.get(horse.partId).horseRide);
  }
}
function forwardRideInput(pad){
  return pad?-pad.moveY:Number(walkKeys.has('w')||walkKeys.has('arrowup'))-Number(walkKeys.has('s')||walkKeys.has('arrowdown'));
}
function ridePathClear(x,z,shapes,ignoreRail=null){
  const pos=ridingBoundary({x,z},ride.polygon),r=ride.radius;
  if(!pos.inside||pos.clearanceM<Math.max(r,RIDE_RULES.minEdgeClearanceM)||!yardContains(state.parcel,x,z,r))return false;
  for(const collider of shapes){
    if(ignoreRail&&collider.key===ignoreRail&&collider.kind==='spring-rail')continue;
    // In a centered jump the horse's width, not its length, has to fit between the two posts.
    const width=ignoreRail&&collider.key===ignoreRail&&collider.kind==='spring-post'?.46:r;
    const dx=Math.max(collider.minX-x,0,x-collider.maxX),dz=Math.max(collider.minZ-z,0,z-collider.maxZ);
    if(dx*dx+dz*dz<=width*width)return false;
  }
  return !visiblePieces.some(p=>p!==ride.horse&&partSpec.get(p.partId)?.horseRide&&Math.hypot(x-p.object.position.x,z-p.object.position.z)<r+.65);
}
function availableJump(forward,shapes=walkingCollision()){
  if(!ride||ride.jump||!horseTrial||visiting)return null;
  const closed=!openDoorKeys.size&&![...doorSwings.values()].some(swing=>swing.target||swing.angle>.001);
  return planHorseJump(ride,SPRING_COURSE,{forward,trial:horseTrial,visitor:visiting,closed,
    canTraverse:(x,z,ignoredRail)=>ridePathClear(x,z,shapes,ignoredRail)});
}
function requestRideJump(){
  if(!ride||ride.jump||!horseTrial)return;
  const forward=yardPad.mode==='gamepad'?ride.forward:forwardRideInput(null);
  const plan=availableJump(forward);
  if(!plan){
    ride.springMessageUntil=performance.now()+1700;
    updateWalkPrompt();return;
  }
  ride.jump={plan,elapsed:0};
  ride.springReady=null;ride.springMessageUntil=0;
  updateWalkPrompt();dirty=true;
}
function updateRide(dt,pad){
  const down=(...keys)=>keys.some(key=>walkKeys.has(key));
  const forward=forwardRideInput(pad);
  const turn=pad?-pad.moveX:Number(down('a','arrowleft'))-Number(down('d','arrowright'));
  const shapes=walkingCollision(),oldX=ride.x,oldZ=ride.z,oldYaw=ride.yaw,wasMoving=ride.moving;
  const oldY=ride.y;
  ride.forward=forward;
  let progress=0,pitch=0;
  if(ride.jump){
    const jump=ride.jump;jump.elapsed+=dt;
    const pose=advanceHorseJump(jump.plan,jump.elapsed);
    Object.assign(ride,{x:pose.x,y:pose.y,z:pose.z,yaw:pose.yaw,moving:true});
    progress=pose.progress;pitch=pose.pitch;
    if(pose.done){ride.jump=null;ride.springLast=jump.plan.number;}
  }else{
    const move=advanceHorseRide(ride,{forward,turn},dt,{canMove:(x,z)=>ridePathClear(x,z,shapes)});
    Object.assign(ride,move,{y:0});
    ride.springReady=availableJump(forward,shapes);
  }
  ride.distance+=Math.hypot(ride.x-oldX,ride.z-oldZ);
  const animal=ride.horse.object;
  animal.position.set(ride.x,ride.y,ride.z);
  animal.rotation.order='YXZ';
  animal.rotation.set(pitch,ride.yaw,0);
  Object.assign(walkPlayer,{x:ride.x,z:ride.z,yaw:ride.yaw+Math.PI});
  animateYardHorse(ride.horse,ride.moving,ride.distance,partSpec.get(ride.horse.partId).horseRide.stride,null,progress);
  gearPose(ride.gear.object,ride.horse);syncSpringRider(progress);
  if(forward||turn)horseNotice=null;
  updateCamera();updateWalkPrompt();
  if(ride.x!==oldX||ride.z!==oldZ||ride.yaw!==oldYaw||ride.y!==oldY||ride.moving!==wasMoving)dirty=true;
}

function walkingDoors() {
  return placed.filter(piece => piece.partId === 'kb-deur' && doorPivots(piece.object) || piece.object.userData.smallGate);
}

function resetDoorSwings() {
  for (const piece of walkingDoors()) {
    if(piece.object.userData.smallGate){piece.object.userData.smallGate(0);continue;}
    const pivots = doorPivots(piece.object);
    pivots.left.rotation.y = 0;
    pivots.right.rotation.y = 0;
  }
  openDoorKeys.clear();
  doorSwings.clear();
  dirty = true;
}

function enterWalkMode(inZone=false,fromPortal=false,station=false) {
  inZone=inZone===true&&largeView&&yardZones(state.parcel).length>3;
  const doors = walkingDoors();
  if (!doors.length && !gateObject&&!inZone) {
    setStatus('Plaats eerst een Korenbloemdeur met scharnieren om Rondlopen te starten.');
    return;
  }
  resetDoorSwings();
  scene.updateMatrixWorld(true);
  const shapes = walkCollisionShapes(currentPieceRecords(), catalogById).concat(activeGateShapes(),trialSpringShapes);
  let spawn = horseTrial?{x:.60,z:6.25,yaw:0}:fromPortal&&gateObject&&!isWalkBlocked(YARD_PORTAL.x,YARD_PORTAL.z+1.6,WALK_RADIUS,shapes)?{x:YARD_PORTAL.x,z:YARD_PORTAL.z+1.6,yaw:0}:!inZone&&farmProfile&&!isWalkBlocked(FARM_START.x,FARM_START.z,WALK_RADIUS,shapes)?FARM_START:null;
  if(station&&bouwstad&&!isWalkBlocked(BOUWSTAD_STATION.x,BOUWSTAD_STATION.z,WALK_RADIUS,shapes))spawn=BOUWSTAD_STATION;
  if(inZone&&!spawn){
   const z=currentZone();
   for(const [dx,dz] of [[0,9.20],[0,-9.20],[9.2,0],[-9.2,0],[0,0],[3.6,3.6],[-3.6,3.6],[-6,6],[6,6]]){
    const x=z.x+dx,v=z.z+dz;
    if(yardContains(state.parcel,x,v,WALK_RADIUS)&&!isWalkBlocked(x,v,WALK_RADIUS,shapes)){
     spawn={x,z:v,yaw:Math.atan2(dx,dz)};break;
    }
   }
   if(!spawn){setStatus('Er is geen vrije wandelplek in dit vak. Maak een stukje pad vrij.');return;}
  }
  for (const piece of doors) {
    if(spawn)break;
    const center = piece.object.localToWorld(new T.Vector3(0, 0, 0.144));
    const normal = new T.Vector3(0, 0, 1).applyQuaternion(piece.object.getWorldQuaternion(new T.Quaternion())).normalize();
    for (const side of [1, -1]) {
      const x = center.x + normal.x * side * 2.0;
      const z = center.z + normal.z * side * 2.0;
      if(!yardContains(state.parcel,x,z,WALK_RADIUS))continue;
      if (isWalkBlocked(x, z, WALK_RADIUS, shapes)) continue;
      spawn = { x, z, yaw: Math.atan2(normal.x * side, normal.z * side) };
      break;
    }
    if (spawn) break;
  }
  if(!spawn&&gateObject){
    const {x,z}=PARCEL.gate;
    if(!isWalkBlocked(x,z-2,WALK_RADIUS,shapes))spawn={x,z:z-2,yaw:Math.PI};
  }
  if (!spawn) {
    setStatus('Er is geen vrije startplek bij de deur. Verplaats de Korenbloemdeur naar een vrije rand.');
    return;
  }

  walkPlayer = { ...spawn, pitch: 0 };
  drag = null;
  walking = true;sitting=null;ride=null;horseNotice=null;walkRecords=currentPieceRecords();walkShapeKey=null;
  updateZoneGrid();if(farmMarker)farmMarker.visible=false;
  walkKeys.clear();
  builderPanel.hidden = true;
  $('.topbar').hidden = true;
  $('.hint').hidden = true;
  $('#walk-hud').hidden = false;
  buildDock.hidden=true; outline.hidden=true; hoverKey=null;
  canvas.style.cursor = 'default';
  updateCamera();
  updateWalkPrompt();
  dirty = true;
  canvas.focus({ preventScroll: true });
}

function exitWalkMode() {
  if (!walking) return;
  if(ride){switchHorse();return;}
  if(parkRide){dismountParkWagon();return;}
  walking = false;sitting=null;walkRecords=null;walkShapeKey=null;walkShapes=[];
  for(const piece of placed)if(piece.object.userData.erfdier)setPieceTransform(piece.object,piece);
  syncHorseGear();
  updateZoneGrid();if(farmMarker)farmMarker.visible=true;
  drag = null;
  walkKeys.clear();
  resetDoorSwings();
  $('#walk-hud').hidden = true;
  $('.topbar').hidden = false;
  $('.hint').hidden = false;
  builderPanel.hidden = false;
  canvas.style.cursor = 'crosshair';
  updateCamera();
  renderUI();
  $('#walk-enter').focus({ preventScroll: true });
}

function closestWalkDoor() {
  let closest = null, best = Infinity;
  for (const piece of walkingDoors()) {
    const dx = walkPlayer.x - piece.object.position.x;
    const dz = walkPlayer.z - piece.object.position.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= best && (farmProfile?yardDoorInReach(walkPlayer.x,walkPlayer.z,piece):distance<=1.8)) { closest = piece; best = distance; }
  }
  return closest;
}

function nearbySeat(){
  if(sitting)return sitting.target;
  let found=null,best=1.69;
  for(const piece of placed){
    const pose=yardSeatPose(piece);
    if(!pose)continue;
    const d=Math.hypot(walkPlayer.x-pose.x,walkPlayer.z-pose.z);
    if(d>=.28&&d<best){best=d;found={piece,pose};}
  }
  return found;
}
function toggleSeat(target=nearbySeat()){
  if(sitting){
    const safe=canWalkTo(sitting.back.x,sitting.back.z,walkingCollision());
    if(!safe)return;
    const yaw=walkPlayer.yaw,pitch=walkPlayer.pitch;
    Object.assign(walkPlayer,sitting.back,{yaw,pitch});sitting=null;
  }else if(target){
    sitting={back:{...walkPlayer},target};
    Object.assign(walkPlayer,target.pose,{pitch:0});
  }else return;
  walkKeys.clear();updateCamera();updateWalkPrompt();dirty=true;
}
function useWalkTarget(){
  if(parkRide){dismountParkWagon();return;}
  if(ride){switchHorse();return;}
  if(nearYardPortal()){$('#walk-erfpoort').click();return;}
  if(sitting)toggleSeat();
  else if(nearbyParkWagon()){
    const vehicle=nearbyParkWagon();
    if(!parkTrainStopped(vehicle)){$('#walk-status').textContent='Wacht tot de wagon stilstaat om op te stappen.';return;}
    parkRide={vehicle};walkKeys.clear();updateWalkMode(0);updateWalkPrompt();dirty=true;
  }
  else if(closestWalkDoor())toggleWalkDoor();
  else if(nearbyHorse())switchHorse();
  else if(nearbySeat())toggleSeat();
  else toggleWalkDoor();
}
function nearbyParkWagon(){
 if(!walkPlayer||!walking||parkRide||visiting&&!bouwstad)return null;
 let found=null,best=1.20;
 for(const v of railVehicles.values()){
  if(!parkCoachIsRideable(v)||!v.tailPosition)continue;
  const d=Math.hypot(walkPlayer.x-v.tailPosition.x,walkPlayer.z-v.tailPosition.z);
  if(d<best){best=d;found=v;}
 }
 return found;
}
function dismountParkWagon(){
 if(!parkRide)return;
 const v=parkRide.vehicle,p=v.tailPosition;
 if(!parkTrainStopped(v)){
  $('#walk-status').textContent='Rem eerst en wacht tot de wagon stilstaat.';return;
 }
 const yaw=p.yaw*Math.PI/180,shape=walkingCollision();
 for(const lateral of [.72,-.72,.94,-.94])for(const forward of [0,.28,-.28]){
  const x=p.x+Math.cos(yaw)*lateral+Math.sin(yaw)*forward,z=p.z-Math.sin(yaw)*lateral+Math.cos(yaw)*forward;
  if(!canWalkTo(x,z,shape))continue;
  Object.assign(walkPlayer,{x,z,yaw:yaw+Math.PI,pitch:0});parkRide=null;walkKeys.clear();
  updateWalkPrompt();updateCamera();dirty=true;return;
 }
 $('#walk-status').textContent='Geen vrij pad naast de wagon. Rijd naar een open plek om af te stappen.';
}
function nearYardPortal(){return hasPortal&&!sitting&&!ride&&Math.hypot(walkPlayer.x-YARD_PORTAL.x,walkPlayer.z-YARD_PORTAL.z)<1.02;}
function updateWalkPrompt() {
  const portal=nearYardPortal();
  $('#walk-erfpoort').hidden=!portal;
  const wagon=sitting||portal||ride||parkRide?null:nearbyParkWagon();
  const nearby = sitting||portal||ride||parkRide||wagon?null:closestWalkDoor();
  const horse=nearby||portal||ride||parkRide||wagon?null:nearbyHorse();
  const horseCheck=horse&&checkHorse(horse);
  const swing = nearby && doorSwings.get(nearby.key);
  const useKey=yardKey('E','A'),look=yardKey('links slepen of ←/→ kijken','rechter stick: kijken');
  const gateWord=nearby?.partId==='erf-draaipoort'?'Weidepoort':'Deur';
  const hint = parkRide?'Meerijwagon · '+useKey+' om af te stappen':wagon?'Open meerijwagon · '+useKey+' om op te stappen':portal?'Erfpoort · '+useKey+' om terug te reizen':!nearby ? yardKey('WASD lopen','linker stick: lopen')+' · '+look+' · '+useKey+' bij de deur'
    : swing?.target
      ? (openDoorKeys.has(nearby.key) ? gateWord+' open · '+useKey+' om te sluiten' : gateWord+' opent…')
      : gateWord+' dicht · '+useKey+' om te openen';
  const doorButton=$('#walk-door');
  doorButton.hidden=!nearby;
  if(nearby){
    const what=nearby.partId==='erf-draaipoort'?'weidepoort':farmProfile?(nearby.x>0?'schuurdeur':'voordeur'):'deur';
    const label=(swing?.target?'Sluit ':'Open ')+what+' · '+useKey;
    if(doorButton.textContent!==label)doorButton.textContent=label;
  }
  const horseButton=$('#walk-horse'),springButton=$('#walk-spring'),trainButton=$('#walk-park-drive'),reverseButton=$('#walk-park-reverse');
  reverseButton.hidden=!parkRide;
  reverseButton.disabled=!!parkRide&&!parkTrainStopped(parkRide.vehicle);
  trainButton.hidden=!parkRide;
  if(parkRide)trainButton.textContent=parkTrainStopped(parkRide.vehicle)?'Laat de trein rijden':'Rem de trein';
  horseButton.hidden=!parkRide&&!wagon&&!ride&&!horseCheck?.allowed;
  horseButton.disabled=Boolean(ride?.jump);
  if(parkRide)horseButton.textContent='Stap af wagon · '+useKey;else if(wagon)horseButton.textContent='Stap op wagon · '+useKey;
  springButton.hidden=!ride?.springReady||!!ride?.jump;
  if(ride?.springReady){
    const label='Spring over '+ride.springReady.number+' · '+yardKey('Spatie','X');
    if(springButton.textContent!==label)springButton.textContent=label;
  }
  if(ride||horseCheck?.allowed){
    const label=(ride?'Stap af':'Stap op')+' · '+useKey;
    if(horseButton.textContent!==label)horseButton.textContent=label;
  }
  const seatButton=$('#walk-seat'),seat=ride||horse?null:nearbySeat();
  seatButton.hidden=!seat||!!nearby;
  const seatLabel=(sitting?'Sta op · ':'Ga zitten · ')+useKey;
  if(seatButton.textContent!==seatLabel)seatButton.textContent=seatLabel;
  const weatherButton=$('#walk-weather');
  weatherButton.hidden=!farmProfile;
  if(farmProfile){
    const enabled=weatherAllowed(),label=enabled?'Wind en water uitzetten':'Wind en water aanzetten';
    if(weatherButton.textContent!==label)weatherButton.textContent=label;
    if(weatherButton.getAttribute('aria-pressed')!==String(enabled))weatherButton.setAttribute('aria-pressed',String(enabled));
  }
  const motionButton=$('#yard-animal-motion');
  motionButton.hidden=!farmProfile;
  if(farmProfile){
    const enabled=motionAllowed(),label=enabled?'Dierenbeweging uitzetten':'Dierenbeweging aanzetten';
    if(motionButton.textContent!==label)motionButton.textContent=label;
    if(motionButton.getAttribute('aria-pressed')!==String(enabled))motionButton.setAttribute('aria-pressed',String(enabled));
  }
  const {x,z}=walkPlayer;
  if(farmProfile||gateObject||horseTrial){canvas.dataset.walkX=x.toFixed(3);canvas.dataset.walkZ=z.toFixed(3);}
  const sector=zoneAt(state.parcel,x,z);
  if(farmProfile||largeView)canvas.dataset.walkZone=sector?.id??'';
  const place=farmProfile?(sector&&sector.id!=='poortvak'?sector.label:z>3.1?'Weides':z<-3.94&&x<-3.65?'Woonhuis':z<-3.94&&x>3.65?'Schuur':'Binnenplaats'):'';
  if(horseNotice&&!horse&&!ride)horseNotice=null;
  const walkTitle=$('#walk-hud strong .ss-icon-label'),title=ride?'Paardrijden':'Rondlopen';
  if(walkTitle.textContent!==title){walkTitle.textContent=title;$('#walk-hud').setAttribute('aria-label',title);}
  if(canvas.dataset.riding!==(ride?.horse.partId??''))canvas.dataset.riding=ride?.horse.partId??'';
  if(horseTrial){
    canvas.dataset.ridingYaw=ride?ride.yaw.toFixed(3):'';
    canvas.dataset.jumping=ride?.jump?.plan?.id??'';
    canvas.dataset.jumpHeight=(ride?.y??0).toFixed(3);
    canvas.dataset.lastJump=ride?.springLast??'';
  }
  const walkingHint=(place?place+' · ':'')+hint+(nearby?' · '+look:'');
  let display=walkingHint;
  if(sitting)display='Je zit · '+look+' · '+useKey+' om op te staan';
  if(horse)display=partSpec.get(horse.partId).label+' · '+(horseCheck.allowed
    ?useKey+' om op te stappen':HORSE_HINT[horseCheck.reason]??'Hier kun je nog niet opstappen.');
  if(ride)display=yardKey('WASD of pijltjes: stapvoets rijden','Linker stick: stapvoets rijden')
    +' · Laat los om stil te staan · '+useKey+': afstappen';
  if(ride?.jump)display='Sprong '+ride.jump.plan.number+' · Je landt vanzelf';
  else if(ride?.springReady)display='Hindernis '+ride.springReady.number+' · '+yardKey('Spatie: spring','X: spring');
  else if(ride?.springMessageUntil>performance.now())display='Rijd rustig en recht naar het midden van een balk. Spring pas bij het seintje.';
  if(horseNotice)display=horseNotice;
  const status = $('#walk-status');
  if (status.textContent !== display) status.textContent = display;
  const exit=$('#walk-exit'),exitText=(ride||parkRide?'Afstappen · ':bouwstad?'Terug naar overzicht · ':'Terug naar bouwen · ')+yardKey('Esc','B');
  if(exit.textContent!==exitText)exit.textContent=exitText;
  exit.disabled=Boolean(ride?.jump);
}

function toggleWalkDoor(piece = closestWalkDoor()) {
  if (!piece) {
    $('#walk-status').textContent = 'Loop dichter naar de Korenbloemdeur en druk E.';
    return;
  }
  let swing = doorSwings.get(piece.key);
  if (!swing) {
    const pivots = doorPivots(piece.object);
    const sample=piece.object.userData.smallGate;
    if (!pivots&&!sample) return;
    swing = { pivots, sample, angle: 0, target: 0 };
    doorSwings.set(piece.key, swing);
  }
  const opening = swing.target < 0.5;
  if (!opening) {
    const closedShapes = walkCollisionShapes(currentPieceRecords(), catalogById);
    if (isWalkBlocked(walkPlayer.x, walkPlayer.z, WALK_RADIUS, closedShapes)) {
      $('#walk-status').textContent = 'Stap eerst helemaal door de deuropening voordat je sluit.';
      return;
    }
    openDoorKeys.delete(piece.key);
  }
  swing.target = opening ? 1 : 0;
  updateWalkPrompt();
}

function walkingCollision() {
  const key=JSON.stringify([...openDoorKeys].sort());
  if(walkShapeKey!==key){walkShapeKey=key;walkShapes=walkCollisionShapes(walkRecords||currentPieceRecords(),catalogById,openDoorKeys).concat(activeGateShapes(),trialSpringShapes);}
  return walkShapes;
}
function canWalkTo(x, z, shapes) {
  const gate=PARCEL.gate;
  const approach=gateObject&&Math.abs(x-gate.x)+WALK_RADIUS<=1.30&&z-WALK_RADIUS>=gate.z-2.7&&z+WALK_RADIUS<=gate.z+1;
  return (approach||yardContains(state.parcel,x,z,WALK_RADIUS)) &&
    !isWalkBlocked(x, z, WALK_RADIUS, shapes);
}

function updateWalkMode(dt,pad=null) {
  if(ride){updateRide(dt,pad);return;}
  if(parkRide){
   const v=parkRide.vehicle,p=v.tailPosition,moved=walkPlayer.x!==p.x||walkPlayer.z!==p.z;
   walkPlayer.x=p.x;walkPlayer.z=p.z;walkPlayer.yaw=p.yaw*Math.PI/180;
   const b=$('#walk-park-drive'),label=parkTrainStopped(v)?'Laat de trein rijden':'Rem de trein';
   if(b.textContent!==label)b.textContent=label;
   $('#walk-park-reverse').disabled=!parkTrainStopped(v);
   if(moved){updateCamera();dirty=true;}return;
  }
  const left = walkKeys.has('arrowleft'), right = walkKeys.has('arrowright');
  walkPlayer.yaw += ((left ? 1 : 0) - (right ? 1 : 0) - (pad?.lookX??0)) * WALK_TURN_SPEED * dt;
  walkPlayer.pitch=Math.max(-.65,Math.min(.65,walkPlayer.pitch-(pad?.lookY??0)*1.58*dt));
  const forward = sitting?0:pad?-pad.moveY:(walkKeys.has('w') || walkKeys.has('arrowup') ? 1 : 0) -
    (walkKeys.has('s') || walkKeys.has('arrowdown') ? 1 : 0);
  const strafe = sitting?0:pad?pad.moveX:(walkKeys.has('d') ? 1 : 0) - (walkKeys.has('a') ? 1 : 0);
  const length = Math.max(1,Math.hypot(forward, strafe));
  const speed = WALK_SPEED * dt / length;
  const dx = -Math.sin(walkPlayer.yaw) * forward + Math.cos(walkPlayer.yaw) * strafe;
  const dz = -Math.cos(walkPlayer.yaw) * forward - Math.sin(walkPlayer.yaw) * strafe;
  const shapes = walkingCollision();
  const nextX = walkPlayer.x + dx * speed;
  if (!sitting&&canWalkTo(nextX, walkPlayer.z, shapes)) walkPlayer.x = nextX;
  const nextZ = walkPlayer.z + dz * speed;
  if (!sitting&&canWalkTo(walkPlayer.x, nextZ, shapes)) walkPlayer.z = nextZ;

  let swingChanged = false;
  for (const piece of walkingDoors()) {
    const swing = doorSwings.get(piece.key);
    if (!swing) continue;
    const step = (swing.sample?1:Math.PI*2.4) * dt;
    const previousAngle = swing.angle;
    if (swing.angle < swing.target) swing.angle = Math.min(swing.target, swing.angle + step);
    else if (swing.angle > swing.target) swing.angle = Math.max(swing.target, swing.angle - step);
    if(swing.sample)swing.sample(swing.angle);else{
     swing.pivots.left.rotation.y=swing.angle*Math.PI/2;
     swing.pivots.right.rotation.y=-swing.angle*Math.PI/2;
    }
    if (swing.angle >= 0.92) openDoorKeys.add(piece.key);
    else openDoorKeys.delete(piece.key);
    if (swing.angle !== previousAngle) swingChanged = true;
  }
  updateCamera();
  updateWalkPrompt();
  if (Math.hypot(dx, dz) || left || right || pad?.lookX || pad?.lookY || swingChanged) dirty = true;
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
  if(schoolYard){
    marker.add(boxPart(.18, 2.1, .18, wood, -1.3, 1.05, PARCEL.gate.z));
    marker.add(boxPart(.18, 2.1, .18, wood, 1.3, 1.05, PARCEL.gate.z));
    marker.add(boxPart(2.7, .16, .18, amber, 0, 2.14, PARCEL.gate.z));
  }
  scene.add(marker);
  if(farmProfile)farmMarker=marker;
}
function makeRoomRoof() {
  const roof = new T.Group();
  const {wallHalf, eaveHalf, rise, thickness} = ROOM_ROOF;
  const pitch = Math.atan2(rise, wallHalf);
  const length = Math.hypot(eaveHalf, eaveHalf * Math.tan(pitch));
  for (const side of [-1, 1]) {
    const face = new T.Group();
    face.rotation.z = -side * pitch;
    face.position.set(side * eaveHalf / 2, rise - eaveHalf * Math.tan(pitch) / 2, 0);
    const base = boxPart(length, thickness, eaveHalf * 2, 0x824734, 0, thickness / 2, 0);
    // Short faces avoid painting a single five-metre triangle over near tiles in Canvas.
    base.geometry.dispose();
    base.geometry = new T.BoxGeometry(1, 1, 1, 8, 1, 8);
    face.add(base, boxPart(0.10, 0.13, eaveHalf * 2, 0x634737, side * (length / 2 - .025), .015, 0));
    const tones = [0xa65a41, 0xad5d44, 0x994d39, 0xa1533b, 0xa7583f];
    const rows = 10, cols = 12;
    if(farmProfile){
    const run = length / rows, width = (2 * eaveHalf - .08) / cols;
    const batch=tones.map(()=>({p:[],n:[]}));
    const tile=new T.BoxGeometry().toNonIndexed(),vtx=tile.getAttribute('position'),normal=tile.getAttribute('normal');
    for (let row = 0; row < rows; row++) {
      const rowX = -length / 2 + (row + 0.5) * run;
      for (let col = 0; col <= cols; col++) {
        const shift = row % 2 ? width * .5 : 0;
        const z0 = -eaveHalf + .04, z1 = -z0;
        const start = Math.max(z0, z0 + col * width - shift);
        const end = Math.min(z1, z0 + (col + 1) * width - shift);
        if (end - start < .04) continue;
        const index=(row * 3 + col * 7 + side + 1) % tones.length;
        const {p,n}=batch[index];
        for(let i=0;i<vtx.count;i++){
          p.push(rowX+vtx.getX(i)*(run-.013),thickness+.016+vtx.getY(i)*.027,(start+end)/2+vtx.getZ(i)*(end-start-.012));
          n.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        }
      }
    }
    tile.dispose();
    for(let i=0;i<tones.length;i++){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch[i].p,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(batch[i].n,3));
      const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:tones[i],roughness:.92}));
      mesh.userData.renderRealGeometry=true;face.add(mesh);
    }
    }else{
    const run = length / rows, width = (2 * eaveHalf - .08) / cols;
    for (let row = 0; row < rows; row++) {
      const rowX = -length / 2 + (row + 0.5) * run;
      for (let col = 0; col <= cols; col++) {
        const shift = row % 2 ? width * .5 : 0;
        const z0 = -eaveHalf + .04, z1 = -z0;
        const start = Math.max(z0, z0 + col * width - shift);
        const end = Math.min(z1, z0 + (col + 1) * width - shift);
        if (end - start < .04) continue;
        face.add(boxPart(run - .013, .027, end - start - .012,
          tones[(row * 3 + col * 7 + side + 1) % tones.length], rowX, thickness + .016, (start + end) / 2));
      }
    }
    }
    for (const end of [-1, 1]) {
      face.add(boxPart(length, .13, .065, 0x664839, 0, .032, end * (eaveHalf - .018)));
    }
    roof.add(face);
  }
  const infill = new T.Shape();
  infill.moveTo(-wallHalf, 0);
  infill.lineTo(0, rise);
  infill.lineTo(wallHalf, 0);
  infill.closePath();
  for (const side of [-1, 1]) {
    const gable = new T.Mesh(new T.ExtrudeGeometry(infill, {depth: 0.075, bevelEnabled: false}),
      new T.MeshStandardMaterial({color: 0x984731, roughness: 0.94}));
    gable.userData.renderRealGeometry = true;
    gable.position.z = side * (wallHalf - 0.038) - 0.038;
    roof.add(gable);
  }
  const segments = 14;
  for (let i = 0; i < segments; i++) {
    const run = (2 * eaveHalf) / segments;
    const cap = new T.Mesh(
      new T.CylinderGeometry(.112, .112, run - .009, 10, 1),
      new T.MeshStandardMaterial({color: i % 3 ? 0x9c503a : 0xa15038, roughness: .88})
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0, rise + .027, -eaveHalf + (i + .5) * run);
    cap.userData.renderRealGeometry = true;
    roof.add(cap);
  }
  return roof;
}

function makeBuiltin(part) {
  if (part.builtin === ROOM_ROOF.id) return makeRoomRoof();
  const group = new T.Group();
  if(part.builtin==='farm-chair'){
    group.add(boxPart(.52,.065,.51,0xa6764c,0,.47,0),boxPart(.53,.095,.044,0x8e5d38,0,.87,-.25));
    for(const x of [-.235,.235])for(const z of [-.225,.225]){
      const h=z<0?.90:.45;
      group.add(boxPart(.063,h,.066,0x886141,x,h*.5,z));
    }
    for(const x of [-.16,0,.16])group.add(boxPart(.074,.36,.038,0xa6764c,x,.66,-.251));
  } else if(part.builtin==='factory-machine'){
    const rod=new T.CylinderGeometry(1,1,1,12),ring=new T.TorusGeometry(1,.13,7,18),ellipsoid=new T.SphereGeometry(1,9,7);
    const shadowTint=new T.MeshStandardMaterial({color:'#dbc593',emissive:'#ffdfa2',emissiveIntensity:.19});
    const mats=new Map(),material=c=>{
      if(typeof c!=='string')return c;
      if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}));
      return mats.get(c);
    };
    const cast=(x,y,z,w,h,d,c)=>{const o=boxPart(w,h,d,c,x,y,z);o.castShadow=false;group.add(o);return o;};
    const along=(a,b,r,c)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),o=new T.Mesh(rod,material(c));
      o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
      o.scale.set(r,d.length(),r);group.add(o);return o;};
    const orb=(x,y,z,w,h,d,c,geo=ellipsoid)=>{const o=new T.Mesh(geo,material(c));o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o;};
    printWorkshopMachine({...part.machine,x:0,z:0,width:1.55,depth:.9},{cast,along,orb,ring,shadowTint});
  } else if(part.builtin==='factory-open-bay'){
    for(const side of [-1,1]){
     group.add(boxPart(.45,3.2,.36,0xa16650,side*.975,1.6,.02));
     group.add(boxPart(.10,2.50,.11,0x44615a,side*.794,1.24,.212));
     for(const y of [.13,1.15,2.47])group.add(boxPart(.047,.054,.047,0xab9a73,side*.794,y,.272));
    }
    group.add(boxPart(1.53,.61,.36,0xa16650,0,2.895,.02));
    group.add(boxPart(1.68,.105,.401,0xc0ad8e,0,2.585,.02));
  } else if(part.builtin==='farm-path'){
    // Shared layer so the path joins flush at a two-cell snap.
    const shades=['#a88c76','#b19a83','#927969','#b39178','#9e826b'];
    const batches=shades.map(()=>[]);
    for(let j=0;j<12;j++)for(let i=0;i<8;i++){
      const x=-1.05+i*.30,z=-1.1+j*.20;
      batches[(i*13+j*31+j%3)%shades.length].push(quad(x-.145,z-.095,x+.145,z+.095,.034));
    }
    const base=boxPart(2.4,.022,2.4,0x8c7b66,0,.011,0);
    base.userData.groundFaces=[quad(-1.2,-1.2,1.2,1.2,.022)];
    base.userData.groundOrder=-97.9;group.add(base);
    batches.forEach((faces,k)=>{
      const positions=faces.flatMap(f=>[...f.slice(0,3),f[0],f[2],f[3]].flat());
      const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3));
      const m=new T.Mesh(g,new T.MeshBasicMaterial({color:shades[k],side:T.DoubleSide}));
      m.userData.groundOrder=-97.8;m.userData.groundFaces=faces;group.add(m);
    });
  } else if (part.builtin === 'floor-concrete') {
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

const staticBuiltinModels=new Map();
async function modelFor(id) {
  const part = PARTS.find(item => item.id === id);
  if(part?.builtin){
   if(!staticBuiltinModels.has(id))staticBuiltinModels.set(id,makeBuiltin(part));
   return staticBuiltinModels.get(id).clone(true);
  }
  if(part?.activity){
    const high=Boolean(farmProfile&&rendererMode==='webgl2'&&part.fullPath);
    try{const model=await makeYardAnimal(part,high);if(part.meshScaleX)model.scale.x=part.meshScaleX;return model;}
    catch(e){if(!high)throw e;return makeYardAnimal(part);}
  }
  if(part?.id==='erf-draaipoort'){
    const leaf=await nativePiece(part.modelPath),pivot=new T.Group();
    pivot.add(leaf);pivot.userData.smallGate=fraction=>leaf.rotation.y=fraction*Math.PI*.5;return pivot;
  }
  if(part?.modelPath){const model=await nativePiece(rendererMode==='webgl2'&&part.fullPath&&part.id.startsWith('fabriek.')?part.fullPath:part.modelPath);if(part.meshScaleX)model.scale.x=part.meshScaleX;return model;}

  const meta = catalogById.get(id);
  const variant = meta?.variants?.lite || meta?.variants?.full;
  if (!variant || meta.version !== part?.version) {
    throw new Error(`Catalogusversie voor ${id} ontbreekt.`);
  }
  const model=await nativePiece(variant.path.startsWith('models/') ? variant.path.slice(7) : variant.path);
  if(id==='fontein'&&farmProfile){model.userData.water=makeYardFountain(T,model);model.userData.water(0);}
  if(id==='wegwijzer'&&farmProfile){
    const c=document.createElement('canvas');c.width=640;c.height=192;
    const g=c.getContext('2d');g.fillStyle='#174d4a';g.fillRect(0,0,640,192);
    g.strokeStyle='#dbb978';g.lineWidth=7;g.strokeRect(10,10,620,172);
    g.fillStyle='#fff0c8';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 59px Georgia';g.fillText('DE KROMME WEIDE',320,100,596);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(1.47,.38),new T.MeshBasicMaterial({map:texture}));
    sign.position.set(0,2.52,.144);model.add(sign);model.userData.flag=makeFarmFlag(T,model);model.userData.flag(0);
  }
  return model;
}

markGateAndPlot();

function buildIssue(candidate, exceptKey = null) {
  return placementIssue(
    candidate,
    currentPieceRecords().filter(piece => piece.key !== exceptKey),
    catalogById,state.parcel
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

function horseInputFits(spec,horse){return horse&&partSpec.get(horse.partId)?.horseRide.size===spec.horseGear?.size;}
function placePreviewAt(ix, iz) {
  if (!previewObject || !activeId) return;
  previewSpot = { ix, iz };
  const spec = PARTS.find(part => part.id === activeId);
  const candidate = {
    key: moveKey || 'preview',
    partId: activeId, version: spec.version, ix, iz, turn: activeTurn
  };
  if(spec.horseGear)previewObject.scale.setScalar(1);
  setPieceTransform(previewObject, candidate);
  previewObject.visible = true;
  const issue=buildIssue(candidate,moveKey)||
    (!moveKey && placed.length+retainedPieces.length >=limitNow()?'Je bouwplaats is vol.':null);
  tintPreview(!issue);
  const horse=spec.horseGear&&placed.find(p=>p.ix===ix&&p.iz===iz&&partSpec.get(p.partId)?.horseRide);
  if(!issue&&horseInputFits(spec,horse)){
    gearPose(previewObject,horse);showBuildFeedback('Past op de rug. Klik om vast te maken.','yes');return;
  }
  showBuildFeedback(issue?`Past niet. ${issue}`:yardKey('Past hier. Klik om neer te zetten.','Past hier. Druk op A om neer te zetten.'),issue?'no':'yes');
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
  const spot=previewGroundOrHorse();
  if(!spot){previewObject.visible=false;previewSpot=null;dirty=true;showBuildFeedback('Past niet. Kies een plek binnen een open bouwvak.','no');return;}
  placePreviewAt(spot.ix,spot.iz);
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
    if(!previewSpot){const z=currentZone();placePreviewAt(z.ix,z.iz);}
  } catch (error) {
    setStatus(`Preview laden lukte niet: ${error.message}`);
  }
}

function rememberBuild(stockDelta = {}) {
  undoStack.push(captureBuildSnapshot(currentPieceRecords(), stockDelta));
  if (undoStack.length > 25) undoStack.shift();
}

async function undoLastBuild() {
  if(schoolYard&&!onlineDemo){
    if(busy||!cloudYard.canUndo||!ensureCurrentSave())return;
    if(await save({type:'undo'}))location.reload();
    return;
  }
  if (busy || !undoStack.length || !ensureCurrentSave()) return;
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
    const restored=[],retained=[],freshObjects=[],old=new Map(placed.map(p=>[p.key,p]));
    for(const record of descriptors){
     const prior=old.get(record.key);
     try{
      const object=prior?.partId===record.partId?prior.object:await modelFor(record.partId);
      if(prior?.object===object)old.delete(record.key);
      else freshObjects.push(object);
      restored.push({...record,object});
     }catch{retained.push({...record});}
    }
    if(!ensureCurrentSave())return;
    for(const piece of old.values())scene.remove(piece.object);
    for(const piece of restored){
     const {object}=piece;
     object.userData.steenwerfKey=piece.key;
     setPieceTransform(object,piece);
    }
    for(const object of freshObjects)scene.add(object);
    placed=restored;
    retainedPieces=retained;
    state.stock = trial.stock;
    undoStack.pop();

    selectedKey = null;
    if (!await save()) return;
    setStatus('Laatste bouwstap ongedaan gemaakt; voorraad en schuurtje zijn hersteld.');
  } finally {
    busy = false;
    renderUI();
  }
}

async function placeAt(ix, iz) {
  if (!activeId || busy || !ensureCurrentSave()) return;
  const spec = PARTS.find(part => part.id === activeId);
  const movingKey = moveKey;
  if (!movingKey && state.stock[spec.id] < 1) return;
  if (!movingKey && placed.length + retainedPieces.length >= limitNow()) {
    setStatus('De bouwplaats is vol. Haal eerst een onderdeel weg.');
    return;
  }

  const candidate = {
    key: movingKey || `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    partId: spec.id, version: spec.version, ix, iz, turn: activeTurn
  };
  const issue=buildIssue(candidate,movingKey);
  if (issue) {
    setStatus(`Past niet. ${issue}`);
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
    if (!await save({type:'move',key:movingKey,ix,iz,turn:candidate.turn})) return;
    renderUI();
    setStatus('Verplaatst en bewaard.');
    return;
  }

  busy = true;
  renderUI();
  try {
    const object = await modelFor(spec.id);
    if (!ensureCurrentSave()) return;
    rememberBuild({ [spec.id]: -1 });
    setPieceTransform(object, candidate);
    object.userData.steenwerfKey = candidate.key;
    scene.add(object);
    placed.push({ ...candidate, object });
    state.stock[spec.id] -= 1;
    const repeat=$('#keep-placing').checked&&state.stock[spec.id]>0;
    selectedKey=repeat?null:candidate.key;
    if(!repeat){activeId=null;activeTurn=0;clearPreview();}
    moveKey=null;
    if(!await save({type:'place',...candidate}))return;
    if(repeat){previewSpot=null;if(lastPointer)updatePreviewFromEvent(lastPointer);}
    setStatus(repeat?'Geplaatst. Klik opnieuw om hetzelfde onderdeel neer te zetten.':'Geplaatst. Je kunt het selecteren, draaien, verplaatsen of ongedaan maken.');
  } catch {
    setStatus('Het onderdeel kon niet worden geladen; je voorraad is niet aangepast.');
  } finally {
    busy = false;
    renderUI();
  }
}

async function rotateSelection(direction=1) {
  if (busy) return;
  if (activeId) {
    activeTurn = (activeTurn + direction + 4) % 4;
    if (previewSpot) placePreviewAt(previewSpot.ix, previewSpot.iz);
    renderUI();
    setStatus('Je onderdeel is gedraaid.');
    return;
  }
  if (!ensureCurrentSave()) return;
  const piece = placed.find(item => item.key === selectedKey);
  if (!piece) return;
  const candidate = { ...partRecord(piece), turn: (piece.turn + direction + 4) % 4 };
  const issue=buildIssue(candidate,piece.key);
  if (issue) {
    showBuildFeedback(`Kan hier niet draaien. ${issue}`,'no');
    setStatus(`Kan hier niet draaien. ${issue}`);
    return;
  }
  rememberBuild();
  piece.turn = candidate.turn;
  setPieceTransform(piece.object, piece);
  if(await save({type:'move',key:piece.key,ix:piece.ix,iz:piece.iz,turn:piece.turn})){renderUI();showBuildFeedback('Gedraaid.');}
}

async function removeSelection() {
  if (busy || !ensureCurrentSave()) return;
  const index = placed.findIndex(piece => piece.key === selectedKey);
  if (index < 0) return;
  const piece = placed[index];
  if (PARTS.find(part => part.id === piece.partId)?.layer === 'wall') {
    const remaining = currentPieceRecords().filter(part => part.key !== piece.key);
    if (!remaining.every(part => hasRoomRoofSupports(part, remaining))) {
      setStatus('Haal eerst het zadeldak weg voordat je deze wand verwijdert.');
      return;
    }
  }
  if (state.stock[piece.partId] >= 99) {
    setStatus('De voorraad is vol. Plaats eerst een deel voordat je dit teruggeeft.');
    return;
  }
  rememberBuild({ [piece.partId]: 1 });
  placed.splice(index, 1);
  scene.remove(piece.object);
  state.stock[piece.partId] += 1;
  selectedKey = null;
  if (!await save({type:'remove',key:piece.key})) return;
  renderUI();
  setStatus('Onderdeel verwijderd en teruggegeven aan je voorraad.');
}

function socketKeyFromHit(hit) {
  let node = hit?.object;
  while (node && !node.userData.steenwerfKey) node = node.parent;
  return node?.userData.steenwerfKey || null;
}

function aimAtPointer(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  raycaster.setFromCamera(pointer, camera);

}
function previewGroundOrHorse(){
  if(partSpec.get(activeId)?.horseGear){
    const first=pickPiece(),horse=visiblePieces.find(p=>p.key===first&&p.object.visible&&
      (partSpec.get(p.partId)?.horseRide||partSpec.get(p.partId)?.horseGear));
    if(horse)return {ix:horse.ix,iz:horse.iz};
  }
  const ground=raycaster.ray.intersectPlane(groundPlane,groundPoint);
  return ground&&zoneSnap(state.parcel,ground.x,ground.z);
}
function pickPiece() {
  return socketKeyFromHit(raycaster.intersectObjects(visiblePieces.map(p => p.object),true)[0]);
}
function syncBuildOutline() {
  const key=selectedKey||hoverKey;
  const piece=!walking&&!activeId&&key?placed.find(p=>p.key===key):null;
  outline.hidden=true;
  if(!piece)return;
  const box=new T.Box3().setFromObject(piece.object);
  if(box.isEmpty())return;
  const rect=canvas.getBoundingClientRect();
  const v=new T.Vector3(),limit=[Infinity,Infinity,-Infinity,-Infinity];
  camera.updateMatrixWorld(true);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    v.set(x,y,z).project(camera);
    if(v.z < -1 || v.z > 1)continue;
    const px=rect.left+(v.x+1)*rect.width/2, py=rect.top+(1-v.y)*rect.height/2;
    limit[0]=Math.min(limit[0],px); limit[1]=Math.min(limit[1],py);
    limit[2]=Math.max(limit[2],px); limit[3]=Math.max(limit[3],py);
  }
  const left=Math.max(rect.left+3,limit[0]-5), top=Math.max(rect.top+25,limit[1]-5);
  const right=Math.min(rect.right-3,limit[2]+5),bottom=Math.min(rect.bottom-3,limit[3]+5);
  if(right<=left||bottom<=top)return;
  outline.style.cssText=`left:${left}px;top:${top}px;width:${right-left}px;height:${bottom-top}px`;
  outline.dataset.kind=selectedKey?'selected':'hover';
  $('#build-outline-name').textContent=PARTS.find(p=>p.id===piece.partId).label;
  outline.hidden=false;
}
async function pickOrPlace(event) {
  if(visiting)return;
  if(busy)return;
  aimAtPointer(event);
  if (!activeId) {
    const key = pickPiece();
    if (key) {
      selectedKey = key;
      renderUI();
      return;
    }
  }

  const spot=previewGroundOrHorse();
  if(!spot){showBuildFeedback('Past niet. Kies een plek binnen een open bouwvak.','no');return;}
  await placeAt(spot.ix,spot.iz);
}

function updateCamera() {
  if (walking) {
    if(parkRide){const {vehicle:v}=parkRide,p=v.tailPosition,facing=p.yaw*Math.PI/180+(v.direction===-1?Math.PI:0),dx=Math.sin(facing),dz=Math.cos(facing);camera.position.set(p.x-dx*.38,p.y+1.01,p.z-dz*.38);camera.lookAt(p.x+dx*4,p.y+.74,p.z+dz*4);return;}
    if(ride){
      const dx=Math.sin(ride.yaw),dz=Math.cos(ride.yaw),height=partSpec.get(ride.horse.partId).horseRide.anchor[1];
      const back=horseTrial?3.7:3.1,side=horseTrial?.55:.43,look=horseTrial?1.55:1.3;
      camera.position.set(ride.x-dx*back-dz*side,height+1.05+ride.y*.48,ride.z-dz*back+dx*side);
      camera.lookAt(ride.x+dx*look,height-.24+ride.y*.27,ride.z+dz*look);
      return;
    }
    camera.position.set(walkPlayer.x, sitting?sitting.target.pose.eye:1.62, walkPlayer.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(walkPlayer.pitch, walkPlayer.yaw, 0);
    return;
  }
  const radius = farmProfile ? 24 : 20;
  const z=currentZone();
  const flat = radius * Math.cos(viewElevation);
  camera.position.set(
    z.x+Math.sin(viewYaw)*flat,
    Math.sin(viewElevation)*radius,
    z.z+Math.cos(viewYaw)*flat
  );
  camera.lookAt(z.x,1.4,z.z);
}

function resize() {
  const {width: w,height: h} = canvas.getBoundingClientRect();
  camera.aspect = Math.max(1,w) / Math.max(1,h);
  camera.updateProjectionMatrix();
  renderer.setSize(w,h,false);
  updateCamera();
  dirty = true;
}

function wireRendererComparison(preferred) {
  const panel = $('#werf-render-compare');
  const status = $('#werf-render-status');
  const metrics = $('#werf-frame-status');
  const samples = [];
  let previousMotion = null;
  function resetMeasurement() {
    previousMotion = null;
    samples.length = 0;
    metrics.textContent = 'Loop of kijk rond om beeldtijden te meten.';
  }
  trackWalkFrame = (now, moving) => {
    if (!moving || document.hidden) { previousMotion = null; return; }
    if (previousMotion !== null) {
      samples.push(now - previousMotion);
      if (samples.length > 300) samples.shift();
      if (samples.length >= 20) {
        const summary = summarizeFrameTimes(samples);
        const show = n => n.toLocaleString('nl-NL');
        const text = `Mediaan ${show(summary.median)} ms · p95 ${show(summary.p95)} ms · ${summary.count} beelden`;
        if (metrics.textContent !== text) metrics.textContent = text;
      }
    }
    previousMotion = now;
  };
  $('#werf-frame-reset').addEventListener('click', resetMeasurement);
  resetMeasurement();
  const buttons = [...panel.querySelectorAll('[data-werf-renderer]')];
  panel.hidden = !localComparisonEnabled(location);
  const sky = new T.HemisphereLight('#fff8e9', '#839298', 1.65);
  const sun = new T.DirectionalLight('#fff0d4', 1.85);
  sun.position.set(-11, 20, 7);
  scene.add(sky, sun);
  const realGrid = new T.Group();
  farmGrid=realGrid;
  const geometry = new T.PlaneGeometry(1, 1);
  const material = new T.MeshBasicMaterial({color: 0xb6a98d, side: T.DoubleSide});
  for (const [a, , c] of grid.userData.groundFaces) {
    const line = new T.Mesh(geometry, material);
    line.rotation.x = -Math.PI / 2;
    line.scale.set(Math.abs(c[0] - a[0]), Math.abs(c[2] - a[2]), 1);
    line.position.set((a[0] + c[0]) / 2, a[1], (a[2] + c[2]) / 2);
    realGrid.add(line);
  }
  realGrid.visible = false;
  scene.add(realGrid);

  function switchRenderer(mode, notice = '') {
    if (mode === rendererMode && !notice) return;
    if (busy && !notice) {
      status.textContent = 'Wacht tot de bouwhandeling klaar is.';
      return;
    }
    const before = canvas;
    const oldRenderer = renderer;
    const size = before.getBoundingClientRect();
    const freshCanvas = () => before.cloneNode(false);
    const choice = chooseStreetRenderer(mode, {
      createCanvas: () => {
        if (rendererMode === 'canvas') return {canvas: before, renderer: oldRenderer};
        const element = freshCanvas();
        return {canvas: element, renderer: canvasRenderer(element)};
      },
      createWebGL: () => {
        const element = freshCanvas();
        const context = element.getContext('webgl2', {antialias:true, alpha:false, depth:true});
        if (!context) throw Error('Geen WebGL 2-context');
        const instance = new T.WebGLRenderer({canvas:element, context, antialias:true, alpha:false});
        instance.setClearColor('#b6d6dc', 1);
        return {canvas:element, renderer:instance};
      },
      verifyWebGL: instance => {
        instance.setSize(size.width, size.height, false);
        instance.render(scene, camera);
        const context = instance.getContext();
        return !context.isContextLost() && context.getContextAttributes()?.depth === true &&
          context.isEnabled(context.DEPTH_TEST);
      }
    });
    renderer = choice.renderer;
    if (rendererMode !== choice.mode) resetMeasurement();
    rendererMode = choice.mode;
    canvas.dataset.renderer=rendererMode;choice.canvas.dataset.renderer=rendererMode;
    if(erfpoort)erfpoort.userData.ready.then(ok=>{canvas.dataset.erfpoortReady=String(ok);});
    if(farmProfile){
      if(farmGarden){prune(farmGarden);scene.remove(farmGarden);}
      farmGarden=new T.Group();scene.add(farmGarden);
      plant(farmGarden,{kind:'erf',n:43},rendererMode==='webgl2');
      animateGarden(farmGarden,0,0,0,rendererMode==='webgl2');
    }
    realGrid.visible = rendererMode === 'webgl2'&&!walking&&activeZone==='poortvak';
    if (choice.canvas !== before) {
      canvas = choice.canvas;
      before.replaceWith(canvas);
      oldRenderer.dispose?.();
      drag = null;
      lastPointer = null;
      bindCanvasInput();
      if (rendererMode === 'webgl2') {
        const glCanvas = canvas;
        glCanvas.addEventListener('webglcontextlost', event => {
          event.preventDefault();
          if (canvas === glCanvas) switchRenderer('canvas', 'WebGL 2 viel weg; Canvas hersteld.');
        }, {once:true});
      }
      resize();
      if (walking) canvas.focus({preventScroll:true});
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.werfRenderer === rendererMode));
    status.textContent = notice || choice.reason ||
      (rendererMode === 'webgl2' ? 'WebGL 2 actief · dieptetest gecontroleerd' : 'Canvas actief');
  }
  for (const button of buttons) button.addEventListener('click', () => switchRenderer(button.dataset.werfRenderer));
  if(preferred)switchRenderer(preferred);
}

const yardPadCursor=$('#yard-pad-cursor');
let yardPadPoint=null,previousYardInput='keyboard';
function positionYardPad(frame,dt) {
  const rect=canvas.getBoundingClientRect(),panel=builderPanel.getBoundingClientRect();
  let minX=rect.left+15,maxX=rect.right-15;
  if(!builderPanel.hidden&&!builderPanel.classList.contains('collapsed')&&panel.width<rect.width*.65){
    if(builderPanel.classList.contains('left-side'))minX=Math.min(maxX,panel.right+15);
    else maxX=Math.max(minX,panel.left-15);
  }
  yardPadPoint??={clientX:(minX+maxX)/2,clientY:rect.top+rect.height*.49};
  const x=Math.max(minX,Math.min(maxX,yardPadPoint.clientX+frame.moveX*dt*510));
  const y=Math.max(rect.top+56,Math.min(rect.bottom-52,yardPadPoint.clientY+frame.moveY*dt*510));
  yardPadPoint={clientX:x,clientY:y};
  if(yardPadCursor.style.left!==x+'px')yardPadCursor.style.left=x+'px';
  if(yardPadCursor.style.top!==y+'px')yardPadCursor.style.top=y+'px';
}
function handleYardPad(frame,dt) {
  const usingPad=yardPad.mode==='gamepad',keys=frame.pressed;
  const guide=$('#yard-guide'),text=yardKey('Klik op een bouwdeel om het te kiezen · Sleep om rond te kijken','Xbox · Richtingsknop: menu · Linker stick: wijs aan · Rechter stick: kijk · A: kies · Y: Mijn stad');
  if(guide.textContent!==text)guide.textContent=text;
  if(previousYardInput!==yardPad.mode){
    previousYardInput=yardPad.mode;
    if(activeId&&previewSpot)placePreviewAt(previewSpot.ix,previewSpot.iz);
  }
  const motion=frame.moveX||frame.moveY||frame.lookX||frame.lookY;
  if(keys.size||motion)activeClock.activity();
  yardPadCursor.hidden=true;
  if(!usingPad)return;
  if(gatePicker?.dialog.open){driveGamepadMenu(gatePicker.dialog,frame);return;}
  if(cityPanel.isOpen){
    if(keys.has('back')||keys.has('city')||keys.has('menu'))cityPanel.close();
    else driveGamepadMenu(cityPanel.dialog,frame);
    return;
  }
  if(walking){
    if(keys.has('back')||keys.has('menu'))exitWalkMode();
    else if(ride&&horseTrial&&keys.has('radar'))requestRideJump();
    else if(menuStep(keys))driveGamepadMenu($('#walk-hud'),frame,{prefer:$('#walk-door')});
    else if(keys.has('confirm')){
      const control=document.activeElement;
      if(menuControls($('#walk-hud')).includes(control))control.click();
      else useWalkTarget();
    }
    if(motion&&walking&&document.activeElement!==canvas)canvas.focus({preventScroll:true});
    return;
  }
  if(busy)return;
  if(keys.has('city')){cityPanel.open();return;}
  if(keys.has('menu')){$('#walk-enter').click();return;}
  if(keys.has('back')){if(!$('#cancel').disabled)$('#cancel').click();else controllerFocus($('#back-link'));return;}
  if(keys.has('radar')){$('#undo').click();return;}
  if(keys.has('turnLeft')!==keys.has('turnRight'))void rotateSelection(keys.has('turnLeft')?-1:1);
  if(menuStep(keys)){driveGamepadMenu(document.body,frame,{prefer:$('#panel-collapse')});return;}
  if(motion&&document.activeElement!==canvas)canvas.focus({preventScroll:true});
  if(document.activeElement!==canvas&&menuControls(document.body).includes(document.activeElement)){
    driveGamepadMenu(document.body,frame);return;
  }
  if(frame.lookX||frame.lookY){
    viewYaw+=frame.lookX*dt*1.72;
    viewElevation=Math.max(.2,Math.min(.95,viewElevation-frame.lookY*dt*.94));
    updateCamera();dirty=true;
  }
  positionYardPad(frame,dt);
  yardPadCursor.hidden=false;
  if(activeId){
    if(motion||!lastPointer||lastPointer.clientX!==yardPadPoint.clientX||lastPointer.clientY!==yardPadPoint.clientY){
      lastPointer=yardPadPoint;
      updatePreviewFromEvent(yardPadPoint);
    }
  }else if(motion&&!selectedKey)hoverPointer=yardPadPoint;
  if(keys.has('confirm')){canvas.focus({preventScroll:true});void pickOrPlace(yardPadPoint);}
}
let animalFrame=-Infinity,erfTime=0,dierTime=0;
function drawLoop() {
  if($('.portal-trip[open]')){
    if(showPortalTravel){
      camera.position.set(YARD_PORTAL.x+.60,1.56,YARD_PORTAL.z+4.40);
      camera.lookAt(YARD_PORTAL.x,1.15,YARD_PORTAL.z);
      renderErfpoortFrame(renderer,camera,erfpoort);
    }
    requestAnimationFrame(drawLoop);return;
  }
  activeClock.setPlaying(true);
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0, (now - previousFrameTime) / 1000));
  previousFrameTime = now;
  const pad=yardPad.poll();
  const wasWalking=walking;
  handleYardPad(pad,dt);
  if (walking) {updateWalkMode(dt,wasWalking&&yardPad.mode==='gamepad'?pad:null);cullYard();}
  else if(hoverPointer && !drag && !activeId && !selectedKey && !busy && now-lastHoverTime>55){
    lastHoverTime=now;
    aimAtPointer(hoverPointer);hoverPointer=null;
    hoverKey=pickPiece();
    canvas.style.cursor=hoverKey?'pointer':'crosshair';
    syncBuildOutline();
  }
  stepRailway(dt);
  if (trackWalkFrame) trackWalkFrame(now, walking && dirty && Boolean(walkKeys.size||pad.moveX||pad.moveY||pad.lookX||pad.lookY));
  if(walking&&now-animalFrame>1000/(rendererMode==='webgl2'?24:10)){
    animalFrame=now;
    let active=false;
    if(farmProfile&&weatherAllowed()){
      erfTime=now/1000;farmSkies?.(erfTime);
      if(farmGarden)animateGarden(farmGarden,walkPlayer.x,walkPlayer.z,erfTime*1.35,rendererMode==='webgl2');
      for(const piece of visiblePieces){piece.object.userData.water?.(erfTime);piece.object.userData.flag?.(erfTime);}
      active=true;
    }
    if(motionAllowed()) for(const piece of visiblePieces){
      dierTime=now/1000;
      if(!piece.object.userData.erfdier)continue;
      if(walking&&Math.hypot(walkPlayer.x-piece.x,walkPlayer.z-piece.z)>22)continue;
      if(partSpec.get(piece.partId)?.horseRide){
        if(!ride||ride.horse!==piece)active=animateYardHorse(piece,false,0,1,dierTime)||active;
      }else active=animateYardAnimal(piece,dierTime)||active;
    }
    if(motionAllowed())active=animateSmallKit(visiblePieces.filter(p=>Math.hypot(walkPlayer.x-p.x,walkPlayer.z-p.z)<15),now/1000,(x,z)=>isWalkBlocked(x,z,.035,walkingCollision()))||active;
    dirty=dirty||active;
  }
  if (dirty) {
    scene.updateMatrixWorld(true);
    renderer.render(scene, camera);
    syncBuildOutline();
    dirty = false;
  }
  requestAnimationFrame(drawLoop);
}

for (const answer of document.querySelectorAll('[data-answer]')) {
  answer.addEventListener('click', async () => {
    if (schoolYard||!ensureCurrentSave()) return;
    if (awardQuest(state, answer.dataset.answer)) {
      if (!await save()) return;
      renderUI();
      setStatus('Opdracht voltooid: +36 testdukaten. Je kunt nu onderdelen kopen.');
    } else if (!state.jobDone) {
      setStatus('Dat antwoord klopt niet. Probeer opnieuw; er gaat niets van je saldo af.');
    }
  });
}

$('#walk-spring').addEventListener('click',()=>{requestRideJump();canvas.focus({preventScroll:true});});
$('#walk-park-reverse').addEventListener('click',()=>{
 if(!walking||!parkRide)return;
 const v=parkRide.vehicle,next=reverseParkConsist(v,railGraph(),PARKSPOOR_MANIFEST);
 if(!next){$('#walk-status').textContent='Stop eerst voordat je omkeert.';return;}
 Object.assign(v,next);v.stations=railStationPoints(v);v._positionSaved=false;paintRailVehicle(v);dirty=true;
 if(bouwstad&&Math.hypot(v.tailPosition.x-1,v.tailPosition.z-1)<.25)v.leaveStation=BOUWSTAD_STATION_ID;
 saveRailVehiclePositions();updateCamera();canvas.focus({preventScroll:true});
});
$('#walk-park-drive').addEventListener('click',()=>{
 if(!walking||!parkRide)return;
 const v=parkRide.vehicle;
 if(parkTrainStopped(v)){
  const error=startRailVehicle(v);
  if(error)$('#walk-status').textContent=error;
 }else v.targetSpeed=0;
 canvas.focus({preventScroll:true});
});
$('#walk-horse').addEventListener('click',()=>{if(walking){useWalkTarget();canvas.focus({preventScroll:true});}});
$('#walk-seat').addEventListener('click',()=>{if(walking){toggleSeat();canvas.focus({preventScroll:true});}});
$('#walk-weather').addEventListener('click',()=>{
  if(!farmProfile)return;
  weatherSetting=weatherAllowed()?'off':'on';
  try{storage.setItem(weatherKey,weatherSetting);}catch{}
  updateWalkPrompt();dirty=true;canvas.focus({preventScroll:true});
});
$('#walk-door').addEventListener('click',()=>{if(walking){toggleWalkDoor();canvas.focus({preventScroll:true});}});
$('#yard-animal-motion').addEventListener('click',()=>{
  if(!farmProfile)return;
  motionSetting=motionAllowed()?'off':'on';
  try{storage.setItem(motionKey,motionSetting);}catch{}
  updateWalkPrompt();dirty=true;canvas.focus({preventScroll:true});
});
$('#walk-enter').addEventListener('click',()=>enterWalkMode());
$('#walk-in-zone').addEventListener('click',()=>enterWalkMode(true));
$('#walk-exit').addEventListener('click', exitWalkMode);
$('#placed-parts').onchange = event => {
  if (busy) return;
  clearPreview();
  moveKey = null;
  selectedKey = event.target.value || null;
  activeId = null;
  activeTurn = 0;
  renderUI();
};
$('#rotate').addEventListener('click', () => rotateSelection(1));
$('#rotate-left').addEventListener('click', () => rotateSelection(-1));
$('#move').addEventListener('click', moveSelectionToPreview);
$('#undo').addEventListener('click', () => void undoLastBuild());
$('#remove').addEventListener('click', removeSelection);
const wallFinishInput = $('#wall-finish');
for (const [value, finish] of Object.entries(WALL_FINISHES)) wallFinishInput.add(new Option(finish.label, value));
wallFinishInput.addEventListener('change', async () => {
  const piece = placed.find(item => item.key === selectedKey);
  const next = wallFinishInput.value;
  if (busy || !piece || !canFinishWall(piece.partId) || !Object.hasOwn(WALL_FINISHES,next) ||
      !ensureCurrentSave()) { renderUI(); return; }
  const previous = piece.finish;
  if ((previous || 'hout') === next) return;
  const undo = captureBuildSnapshot(currentPieceRecords());
  if (next === 'hout') delete piece.finish;
  else piece.finish = next;
  decorateInteriorWall(piece.object, piece.finish);
  if (!await save({type:'finish',key:piece.key,finish:next})) {
    if (previous === undefined) delete piece.finish;
    else piece.finish = previous;
    decorateInteriorWall(piece.object, piece.finish);
    renderUI();
    return;
  }
  undoStack.push(undo);
  if (undoStack.length > 25) undoStack.shift();
  renderUI();
  setStatus(`Binnenwand aangepast: ${WALL_FINISHES[next].label}. De buitenkant is niet gewijzigd.`);
});

$('#cancel').addEventListener('click', () => {
  clearPreview();
  moveKey = null;
  activeId = null;
  activeTurn = 0;
  selectedKey = null;hoverKey=null;
  renderUI();
  canvas.focus({preventScroll:true});
});
$('#reset').addEventListener('click', () => {
  if (confirm('Alleen de proef van Mijn erf op dit apparaat opnieuw beginnen?')) {
    try {
      if (!updateLocalSave(storage, STORAGE_KEY, savedRaw, null)) { setStatus(STALE_KAVEL); return; }
      location.reload();
    } catch {
      setStatus('De browseropslag is niet beschikbaar. De kavel is niet gewist.');
    }
  }
});

function bindCanvasInput() {
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    hoverPointer=null;
    drag = {
      x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastY: event.clientY,
      moved: false, pointerId: event.pointerId
    };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (walking) {
      if (ride||!drag || drag.pointerId !== event.pointerId) return;
      walkPlayer.yaw -= (event.clientX - drag.lastX) * 0.006;
      walkPlayer.pitch = Math.max(-0.65, Math.min(0.65, walkPlayer.pitch - (event.clientY - drag.lastY) * 0.004));
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      updateCamera();
      dirty = true;
      return;
    }
    lastPointer = {clientX: event.clientX, clientY: event.clientY};
    if (!drag) {
      if(activeId)updatePreviewFromEvent(event);
      else if(!busy&&!selectedKey)hoverPointer=lastPointer;
      return;
    }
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
    if (!drag || drag.pointerId !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    if(walking&&!sitting&&!ride&&!moved){
      const eligible=closestWalkDoor();
      if(eligible){
        const rect=canvas.getBoundingClientRect();
        pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
        raycaster.setFromCamera(pointer,camera);
        if(raycaster.intersectObject(eligible.object,true).length){toggleWalkDoor(eligible);return;}
      }
    }
    if (!walking && !moved) void pickOrPlace(event);
    else if (!walking) updatePreviewFromEvent(event);
  });
  const clearDrag = event => { if (drag?.pointerId === event.pointerId) drag = null; };
  canvas.addEventListener('pointerleave',()=>{hoverKey=null;hoverPointer=null;if(!walking)canvas.style.cursor='crosshair';syncBuildOutline();});
  canvas.addEventListener('pointercancel', clearDrag);
  canvas.addEventListener('lostpointercapture', clearDrag);
}
bindCanvasInput();

window.addEventListener('keydown', event => {
  activeClock.activity();
  if (gatePicker?.dialog.open || busy || event.target?.matches?.('input,textarea,select,[contenteditable="true"]')) return;
  const key = event.key.toLowerCase();
  if (walking) {
    if ((key===' '||event.code==='Space')&&ride&&horseTrial) {event.preventDefault();if(!event.repeat)requestRideJump();return;}
    if (key === 'escape') { event.preventDefault(); if(sitting)toggleSeat();else exitWalkMode(); return; }
    if (key === 'e' && !event.repeat) { event.preventDefault(); useWalkTarget(); return; }
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      event.preventDefault();
      walkKeys.add(key);
    }
    return;
  }
  if (key === 'r' && !event.repeat) {
    event.preventDefault();
    rotateSelection(event.shiftKey?-1:1);
  } else if (event.key === 'Delete') {
    removeSelection();
  } else if (event.key === 'Escape') {
    clearPreview();
    moveKey = null;
    activeId = null;
    activeTurn = 0;
    selectedKey = null;hoverKey=null;
    renderUI();
  }
});
window.addEventListener('keyup', event => walkKeys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => { walkKeys.clear(); drag = null; });
window.addEventListener('resize', resize);

let gateObject=null, gatePicker=null;
const activeGateShapes=()=>gateObject?entryGateWalkShapes(PARCEL.gate):[];
async function loadEntryGate(id){
  const gate=entryGate(id);
  const object=await nativePiece(gate.path);
  object.position.set(PARCEL.gate.x,0,PARCEL.gate.z);
  object.rotation.y=Math.PI;
  const board=gate.boards.find(b=>b.node==='Maker');
  if(board){
    const c=document.createElement('canvas');c.width=640;c.height=100;
    const g=c.getContext('2d');
    g.fillStyle='#322315';g.fillRect(0,0,c.width,c.height);
    g.strokeStyle='#d5a848';g.lineWidth=4;g.strokeRect(4,4,c.width-8,c.height-8);
    g.fillStyle='#f6d477';g.font='bold 59px Georgia';g.textAlign='center';g.textBaseline='middle';
    g.fillText(state.playerName||'Mijn erf',320,50,612);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(...board.safeSize),new T.MeshBasicMaterial({map}));
    sign.position.set(...board.text);sign.position.z+=.004;object.add(sign);
  }
  return object;
}
function showEntryGate(obj){
  if(gateObject)scene.remove(gateObject);
  gateObject=obj;scene.add(obj);walkShapeKey=null;dirty=true;
}
async function initializeGatePicker(){
  if(schoolYard&&!onlineDemo||showcase||horseTrial){
   if((pilot||showcase||horseTrial)&&state.parcel.entryGateId)try{showEntryGate(await loadEntryGate(state.parcel.entryGateId));renderUI();}catch{}
   return;
  }
  const read=()=>({id:state.parcel.entryGateId,balance:state.balance});
  const changeButton=$('#gate-change'); changeButton.hidden=false;
  gatePicker=mountEntryGatePicker({dialog:$('#gate-picker'),changeButton,read,commit:async(id,cost)=>{
    if(!ensureCurrentSave())throw Error(STALE_KAVEL);
    let obj;
    try{obj=await loadEntryGate(id);}catch{throw Error('Deze poort kon niet laden. Probeer nog eens of kies een andere.');}
    if(!ensureCurrentSave())throw Error(STALE_KAVEL);
    if(cost>state.balance)throw Error('Je hebt niet genoeg dukaten.');
    const before=state;
    state={...state,parcel:{...state.parcel,entryGateId:id},balance:state.balance-cost};
    if(!await save()){state=before;throw Error('Opslaan lukte niet. Je poort en dukaten zijn niet gewijzigd.');}
    showEntryGate(obj);renderUI();
  }});
  if(!read().id){if(!firstPlay)gatePicker.open(true);else renderUI();return;}
  try{showEntryGate(await loadEntryGate(read().id));renderUI();}
  catch{setStatus('Je poort is bewaard maar kon niet worden getoond. Vernieuw om opnieuw te proberen.');}
}

async function boot() {
  const data = await catalog();
  catalogById = new Map(data.items.map(item => [item.id, item]));
  for (const part of PARTS) {
    if (part.modelPath) {
      if (!KORENBLOEM_ASSETS[part.id]&&!part.sha256) throw new Error(`Assetpin voor ${part.id} ontbreekt.`);
      catalogById.set(part.id, {
        id: part.id, name: part.label, version: part.version,
        bounds: part.bounds, sockets: part.sockets || {},
        preview: part.thumbnail??catalogById.get(part.id)?.preview,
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
  if(farmProfile){farmSkies=mountFarmLandscape(T,scene);wireRendererComparison('webgl2');}
  else if(hasPortal||horseTrial||bouwstad){mountFarmLandscape(T,scene);}
  await restorePlaced();
  if(bouwstad&&!retainedPieces.length){
   const railExample=bouwstadParkspoor(state,catalogById);
   if(railExample)state.railway=railExample;
  }
  await syncRailwayObjects();
  if(bouwstad)for(const v of railVehicles.values())v.leaveStation=BOUWSTAD_STATION_ID;
  if(showcase||schoolYard||horseTrial||visiting)$('#parkspoor-open').hidden=true;
  renderRailwayPanel();
  if(horseTrial){
    mountSpringCourse(scene,SPRING_COURSE,SPRING_PROPS,()=>{dirty=true;});
    springRider=mountSpringRider(scene,()=>{
      syncSpringRider(ride?.jump?.elapsed/ride?.jump?.plan?.duration||0);dirty=true;
    });
  }
  if(farmProfile||largeView){mountExtension();}
  if(farmProfile)canvas.dataset.animalDetail=placed.filter(p=>p.object.userData.erfdier?.detail==='full').length;
  renderUI();
  setStatus(schoolYard?'Je eigen schoolkavel is geladen.':retainedPieces.length ? 'Kavel geladen. Sommige bewaarde delen zijn niet zichtbaar maar blijven bewaard.' : 'Kavel geladen. Je tegoed, voorraad en huis worden alleen lokaal bewaard.');
  resize();
  if (!farmProfile) { if (schoolYard||localLarge||bouwstad||firstPlay||hasPortal||horseTrial) wireRendererComparison('webgl2'); else if (localComparisonEnabled(location)) wireRendererComparison(); }
  await initializeGatePicker();
  if(pilot){
   $('#class-yard-tools').hidden=false;
   if(onlineDemo)$('#class-yard-tools > a').href='/demo/';
   $('#class-yard-share').hidden=visiting;
   $('#class-yard-feedback').textContent=visiting?'Op bezoek: je kunt rondlopen, niet bouwen.':cloudYard.published?'Gedeeld met je klas.':'Alleen jij kunt je erf zien.';
   $('#class-yard-share').textContent=cloudYard.published?'Delen stoppen':'Toon aan mijn klas';
   $('#class-yard-share').onclick=async()=>{
    const button=$('#class-yard-share');button.disabled=true;
    const ok=await save({type:cloudYard.published?'unpublish':'publish'});if(ok)location.reload();else button.disabled=false;
   };
  }
  if(visiting){
   document.body.classList.add('class-yard-visitor');
   $('#back-link').href=showcase?'/':onlineDemo?'/demo/':'/school/klaswijk.html';$('#back-link').textContent=onlineDemo?'← Terug naar testplein':'← Terug naar de Klaswijk';
  }

  if(horseTrial){
   $('#back-link').href='/';$('#back-link').textContent='← Terug naar start';
   $('#class-yard-tools').hidden=false;$('#class-yard-tools > a').hidden=true;$('#class-yard-share').hidden=true;
   $('#reset').hidden=true;
   $('#class-yard-feedback').textContent='Paardenweide · Sluit de poort achter je. Rijd rustig naar het midden van een lage hindernis en spring bij het seintje.';
   setStatus('Dit is een oefenerf. Wijzigingen blijven alleen in dit tabblad.');
  }
  if(bouwstad){
   $('#back-link').href='/';$('#back-link').textContent='← Terug naar start';$('#yard-role').textContent='VOORBEELDSTAD';$('#yard-title').textContent='De Bouwstad';cityEntry.remove();$('#reset').disabled=true;$('#reset').hidden=true;
   $('#class-yard-tools').hidden=false;$('#class-yard-tools > a').remove();$('#class-yard-share').remove();
   $('#class-yard-feedback').textContent='De Bouwstad · 3.000 onderdelen in 25 vakken. Kies een vak en klik op Loop in dit vak. Je eigen erf blijft ongewijzigd.';
   if(railVehicles.size){
    const station=button('Loop naar het Parkspoor-station',()=>enterWalkMode(false,false,true));
    station.id='bouwstad-station';station.className='ss-button ss-button-primary';$('#class-yard-tools').append(station);
    $('#class-yard-feedback').textContent+=' Bij het station kun je meerijden achter de stoomloc.';
   }
   setStatus('De Bouwstad is geladen. Dit is een bezoek; er wordt niets aan jouw erf opgeslagen.');
  }
  if(smallShowcase){
   $('#back-link').href='/';$('#back-link').textContent='← Terug naar start';
   $('#class-yard-tools').hidden=false;$('#class-yard-tools > a').hidden=true;$('#class-yard-share').hidden=true;
   $('#class-yard-feedback').textContent='De Kleine Weide · loop langs de konijnen, cavia’s en muizen. Druk op E bij een gaaspoort.';
  }
  function arriveAtErf(){
   if(!arriving||!gateObject)return;
   arriving=false;history.replaceState(null,'',location.pathname+location.search);
   enterWalkMode(false,true);
  }
  if(gatePicker?.dialog.open)gatePicker.dialog.addEventListener('close',arriveAtErf,{once:true});else arriveAtErf();
  requestAnimationFrame(drawLoop);
}

boot().catch(error => {
  setStatus(`Mijn erf kon niet laden: ${error.message}`);
});
