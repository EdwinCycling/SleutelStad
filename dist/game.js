import {CITY_PORTAL,mountPortalTravel,renderErfpoortFrame} from './erfpoort.js';
import {COMO_ANCHORS,COMO_SURFACES,COMO_GATES,COMO_GATE_IDS,COMO_SHOPS,comoHeight,comoAllows,inComoDistrict} from './como-layout.js';
import {COMO_TASKS,canDoComo,creditComo} from './como-quests.js';
import {parisHeight,atelierContains,PARIS_ATELIERS,PARIS_EXTENT} from './paris-layout.js';
import {PARKLUS_QUEST,parkProgress,parkCaption,parkVisible,useParkAction} from './parklus-quest.js';
import {inWaterlintHome,atWaterlintThreshold} from './waterlint-homes.js';
import {WATERLINT_CHEST,waterlintTargets,useWaterlintFind} from './waterlint-hunt.js';
import {schoolPlaceLabel,cityPlaceWaiting,LETTERPERS_KEY} from './school/city-places.js';
import {factoryRouteActions,useFactoryRoute} from './factory-route.js';
import {alleyQuestion,noteOtherCityQuestion,useAlleyFind} from './city-find-alleys.js';
import {sideStreetTheft} from './city-adventure-streets.js';
import {seedFarmProfile,FARM_PLAYER} from './steenwerf-boerderij.js';
import {catalog} from './catalogus-data.js';
import {SHOP_APPROACH} from './neighborhood-frontage.js';
import {MARKET_CASES,foundMapKey,marketNext,mapDoorStatus} from './city-expedition.js';
import {cityMapMarkup} from './city-world-map.js';
import {canalGetChunk} from './canal-layout.js';
import {chooseCityPosition} from './city-resume.js';
import {
  STORAGE_KEY as WERF_KEY, restoreState as restoreWerfState,
  buyPart, awardCityQuest, CITY_QUEST_REWARD, cityShopParts, grantLocalTestDukaten, cityShopUnlocked, LOCAL_TEST_DUKATEN
} from './steenwerf-core.js';
import {cityAllowsPoint,cityDistrict,TRAMREMISE,TRAM_SURFACES,ARRIVAL_SURFACES} from './neighborhood-transition.js';
import {makeWorld} from './world.js';
import {PHONE_HUNT,fromPhoneHunt,phoneHuntStep,phoneHuntTarget} from './city-phone-hunt.js';
import {advancePatrol,advanceShortChase,boxAtNPC,makePatrol,makeShortChase,npcClearSegment,npcGroundHeight} from './npc-navigation.js';
import {allowTestGateSetting,GATE_TEST_KEY,testGateApproach,testGateIsPassable} from './city-test-gates.js';
import {CITY_ADDRESSES,pickAddress,doorBlocks,assigned,solveAddress} from './city-addresses.js';
import { RADAR_POST, isRoundObstacle } from './neighborhood-fixtures.js';
import {createFrameMeter} from './stad-perf.js';
import {createLocalTestProfiles,restoreProfileWallet} from './ui/test-profiles.js';
import {streetLesson, stations, routeStops} from './lessons.js';
import {showJoin,showTeacher,esc} from './teacher.js';
import {screens,frameScreen} from './screen-view.js';
import {fresh,answer,earn,theft,recover,unlock} from './rules.js';
import {createActiveClock,mountMyCity,partCard,readRouteProgress,writeRouteProgress,clearRouteProgress,loadRouteSave,saveRouteGame,hasResumableProgress} from './ui/mijn-stad.js';
import {shouldNudgeCityShop,streetShopNudge,canOpenDevPrototypes,shouldStartAtYard,shopAdvice,shopkeeperFor} from './route-guidance.js';
import {connectGamepad,driveGamepadMenu,menuControls,menuStep} from './ui/gamepad.js';
const $=id=>document.getElementById(id);
const schoolMode=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).get('school')==='1';
let schoolPlay=null,schoolTimerSample=null;
const schoolTime=$('school-time'),schoolTimeText=$('school-time-left');
function tickSchoolTime(){
 if(!schoolTimerSample||!schoolTimeText)return;
 const left=Math.max(0,Math.ceil((schoolTimerSample.remaining-(performance.now()-schoolTimerSample.sampledAt))/1000));
 const display=left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Tijd voorbij';
 if(schoolTimeText.textContent!==display)schoolTimeText.textContent=display;
}
const factoryProgress=()=>schoolMode?schoolPlay:state;
async function checkSchool(){
 const r=await fetch('/school/api/view',{cache:'no-store'});
 const v=await r.json();
 if(!r.ok||v.person?.role!=='student'||!['playing','complete'].includes(v.play?.status)){location.replace('/school/mijn-school.html');return false;}
 schoolPlay=v.play;
 schoolTimerSample=schoolPlay.status==='playing'&&schoolPlay.deadlineAt?{remaining:Math.max(0,schoolPlay.endsAt-schoolPlay.serverNow),sampledAt:performance.now()}:null;
 if(schoolTime)schoolTime.hidden=!schoolTimerSample;
 tickSchoolTime();
 return true;
}
function schoolTask(place){
 if(!schoolPlaceLabel(place))return;
 if(schoolPlay?.status==='complete'){showToast('Je hebt alle vragen van deze les beantwoord.');return;}
 if(cityPlaceWaiting(schoolPlay?.cityVisits,place)){showToast('Kom later terug voor een nieuwe vraag.');return;}
 if(!schoolPlay?.questions?.length){showToast('Hier wacht nu geen opdracht.');return;}
 change('school-task');
 const card=$('card');
 card.innerHTML='<a href="/school/mijn-school.html">Terug naar mijn school</a><button type="button" id="school-close">Verder in de stad</button><iframe title="Opdracht van je school" id="school-task-frame"></iframe>';
 const frame=card.querySelector('iframe');
 frame.addEventListener('load',()=>{
  const inner=frame.contentDocument;
  if(!inner?.head)return;
  cityPad.watch(frame.contentWindow);
  inner.documentElement.dataset.input=cityPad.mode;
  const css=inner.createElement('link');css.rel='stylesheet';css.href='/ui/gamepad.css';inner.head.append(css);
 });
 frame.src='/school/mijn-school.html?plek='+encodeURIComponent(place);
 frame.style.cssText='display:block;width:100%;height:min(64vh,560px);border:0;border-radius:16px;background:#fff';
 $('school-close').onclick=()=>{change('play');void updateSchool();};
}
async function updateSchool(){
 try{if(await checkSchool())sync();}
 catch{if(mode==='title')$('start-context').textContent='De schooldatabase is niet bereikbaar.';}
}
addEventListener('message',e=>{
 if(!schoolMode||mode!=='school-task'||e.origin!==location.origin||e.source!==$('school-task-frame')?.contentWindow||e.data!=='sleutelstad:terug')return;
 change('play');void updateSchool();
});

let w;
try{w=makeWorld($('world'));}catch(e){$('start').disabled=true;$('card').querySelector('.hint').textContent='Deze browser kan de 3D-wereld niet openen. Probeer Chrome of Edge met hardwareversnelling.';throw e;}

const spawn={x:-8.1,z:4.7,y:1.67,yaw:0,pitch:0}, input=new Set(), player={...spawn};
let cityPosition=null,positionChanged=false;
let currentDistrict='bibliotheekstraat',openAddresses=new Set(),openWaterlintHomes=new Set();
const localGateSetting=allowTestGateSetting(location.hostname);
let autoGates=false,temporaryGateOpen=false;
try{autoGates=localGateSetting&&sessionStorage.getItem(GATE_TEST_KEY)==='1';}catch{}
const gatePassable=()=>testGateIsPassable(state.open,temporaryGateOpen);

const marketDesk=canalGetChunk(1).quarter.objects.find(x=>x.id==='leestafel');
const marketStation={id:'market-desk',label:'leestafel op de Boekenmarkt',screen:'Boekenmarkt · leestafel',back:'Terug naar de Boekenmarkt'};
const worldMapDialog=$('city-world-map');
function openCityWorldMap(){
 if(mode!=='play'||worldMapDialog.open)return;
 input.clear();dragging=null;cityClock.setMenuOpen(true);
 $('city-world-map-body').innerHTML=cityMapMarkup(player,schoolMode?{...state,parklus:schoolPlay?.parklus}:state);
 worldMapDialog.showModal();
}
worldMapDialog.addEventListener('close',()=>{cityClock.setMenuOpen(false);input.clear();$('stage').focus({preventScroll:true});});
$('world-map-open').onclick=openCityWorldMap;
const landing=$('card').innerHTML;
let screenFrame;
let lesson=streetLesson, questions=lesson.questions, activeStation='pc';
const completed=new Set(), hintsSeen=new Set();
const todo=()=>routeStops(questions,completed,lesson.free), at=point=>todo().find(q=>q.station===point);
const nextText=()=>{const left=todo(), places=[...new Set(left.map(q=>q.station))];return places.length>1?'Kies een opdracht · '+places.map(x=>stations[x]).join(' / '):(stationsText[places[0]]??'Rond je opdracht af');};
const decide=point=>state.done?{action:'done'}:at(point)?{action:'open'}:todo().length?{action:'route',next:todo()[0].station}:{action:'done'};
let state=fresh(), mode='title', now=0, radarUntil=0, lastHUD=0, toastUntil=0, qStart=0, bonus=0, dragging=null, resumeMode='play', shopNudgePending=false;
const RETURN_KEY = 'sleutelstad:werf-return:v1';
const profiles=createLocalTestProfiles();
const volatile=new Map();
const storage=schoolMode?{getItem:k=>volatile.get(k)??null,setItem:(k,v)=>volatile.set(k,String(v)),removeItem:k=>volatile.delete(k)}:profiles.storage;
const tabStorage=schoolMode?storage:profiles.sessionStorage;
const testBudget=(state,host)=>canOpenDevPrototypes(location)&&grantLocalTestDukaten(state,host);
let wallet=schoolMode?restoreWerfState(null):restoreProfileWallet(profiles,{key:WERF_KEY,restore:restoreWerfState,grant:testBudget,hostname:location.hostname});
const cityStatus=()=>`${profiles.current?.name?profiles.current.name+' · ':''}${wallet.balance} dukaten · Mijn stad`;

function persistWallet(rollback) {
  try {
    storage.setItem(WERF_KEY, JSON.stringify(wallet));
    return true;
  } catch {
    wallet = restoreWerfState(JSON.parse(rollback));
    return false;
  }
}

if(!profiles.enabled){const beforeTestGrant=JSON.stringify(wallet);if(testBudget(wallet,location.hostname))persistWallet(beforeTestGrant);}

function claimCityReward() {
  try { wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY) || 'null')); } catch {}
  const before = JSON.stringify(wallet);
  if (!awardCityQuest(wallet)) return wallet.cityRewardDone ? 'already' : 'none';
  const saved = persistWallet(before);
  cityEntry.textContent = cityStatus();
  return saved ? 'earned' : 'storage-error';
}
const cityClock=createActiveClock({storage});
const cityEntry=document.createElement('button');
cityEntry.type='button';cityEntry.className='ss-button ss-button-primary ss-city-entry';cityEntry.textContent=cityStatus();
cityEntry.setAttribute('aria-label','Mijn stad: spullen, opdrachten en voortgang');
if(!schoolMode)document.querySelector('.metrics')?.append(cityEntry);

const parkOverview=()=>{
 const have=parkProgress(state.parklus);
 if(lesson!==streetLesson||(!have.length&&!w.canal.parkThings().length))return [];
 return PARKLUS_QUEST.filter(o=>o.key||o.schoolLabel).map(o=>({
  id:o.id,title:o.label,subject:'Speurtocht',level:o.kind==='mailbox'?2:1,station:'Parklus',
  done:have.includes(o.id),available:!o.key||have.includes(o.key),hintEnabled:false,reward:o.reward??0
 }));
};
const cityPanel=mountMyCity({clock:cityClock,profileEnabled:profiles.enabled,profileName:()=>profiles.current?.name||'',onSwitchProfile:()=>{cityClock.setPlaying(false);flushCityPosition();profiles.clear();mode='title';positionChanged=false;titleScreen();},onOpen:()=>{input.clear();dragging=null;},onClose:()=>{input.clear();dragging=null;},getSnapshot:()=>{
  try{wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY)||'null'));}catch{}
  const open=todo();const openIds=new Set(open.map(q=>q.id));
  return {wallet,assignments:questions.map(q=>({id:q.id,title:q.title,subject:q.subject,level:q.level,station:q.station,done:completed.has(q.id),available:openIds.has(q.id),next:open[0]?.station,hintEnabled:Boolean(lesson.hints&&q.hint),reward:q.level*10})).concat(lesson===streetLesson?CITY_ADDRESSES.map(a=>({...a.case,station:a.label+' · '+a.device,done:assigned(state,a.case),available:a.id==='office'||gatePassable(),hintEnabled:lesson.hints})):[]).concat(lesson===streetLesson?MARKET_CASES.map(q=>({...q,station:'Boekenmarkt · leestafel',done:assigned(state,q),available:state.open,hintEnabled:lesson.hints})):[]).concat(lesson===streetLesson&&state.phoneHunt?[{id:PHONE_HUNT.id,title:state.phoneHunt===2?PHONE_HUNT.title:'Breng de telefoon naar de boekenkraam',subject:'Speurtocht',level:1,station:'Boekenmarkt',done:state.phoneHunt===2,available:true,reward:PHONE_HUNT.reward}]:[]).concat(parkOverview()),time:cityClock.read()};
}});
cityEntry.addEventListener('click',()=>cityPanel.open());
window.addEventListener('storage',event=>{if(event.key===profiles.keyFor(WERF_KEY)){try{wallet=restoreWerfState(JSON.parse(event.newValue||'null'));}catch{}cityEntry.textContent=cityStatus();}});
const workshopDialog=$('werf-dialog');workshopDialog.classList.add('ss-shop-dialog');
const stopPositions={pc:[-8.1,-5.15],wall:[-9.78,-7.10],bus:[3.43,-6.2]};
const stationsText={pc:'Ga naar de pc in de bibliotheek',wall:'Zoek het wandscherm achter in de bibliotheek',bus:'Ga naar het bord bij de bushalte'};
const shortStops={pc:'de bibliotheek-pc',bus:'de bushalte',wall:'het wandscherm'};
const labels={wall:'Gebruik het wandscherm',bus:'Bekijk het haltebord',pc:'Ga zitten bij de pc',teacher:'Groet de leraar',gate:'Open de wijkpoort',stash:'Pak je sleutel terug',pole:'Scan de omgeving',werf:'Open De Bouwdoos',erfpoort:'Stap in de Erfpoort',districtSummary:'Bekijk je routeoverzicht'};
function showToast(t,seconds=4.4){$('toast').textContent=t;toastUntil=now+seconds;}
function scan(){radarUntil=now+4.6;}
function sync(){
 $('score').textContent=state.scoreKnown===false?'—':state.score;$('keys').textContent=state.keys+(foundMapKey(state)?1:0);$('keys').title=foundMapKey(state)?'Kaartsleutel op zak':'';$('errors').textContent=state.errors;
 $('objective').textContent=lesson===streetLesson&&state.phoneHunt===1?'Breng de telefoon naar de Boekenmarkt · gebruik de radar':gatePassable()?(player.x<w.canal.entryX?(w.canal.quarterAt(player.x,player.z)?w.canal.quarterAt(player.x,player.z).name+' · twee doorgangen terug naar de kade':'Verken de Lindengracht · terug via Wisselplein'):cityDistrict(player.z)==='tramremise'?(state.open?'Verken de Tramremise · routeoverzicht bij het eindpunt':'Verken de Tramremise · ga via Wisselplein naar de Lindengracht'):'Loop door naar de Tramremise'):state.stolen?'Haal je sleutel terug bij het bankje':state.done?'Gebruik je sleutel bij de wijkpoort':((state.step+1)+'/'+questions.length+' · '+nextText());
 if(schoolMode&&schoolPlay){
  $('score').textContent=schoolPlay.points;
  $('objective').textContent=schoolPlay.status==='complete'?'Les afgerond · Je kunt nog rondlopen':'Schoolles · Zoek een opdrachtplek in de stad';
 }
 if(inComoDistrict(player.x,player.z))$('objective').textContent='Como · Ontdek de kade of volg het bergpad';
 w.stash.visible=state.stolen;w.canal.setPhoneAvailable(lesson===streetLesson&&!state.phoneHunt);
}
// Internal viewpoints keep the scene, shaders and HUD identical to normal play.
const comoProof=localGateSetting?new URLSearchParams(location.search).get('como-controle'):null;
const comoProofs={
 kade:{x:1.75,z:56,yaw:3.02,pitch:.055},
 dorp:{x:4.15,z:58.3,yaw:-.14,pitch:.17},
 porta:{x:.5,z:14.3,yaw:3.08,pitch:.14},
 berg:{x:33.88,z:53.80,yaw:-2.00,pitch:.12},
 ruine:{x:35.10,z:77.95,yaw:-2.93,pitch:.24},
 proefhaven:{x:-11.35,z:61.5,yaw:3.0,pitch:0},proefsteiger:{x:-12.50,z:66.60,yaw:3.0,pitch:0},
 proefberg2:{x:28.2,z:59.61,yaw:1.9,pitch:0},proefberg3:{x:35.36,z:65.52,yaw:-1.9,pitch:0},
 proefberg4:{x:29.08,z:71.43,yaw:1.9,pitch:0},proefhof:{x:37,z:86.05,yaw:3.14,pitch:0}
};
function start(l=streetLesson){
 cityClock.activity();lesson=l;questions=l.questions;completed.clear();const routeSave=loadRouteSave(storage,lesson);for(const id of routeSave.completed)completed.add(id);shopNudgePending=shouldNudgeCityShop({streetRoute:l===streetLesson,rewardDone:wallet.cityRewardDone,completedCount:completed.size});hintsSeen.clear();
 $('routeTag').textContent=l===streetLesson?'01 / DE BIBLIOTHEEKSTRAAT':'GROEP '+l.group+' · CA. '+l.minutes+' MIN';
 openAddresses.clear();openWaterlintHomes.clear();temporaryGateOpen=false;state=routeSave.game?Object.assign(fresh(),routeSave.game):fresh();if(!routeSave.game)state.step=completed.size;if(!routeSave.game&&state.step===questions.length)earn(state,questions.length);if(routeSave.legacy)state.scoreKnown=false;bonus=routeSave.game?routeSave.bonus||0:0;restoreCityPosition(routeSave);if(routeSave.legacy)saveLessonState();input.clear();currentDistrict='bibliotheekstraat';
 if(comoProof&&Object.hasOwn(comoProofs,comoProof)&&!schoolMode)Object.assign(player,comoProofs[comoProof]);
 sync();change('play');scan();
 if(cityPosition)gameplay(0,false);
 if(!cityPosition||state.phoneHunt===1)showToast(lesson===streetLesson&&state.phoneHunt===1?PHONE_HUNT.clue:nextText()+'.',state.phoneHunt===1?12:4.4);
}
function restoreCityPosition(saved) {
 Object.assign(player,spawn);cityPosition=null;positionChanged=false;
 const mark=lesson===streetLesson?chooseCityPosition(saved?.position):null;
 if(!mark)return;
 w.canal.update(mark.x,state.open===true);
 cityPosition=chooseCityPosition(mark,permanentWalk);
 if(cityPosition)Object.assign(player,cityPosition);
 else w.canal.update(player.x,state.open===true);
}
function permanentWalk(x,z){return canWalk(x,z,state.open===true,false);}
function rememberCityPosition(){
 if(lesson!==streetLesson)return;
 const mark=chooseCityPosition(player);
 if(!mark||Object.keys(mark).every(k=>mark[k]===cityPosition?.[k])||!permanentWalk(mark.x,mark.z))return;
 if(!cityPosition&&Object.keys(mark).every(k=>mark[k]===spawn[k]))return;
 cityPosition=mark;positionChanged=true;
}
function saveLessonState(){
 const saved=saveRouteGame(storage,lesson,completed,state,bonus,cityPosition);
 if(saved)positionChanged=false;
 return saved;
}
function flushCityPosition(){
 if(!['play','pause','pc','puzzle','finish'].includes(mode))return;
 rememberCityPosition();
 if(positionChanged)saveLessonState();
}
addEventListener('pagehide',flushCityPosition);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushCityPosition();});

function change(m){
 if(mode==='school-task'&&m!=='school-task')$('school-task-frame')?.remove();
 mode=m;input.clear();dragging=null;
 const panel=$('panel');
 panel.dataset.mode=m;
 panel.classList.toggle('screen-mode',m==='pc');panel.classList.remove('screen-compact');
 if(m==='pc'){panel.dataset.station=activeStation;fitScreen();}
 else delete panel.dataset.station;
 const play=mode==='play';for(const id of ['hud','aim','bar'])$(id).hidden=!play;
 $('touch').hidden=!play||!matchMedia('(pointer:coarse)').matches;
 $('panel').hidden=play;$('use').hidden=true;$('radar').hidden=true;if(play)$('stage').focus({preventScroll:true});
 if(!play){$('toast').textContent='';toastUntil=0;}
}
function pause(){
 if(!['pause','play'].includes(mode))return;
 if(mode==='pause'){change(resumeMode);return;}
 resumeMode='play';change('pause');
 $('card').innerHTML='<div class="eyebrow">PAUZE</div><h2>Even stilstaan.</h2><p id="pause-controls">WASD om te lopen. Pijltjes of slepen om te kijken. E om iets te gebruiken, R voor de radar.</p><div class="line"><button class="primary" id="resume">Verder spelen</button></div>';
 $('resume').onclick=()=>change('play');$('resume').focus();
}
const dist=(x,z)=>Math.hypot(player.x-x,player.z-z);
const publicGround=[...ARRIVAL_SURFACES,...TRAM_SURFACES];
const patrols=[
 {node:w.thief,chase:makeShortChase(),course:makePatrol([[.68,-9.22],[1.76,-10.28],[1.16,-12.1],[-.64,-13.1],[-1.27,-10.64]],1.37)},
 ...w.residents.filter(r=>!r.seated).map(r=>({node:r.node,course:makePatrol(r.path,r.speed),resident:r}))
];
const residentsById=new Map(w.residents.map(r=>['bewoner:'+r.id,r]));
const getResident=id=>residentsById.get(id)??w.como.people.find(r=>r.id===id)??(typeof id==='string'&&id.startsWith('bewoner:')?w.canal.residents().find(r=>'bewoner:'+r.id===id):null);
function npcFixedOverlap(x,z){
 return w.walls.some(b=>boxAtNPC(x,z,b))||w.roundObstacles.some(o=>isRoundObstacle(x,z,o,.26));
}
const observePeople=localGateSetting&&new URLSearchParams(location.search).get('testpersonen')==='1';
function moveCityPeople(dt){
 for(const {node,course,resident,chase} of patrols){
  const walkable=(x,z)=>{
   if(!cityAllowsPoint(x,z,resident?.id==='sam'||gatePassable()))return false;
   if(npcFixedOverlap(x,z)||CITY_ADDRESSES.some(a=>doorBlocks(a.door,x,z,openAddresses.has(a.id))))return false;
   if(patrols.some(a=>a.node!==node&&Math.hypot(x-a.node.position.x,z-a.node.position.z)<.55))return false;
   if(Math.hypot(x-player.x,z-player.z)<.50)return false;
   return true;
  };
  const step=chase?advanceShortChase(chase,course,dt,player,walkable,!state.hit):
   advancePatrol(course,resident?.pauseUntil>now?0:dt,walkable);
  node.position.set(step.x,npcGroundHeight(step.x,step.z,publicGround),step.z);
  if(step.speed){
   const angle=Math.atan2(step.dx,step.dz),delta=angle-node.rotation.y;
   node.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*11);
  }
  node.userData.actor.update(dt,{distance:dist(step.x,step.z),speed:step.speed});
  for(let i=0;i<2;i++)node.userData.legs[i].rotation.x=step.speed?Math.sin(now*6)*.30*(i?1:-1):0;
 }
 for(const r of w.residents)if(r.seated&&r.node.visible){
  const pos=r.node.position;r.node.userData.actor.update(dt,{distance:dist(pos.x,pos.z)});
  if(observePeople)$('world').dataset.zitProef=JSON.stringify({x:pos.x,y:pos.y,z:pos.z,yaw:r.node.rotation.y,visibility:r.node.visible});
 }
 const quay=w.canal.residents();
 for(const r of quay){
  const pos=r.node.position;r.node.userData.actor.update(dt,{distance:dist(pos.x,pos.z)});
 }
 if(observePeople)$('world').dataset.kadeProef=JSON.stringify(quay.map(r=>({
  id:r.id,x:r.node.position.x,y:r.node.position.y,z:r.node.position.z,yaw:r.node.rotation.y,motion:r.node.userData.actor.motion
 })));
 if(observePeople)$('world').dataset.npcProef=JSON.stringify(patrols.map(({node,resident,chase})=>{
  const {x,y,z}=node.position;
  return {id:resident?.id??'dief',x,y,z,ground:npcGroundHeight(x,z,publicGround),overlap:npcFixedOverlap(x,z),phase:chase?.phase};
 }));
}
const getAlleyTarget=id=>typeof id==='string'&&id.startsWith('steegvondst-')?w.canal.alleyTargets(state).find(s=>s.id===id):null;
function interactAlleyFind(target,answer){
 const {mission,key}=target,old=state.alleyFinds,oldProgress=state.alleyProgress,score=state.score;
 const q=alleyQuestion(state,mission);
 const result=useAlleyFind(state,mission,key,answer);
 if(result==='unavailable')return;
 if(result==='waiting'){
  change('puzzle');
  $('card').innerHTML=screenHeader(mission.name,'Nog even op pad')+'<div class="screen-content"><h2>Hier heb je al een vraag gedaan</h2>'+
   '<p role="status">Kom later terug voor een nieuwe vraag.</p><div class="line"><button class="primary" id="alley-back">Verder zoeken</button></div></div>';
  $('leave').onclick=closePrompt;$('alley-back').onclick=closePrompt;$('alley-back').focus();return;
 }
 if(result==='wrong-answer'){
  $('alley-feedback').textContent='Nog niet goed. Kijk nog eens en probeer opnieuw.';
  const miss=$('card').querySelector('[data-alley-answer="'+answer+'"]');
  if(miss)miss.disabled=true;
  $('card').querySelector('[data-alley-answer]:not(:disabled)')?.focus();return;
 }
 if(result==='quiz'){
  change('puzzle');
  $('card').innerHTML=screenHeader(mission.name,'Leervraag')+'<div class="screen-content"><div class="badge">'+esc(q.subject)+
   ' · Niveau '+q.level+'/3 · '+mission.reward+' B-punten</div><h2>'+esc(q.prompt)+'</h2><div class="answers">'+
   q.answers.map((a,i)=>'<button data-alley-answer="'+i+'">'+esc(a)+'</button>').join('')+
   '</div><p role="status" id="alley-feedback"></p></div>';
  $('leave').onclick=closePrompt;
  $('card').querySelectorAll('[data-alley-answer]').forEach((button,i)=>{button.onclick=()=>interactAlleyFind(target,i);});
  $('card').querySelector('[data-alley-answer]')?.focus();return;
 }
 if(result!=='wrong'&&!saveLessonState()){
  state.score=score;if(old)state.alleyFinds=old;else delete state.alleyFinds;
  if(oldProgress)state.alleyProgress=oldProgress;else delete state.alleyProgress;
  showToast('Opslaan lukt niet. Probeer opnieuw.');return;
 }
 sync();scan();change('puzzle');
 const title=result==='picked'?'Gevonden: '+mission.item:result==='wrong'?'Kijk nog eens naar je aanwijzing':mission.item+' · gelukt!';
 const steps=result==='picked'?mission.verb+' bij de juiste plek: '+mission.labels.join(' of ')+'. Op de juiste plek krijg je een leervraag.':result==='wrong'?
  'Je houdt het voorwerp. Probeer de andere plek.':'Je verdient '+mission.reward+' B-punten.';
 $('card').innerHTML=screenHeader(mission.name,'Vondst in de steeg')+'<div class="screen-content"><h2>'+esc(title)+'</h2>'+
  (result==='solved'?'':'<p><strong>Aanwijzing:</strong> '+esc(mission.clue)+'</p>')+
  '<p>'+esc(steps)+'</p>'+(result==='solved'?'<p><strong>Zo zit het:</strong> '+esc(q.explanation)+'</p>':'')+'<div class="line"><button class="primary" id="alley-back">Terug naar de steeg</button></div></div>';
 $('leave').onclick=closePrompt;$('alley-back').onclick=closePrompt;$('alley-back').focus();
}
const getStreetStation=id=>typeof id==='string'&&id.startsWith('straat-')?w.canal.stations().find(s=>s.id===id):null;
function findFactoryAction(id){
 for(const f of w.canal.factories()){
  const action=factoryRouteActions(f.route,factoryProgress()).find(a=>a.id===id);
  if(action)return {f,action};
 }
}
function getWaterlintHomeDoor(id){
 return typeof id==='string'&&id.startsWith('deur-waterlint-')?w.canal.waterlintHomes().find(h=>h.door.id===id):null;
}
function stationReachable(station){
 if(station.atelier)return atelierContains(PARIS_ATELIERS.find(b=>b.id===station.atelier),player.x,player.z);
 const home=w.canal.waterlintHomes().find(h=>h.station===station);
 if(home)return inWaterlintHome(home,player.x,player.z);

 const f=w.canal.factories().find(p=>p.station===station||p.route?.stations.includes(station));
 if(!f)return true;
 return player.x>f.left&&player.x<f.right&&player.z>f.front&&player.z<f.back&&
  ![...(f.route?.walls??[]).map(b=>b.z)].some(z=>(player.z-z)*(station.z-z)<0);
}
const waterlintObjects=()=>w.canal.waterlintActive()?waterlintTargets(state,schoolMode):[];
const getWaterlintObject=id=>typeof id==='string'&&id.startsWith('waterlint-')?waterlintObjects().find(o=>o.id===id):null;
function interactWaterlint(id,answer){
 const before=state.waterlint,score=state.score,result=useWaterlintFind(state,id,answer,profiles.current?.name);

 if(!result)return;
 if(result.kind==='locked'){showToast('De brugwachterskist zit op slot. Zoek in de wijk naar een koperen sleutel.',8);return;}
 if(result.kind==='wrong'){
  const option=$('card').querySelector('[data-waterlint-answer="'+answer+'"]');
  if(option)option.disabled=true;
  $('waterlint-feedback').textContent='Nog niet. Reken eerst de volle zakjes uit.';
  $('card').querySelector('[data-waterlint-answer]:not(:disabled)')?.focus();return;
 }
 if(result.kind==='quiz'){
  change('puzzle');
  const q=result.question;
  $('card').innerHTML=screenHeader('Waterlint','Opdracht')+'<div class="screen-content"><h2>De brugwachterskist</h2><p>'+esc(q.prompt)+
   '</p><div class="answers">'+q.answers.map((a,i)=>'<button data-waterlint-answer="'+i+'">'+a+'</button>').join('')+
   '</div><p role="status" id="waterlint-feedback"></p></div>';
  $('leave').onclick=closePrompt;
  $('card').querySelectorAll('[data-waterlint-answer]').forEach((el,i)=>el.onclick=()=>interactWaterlint(id,i));
  $('card').querySelector('[data-waterlint-answer]')?.focus();return;
 }
 if(!saveLessonState()){
  if(before)state.waterlint=before;else delete state.waterlint;
  state.score=score;showToast('Opslaan lukt niet. Probeer opnieuw.');return;
 }
 sync();w.canal.syncWaterlint(state,false);
 change('puzzle');
 $('card').innerHTML=screenHeader('Waterlint','Vondst')+'<div class="screen-content"><h2>'+
  esc(result.kind==='open'?'De penning van de brugwachter':result.found.label)+'</h2><p>'+
  esc(result.kind==='open'?'Je hebt de kist geopend en de buurtpenning gevonden. +'+result.found.reward+' B-punten.':result.found.clue)+
  '</p><div class="line"><button class="primary" id="waterlint-back">Terug naar de wijk</button></div></div>';
 $('leave').onclick=closePrompt;$('waterlint-back').onclick=closePrompt;$('waterlint-back').focus();
}
const parkObjects=()=>w.canal.parkThings().filter(o=>parkVisible(o,factoryProgress()?.parklus,schoolMode));
const getParkObject=id=>typeof id==='string'&&id.startsWith('parklus-')?parkObjects().find(o=>o.id===id):null;
function parkCard(title,message){
 change('puzzle');
 $('card').innerHTML=screenHeader('Parklus','Vondst')+'<div class="screen-content"><h2>'+esc(title)+'</h2><p>'+esc(message)+
  '</p><div class="line"><button class="primary" id="park-back">Verder in het park</button></div></div>';
 $('leave').onclick=closePrompt;$('park-back').onclick=closePrompt;$('park-back').focus();
}
function interactPark(object,answer){
 const before=state.parklus,score=state.score;
 const result=useParkAction(before,object.id,{answer,seed:profiles.current?.name});
 if(!result)return;
 if(result.kind==='locked'){
  showToast('Dit hek zit op slot. '+object.fallback,8);return;
 }
 if(result.kind==='wrong'){
  const option=$('card').querySelector('[data-park-answer="'+answer+'"]');
  if(option)option.disabled=true;
  $('park-feedback').textContent='Nog niet. Bekijk de aanwijzing nog eens.';
  $('card').querySelector('[data-park-answer]:not(:disabled)')?.focus();return;
 }
 if(result.kind==='quiz'){
  change('puzzle');
  const q=result.q;
  $('card').innerHTML=screenHeader(object.label,'Opdracht')+'<div class="screen-content"><h2>'+esc(q.title)+'</h2><p>'+esc(q.prompt)+
   '</p><div class="answers">'+q.answers.map((a,i)=>'<button data-park-answer="'+i+'">'+esc(a)+'</button>').join('')+
   '</div><p role="status" id="park-feedback"></p></div>';
  $('leave').onclick=closePrompt;$('card').querySelectorAll('[data-park-answer]').forEach((el,i)=>el.onclick=()=>interactPark(object,i));
  $('card').querySelector('[data-park-answer]')?.focus();return;
 }
 state.parklus=result.next;
 if(result.kind==='correct')state.score+=object.reward;
 if(!saveLessonState()){
  state.score=score;if(before)state.parklus=before;else delete state.parklus;
  showToast('Opslaan lukt niet. Probeer opnieuw.');return;
 }
 sync();w.canal.syncParkQuest(state.parklus,false);
 if(result.kind==='opened'){showToast(object.label+' open. Je kunt erdoor.',6);return;}
 if(result.kind==='correct'){parkCard(object.kind==='mailbox'?'Zilveren sleutel gevonden':'Kompasproef gelukt',result.q.explanation+' +'+object.reward+' B-punten.');return;}
 parkCard(object.label,object.clue);
}
let schoolParkBusy=false;
async function interactSchoolPark(object){
 if(object.schoolLabel){schoolTask(object.id);return;}
 if(schoolParkBusy)return;
 const result=useParkAction(schoolPlay?.parklus,object.id,{school:true});
 if(!result)return;
 if(result.kind==='locked'){showToast('Dit hek zit op slot. '+object.fallback,8);return;}
 schoolParkBusy=true;
 try{
  const response=await fetch('/school/api/park-action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:object.id})});
  const payload=await response.json();
  if(!response.ok){showToast(payload.error);return;}
  schoolPlay=payload.play;w.canal.syncParkQuest(schoolPlay.parklus,true);
  showToast(result.kind==='opened'?object.label+' open. Je kunt erdoor.':object.clue,9);
 }catch{showToast('De schoolserver is niet bereikbaar. Probeer opnieuw.');}
 finally{schoolParkBusy=false;}
}
const branches=()=>[w.tramBranch,...w.canal.shops()].filter(Boolean);
const branchById=id=>branches().find(shop=>shop.id===id);
const comoProgress=()=>schoolMode?schoolPlay?.como??{}:wallet.como??{};
const comoShop=w.como.comoBranch;
const comoSpots=[
 ['boothuis',-11.35,61.92],
 ['steiger',-12.5,66.55],
 ...COMO_GATES.map(g=>[g.id,g.x-g.dx*.6,g.z-g.dz*.6]),
 ['ruine',37,86.05]
];
function openComoTask(id){
 const progress=comoProgress();
 if(!canDoComo(progress,id)){showToast(progress[id]?'Deze opdracht is af.':'Dit stuk is nog op slot.');return;}
 if(schoolMode){
  if(id!=='ruine'&&id!=='steiger'){schoolTask(id==='boothuis'?'como-haven-vraag':id);return;}
 }
 const source=lesson===streetLesson||['ruine','steiger'].includes(id)?COMO_TASKS[id]:
  lesson.questions[(['boothuis',...COMO_GATE_IDS].indexOf(id)+lesson.questions.length)%lesson.questions.length];
 if(!source?.answers?.length){showToast('Er staat geen vraag klaar voor deze plek.');return;}
 change('puzzle');
 const title=COMO_TASKS[id].subject==='Speurpuzzel'?'Bekijk de aanwijzingen':id==='boothuis'?'Havenbord':'Monte del Campanile · Bocht '+(COMO_GATE_IDS.indexOf(id)+1);
 $('card').innerHTML=screenHeader('Como',title)+'<div class="screen-content"><h2>'+esc(source.title)+'</h2><div class="answers">'+source.answers.map((a,i)=>'<button data-como="'+i+'">'+esc(a)+'</button>').join('')+'</div><p role="status" id="como-feedback"></p><button id="como-back">Ga terug</button></div>';
 $('leave').onclick=closePrompt;$('como-back').onclick=closePrompt;
 let pending=false;
 $('card').querySelectorAll('[data-como]').forEach((el,i)=>el.onclick=async()=>{
  if(pending)return;
  if(schoolMode){
   pending=true;
   try{
    const response=await fetch('/school/api/como-puzzle',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,choice:i})});
    const result=await response.json();
    if(mode!=='puzzle'||!el.isConnected)return;
    if(!response.ok){$('como-feedback').textContent=result.error||'De opdracht is nu niet beschikbaar.';return;}
    if(!result.correct){$('como-feedback').textContent=result.feedback;el.disabled=true;return;}
    schoolPlay=result.play;closePrompt();sync();scan();
    showToast('Puzzel opgelost! +'+result.earned+' dukaten.');
   }catch{if(mode==='puzzle'&&el.isConnected)$('como-feedback').textContent='De schoolserver is niet bereikbaar. Probeer opnieuw.';}
   finally{pending=false;}
   return;
  }
  if(i!==source.correct){$('como-feedback').textContent='Niet goed. Het hek blijft dicht. Probeer het nog een keer.';el.disabled=true;return;}
  try{wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY)||'null'));}catch{}
  const before=JSON.stringify(wallet);
  if(!canDoComo(wallet.como??{},id)){closePrompt();return;}
  const earned=creditComo(wallet,id);
  if(!persistWallet(before)){$('como-feedback').textContent='Opslaan lukt niet. Probeer opnieuw.';return;}
  cityEntry.textContent=cityStatus();closePrompt();sync();scan();
  const result=id===COMO_GATE_IDS.at(-1)?'Ruïnesleutel verdiend!':id==='boothuis'?'Boothuissleutel verdiend!':id==='ruine'||id==='steiger'?'Puzzel opgelost!':'Het berghek gaat open!';
  showToast(result+(earned?' +'+earned+' dukaten.':''));
 });
 $('card').querySelector('[data-como]')?.focus();
}
function target(){
 const local=pickAddress(player.x,player.z,lesson===streetLesson,state);
 if(local)return local;
 const zones=[['pc',...stopPositions.pc,1.58],['wall',...stopPositions.wall,1.26],['bus',...stopPositions.bus,1.55],['teacher',-10,-2.75,1.55],['gate',0,-18.05,3],['pole',RADAR_POST.x,RADAR_POST.z,1.4],['werf',SHOP_APPROACH.x,SHOP_APPROACH.z,1.65]];
 if(!schoolMode)zones.push(['erfpoort',CITY_PORTAL.x,CITY_PORTAL.z,1.10]);
 if(inComoDistrict(player.x,player.z)){
  for(const r of w.como.people)zones.push([r.id,r.node.position.x,r.node.position.z,1.42]);
  for(const [id,x,z] of comoSpots) if(!comoProgress()[id])zones.push([id,x,z,id==='boothuis'?1.5:1.55]);
  for(const shop of COMO_SHOPS)if((shop.id!==comoShop.id||!schoolMode)&&(player.x-shop.doorX)*shop.inward>.64)zones.push([shop.id,shop.counterX,shop.z,1.21]);
 }
 for(const [id,r] of residentsById)if(r.node.visible&&(r.id!=='sam'||gatePassable()))zones.push([id,r.node.position.x,r.node.position.z,r.seated?1.64:1.48]);
 for(const r of w.canal.residents())zones.push(['bewoner:'+r.id,r.node.position.x,r.node.position.z,1.64]);
 if(lesson===streetLesson){
  if(!schoolMode)for(const s of branches())zones.push([s.id,s.x,s.z,1.22]);
  for(const o of parkObjects())zones.push([o.id,o.x,o.z,o.kind==='gate'?1.56:1.04]);
  for(const h of w.canal.waterlintHomes())zones.push([h.door.id,h.door.x,h.door.z,.90]);
  for(const o of waterlintObjects())zones.push([o.id,o.x,o.z,1.02]);
  for(const a of w.canal.alleyTargets(state))if(!schoolMode||a.key==='item')zones.push([a.id,a.x,a.z,1.42]);
  for(const station of w.canal.stations())if(stationReachable(station))zones.push([station.id,station.x,station.z,1.53]);
  for(const f of w.canal.factories())for(const a of factoryRouteActions(f.route,factoryProgress())){
   if(a===f.route.key&&player.z<f.route.walls[0].z)continue;
   zones.push([a.id,a.x,a.z,a===f.route.key?1.06:1.55]);
  }
  const anchors=fromPhoneHunt();
  if(!state.phoneHunt&&w.canal.phoneReady())zones.push(['telefoon',anchors.phone.x,anchors.phone.z,1.79]);
  if(marketDesk&&w.canal.loaded().includes(1))zones.push(['market-case',marketDesk.x,marketDesk.z,1.60]);
  if(state.phoneHunt===1)zones.push(['boekenkraam',anchors.stall.x,anchors.stall.z,1.82]);
 }
 if(state.open)zones.push(['districtSummary',TRAMREMISE.summaryX,TRAMREMISE.summaryZ,1.55]);
 if(state.stolen)zones.unshift(['stash',3.85,-10,1.65]);
 return zones.filter(([k,x,z,d])=>dist(x,z)<d&&(k!=='gate'||(!gatePassable()&&player.z>-19))).sort((a,b)=>dist(a[1],a[2])-dist(b[1],b[2]))[0]?.[0];
}
let schoolFactoryBusy=false;
async function schoolFactoryAction(id){
 if(schoolFactoryBusy)return;
 if(id!==LETTERPERS_KEY&&schoolPlay?.letterpers!=='key'){
  showToast('Archief op slot. Kijk bij de oude computer in de werkplaats.',8);return;
 }
 schoolFactoryBusy=true;
 try{
  const r=await fetch('/school/api/factory-action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});
  const payload=await r.json();
  if(!r.ok){showToast(payload.error);return;}
  schoolPlay=payload.play;w.canal.syncFactories(schoolPlay);scan();
  showToast(id===LETTERPERS_KEY?'Archiefsleutel gevonden! Die past op de deur met het bord Archief.':'Het archief is open.');
 }catch{showToast('De schoolserver is niet bereikbaar. Probeer opnieuw.');}
 finally{schoolFactoryBusy=false;}
}
function use(){
 if(mode!=='play')return;
 const selected=target();
 if(selected===comoShop.id){openWorkshop(comoShop);return;}
 if(selected==='como-alimentari'){parkCard('Alimentari','Op de toonbank staan olijfolie en citroenen uit de streek. Loop voor het uitzicht op het meer naar Piazza Cavour.');return;}
 if(selected==='como-libreria'){parkCard('Libreria','Een oud reisboek vertelt over het slingerpad naar Monte del Campanile. De route begint achter De Bouwdoos.');return;}
 if(typeof selected==='string'&&Object.hasOwn(COMO_TASKS,selected)){openComoTask(selected);return;}
 const branch=!schoolMode&&branchById(selected);
 if(branch){openWorkshop(branch);return;}
 const trail=getParkObject(selected);
 if(trail){if(schoolMode)void interactSchoolPark(trail);else interactPark(trail);return;}
 const home=getWaterlintHomeDoor(selected);
 if(home){
  if(openWaterlintHomes.has(home.id)){
   if(atWaterlintThreshold(home,player.x,player.z)){showToast('Stap even uit de deuropening.');return;}
   openWaterlintHomes.delete(home.id);
  }else openWaterlintHomes.add(home.id);
  w.canal.syncHomeDoors(openWaterlintHomes);return;
 }
 if(schoolMode){
  if(selected?.address&&selected.action==='door'){
   const a=selected.address;
   if(openAddresses.has(a.id)&&doorBlocks(a.door,player.x,player.z,false)){showToast('Stap even uit de deuropening.');return;}
   if(openAddresses.has(a.id))openAddresses.delete(a.id);else openAddresses.add(a.id);return;
  }
  const station=selected?.address?.id||(selected==='market-case'?'market':selected);
  const factory=findFactoryAction(selected);
  if(factory){void schoolFactoryAction(factory.action.id);return;}
  if(schoolPlaceLabel(station))schoolTask(station);
  else if(station==='pole')scan();
  return;
 }
 if(getWaterlintObject(selected)){interactWaterlint(selected);return;}
 const alley=getAlleyTarget(selected);if(alley){interactAlleyFind(alley);return;}
 const factory=findFactoryAction(selected);
 if(factory){
  const before=state.letterpers,result=useFactoryRoute(factory.f.route,state,selected);
  if(result==='locked'){showToast('Archief op slot. Kijk bij de oude computer in de werkplaats.',8);return;}
  if(!saveLessonState()){
   if(before)state.letterpers=before;else delete state.letterpers;
   showToast('Opslaan lukt niet. Probeer opnieuw.');return;
  }
  w.canal.syncFactories(factoryProgress());scan();
  showToast(result==='key'?'Archiefsleutel gevonden! Die past op de deur met het bord Archief.':'Het archief is open. Zoek het boek op de tafel.',8);
  return;
 }
 const station=getStreetStation(selected);
 if(station?.schoolOnly){
  if(w.canal.waterlintHomes().some(h=>h.station===station)){showToast('Hier verschijnt een opdracht als je in een schoolles speelt.');return;}
  openCityWorldMap();return;
 }
 if(station){if(assigned(state,station.case))showToast('Deze straatopdracht heb je al opgelost.');else {change('puzzle');openAddressCase(station);}return;}
 const resident=getResident(selected);
 if(resident){
  const n=resident.node;
  if(!resident.seated){n.rotation.y=Math.atan2(player.x-n.position.x,player.z-n.position.z);resident.pauseUntil=now+2.3;}
  n.userData.actor.greet();showToast((resident.id==='agent'?'Wijkagent':resident.name)+': '+resident.hint);return;
 }
 if(selected?.address){
  const {address,action}=selected;
  if(action==='door'){
   if(!mapDoorStatus(address,state)){showToast('Deze deur vraagt een kaartsleutel. Los beide opdrachten bij de leestafel op de Boekenmarkt op.',8);return;}
   if(openAddresses.has(address.id)&&doorBlocks(address.door,player.x,player.z,false)){showToast('Stap even uit de deuropening.');return;}
   if(openAddresses.has(address.id))openAddresses.delete(address.id);else openAddresses.add(address.id);
  }else if(action==='screen'){activeStation=address.id;change('pc');openAddressCase(address);}
  else showToast(address.id==='office'?'De bestelling van het Stadsatelier is al verstuurd.':address.id==='home'?'De tablet-opdracht is al voltooid.':'Deze kaartopdracht is al voltooid.');
  return;
 }
 switch(selected){
 case 'market-case':{
  const puzzle=marketNext(state);
  if(!puzzle){showToast('Je hebt de kaartsleutel al. Volg de kade naar het Kaartenhuis.');return;}
  change('puzzle');openAddressCase({...marketStation,case:puzzle});return;
 }
 case 'telefoon':case 'boekenkraam':{
  const before=state.phoneHunt,score=state.score;
  const result=phoneHuntStep(state,selected==='telefoon'?'phone':'stall');
  if(result!=='found'&&result!=='solved')break;
  if(!saveLessonState()){
   if(before===undefined)delete state.phoneHunt;else state.phoneHunt=before;
   state.score=score;showToast('Opslaan lukt niet. Probeer opnieuw.');break;
  }
  sync();
  if(result==='found'){scan();showToast(PHONE_HUNT.clue,13);}
  else showToast('De telefoon is terug bij de eigenaar. +'+PHONE_HUNT.reward+' B-punten!',8);
  break;
 }
 case 'pc':case 'wall':case 'bus':
  const current=selected, decision=decide(current);
  if(decision.action==='done'){showToast('Alle opdrachten zijn klaar. Volg de aanwijzing onderaan.');return;}
  if(decision.action==='route'){showToast(lesson.free?'Hier is geen opdracht meer. De radar toont de open opdrachten.':'Deze locatie is nu niet aan de beurt. Eerst naar '+shortStops[decision.next]+'.');scan();return;}
  activeStation=current;change('pc');qStart=now;prompt();break;
 case 'teacher':{
  const teacher=w.teacher;teacher.rotation.y=Math.atan2(player.x-teacher.position.x,player.z-teacher.position.z);teacher.userData.actor.greet();
  const assign=todo()[0];if(lesson.hints&&assign?.hint){hintsSeen.add(assign.id);showToast(stations[assign.station]+': '+assign.hint);}else showToast(state.open?'Kijk bij het bord aan de overkant.':state.done?'Je sleutel past op de glazen poort verderop.':'Kijk op je radar voor een open opdracht.');
  break;
 }
 case 'gate':
  if(unlock(state)){saveLessonState();sync();scan();showToast('Poort open. Loop door naar de Tramremise.');}
  else showToast(state.stolen?'Je sleutel ligt bij het bankje aan de rechterkant van de straat.':'Je vindt de sleutel via de pc in de bibliotheek.');
  break;
 case 'stash':if(recover(state)){saveLessonState();sync();showToast('Sleutel terug! Ga naar de wijkpoort.');}break;
 case 'pole':scan();break;
 case 'districtSummary':finish();break;
 case 'erfpoort':
  travelToYard($('werf-to-yard').href);break;
 case 'werf':
  openWorkshop();
  break;
 }
}
const mapArt='<svg class="mapland" viewBox="0 0 380 160" role="img" aria-label="De blauwe rivier loopt dwars door de kaart. A staat aan de oever; B en C liggen verder van het water."><path fill="#dbeaba" d="M0 0h380v160H0z"/><path d="M0 127Q61 76 129 111T264 93T385 77" fill="none" stroke="#76bad3" stroke-width="31"/><path d="M7 39h363M76 4v56m233-7v103" stroke="#c1cd9b" fill="none" stroke-width="5"/><g fill="#283f43" font-family="system-ui" text-anchor="middle" font-weight="800" font-size="18"><circle fill="#fff1d2" cx="133" cy="93" r="13"/><text x="133" y="99">A</text><circle fill="#fff1d2" cx="60" cy="30" r="13"/><text x="60" y="36">B</text><circle fill="#fff1d2" cx="289" cy="33" r="13"/><text x="289" y="39">C</text></g></svg>';
const busArt='<div class="busboard" aria-label="Dienstregeling van de bushalte"><span>VERTREK</span><strong>12　Station</strong><strong>14:18</strong><span>VOLGENDE RIT</span><strong>12　Station</strong><strong>14:38</strong></div>';
function fitScreen(){
 const world=$('world'), panel=$('panel');
 const frame=frameScreen(screens[activeStation],world.clientWidth,world.clientHeight,w.camera.fov);
 panel.style.setProperty('--display-w',frame.width+'px');panel.style.setProperty('--display-h',frame.height+'px');
 panel.classList.toggle('screen-compact',frame.compact);
 return screenFrame=frame;
}
addEventListener('resize',()=>{if(mode==='pc')fitScreen();});
const screenHeader=(label,step)=>'<div class="screen-head"><div class="eyebrow">'+esc(label)+'</div><span class="screen-step">'+esc(step)+'</span><button aria-label="Sluit opdracht" class="screen-close" id="leave">✕</button></div><p class="controller-note">Richtingsknop: kies · A: bevestig · B: terug</p>';
const stackArt='<div class="book-stacks" aria-label="Drie stapels met elk vier boeken">'+Array.from({length:3},()=>'<span><i></i><i></i><i></i><i></i></span>').join('')+'</div>';
const bridgeArt='<svg class="mapland" viewBox="0 0 380 155" role="img" aria-label="Brug A is dicht; brug B eindigt bij een hek; alleen brug C heeft een doorlopend pad."><path fill="#f3e7cc" d="M0 0h380v155H0z"/><path stroke="#71abb5" stroke-width="31" d="M0 78h380"/><path stroke="#80634b" stroke-width="10" d="M75 54v49m115-49v49m115-66v92h-51"/><path stroke="#a7443e" stroke-width="5" d="M62 65l26 24m0-24L62 89m115 17h26"/><g text-anchor="middle" fill="#204039" font-family="system-ui" font-size="16" font-weight="800"><text x="75" y="34">A</text><text x="190" y="34">B</text><text x="305" y="27">C</text><text x="232" y="149">Kaartenhuis</text></g></svg>';
function openAddressCase(address){
 const q=address.case;
 $('card').innerHTML=screenHeader(address.screen,'Extra opdracht')+'<div class="screen-content"><div class="badge">'+esc(q.subject)+' · Niveau '+q.level+'/3 · '+q.reward+' B-punten</div><h2>'+esc(q.title)+'</h2><p>'+esc(q.brief)+'</p>'+({stacks:stackArt,bridges:bridgeArt,river:mapArt}[q.visual]??'')+'<div class="answers">'+q.answers.map((a,i)=>'<button data-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><p role="status" id="feedback"></p><div class="line"><button class="primary" id="officeBack" hidden>'+esc(address.back)+'</button>'+(lesson.hints?'<button id="officeHint">Geef een hint</button>':'')+'</div><p role="status" id="officeHintText"></p></div>';
 $('leave').onclick=closePrompt;$('officeBack').onclick=closePrompt;
 if($('officeHint'))$('officeHint').onclick=()=>{$('officeHintText').textContent=q.hint;$('officeHint').hidden=true;};
 const options=[...$('card').querySelectorAll('[data-answer]')];
 for(const button of options)button.onclick=()=>{
  const before={...state};
  const result=solveAddress(state,q,+button.dataset.answer);
  if(result==='done'||result==='invalid')return;
  if(result==='correct'&&lesson===streetLesson&&!schoolMode)noteOtherCityQuestion(state,address.id);
  if(!saveLessonState()){
   Object.assign(state,before);if(!before.officeSolved)delete state.officeSolved;if(!before.cityCases)delete state.cityCases;if(!before.alleyProgress)delete state.alleyProgress;
   $('feedback').textContent='Opslaan lukt niet. Probeer opnieuw.';return;
  }
  sync();
  if(result==='wrong'){button.disabled=true;$('feedback').textContent='Bijna. Dat kost maximaal 5 B-punten.';options.find(x=>!x.disabled)?.focus();return;}
  for(const b of options)b.disabled=true;
  const keyWon=!foundMapKey(before)&&foundMapKey(state);
  $('feedback').textContent=q.explanation+' +'+q.reward+' B-punten.'+(keyWon?' Je hebt de kaartsleutel verdiend!':'');
  if(address.id==='market-desk'&&marketNext(state)){$('officeBack').textContent='Volgende puzzel';$('officeBack').onclick=()=>openAddressCase({...marketStation,case:marketNext(state)});}
  $('officeBack').hidden=false;$('officeBack').focus();
 };
 options[0]?.focus();
}
function nextStreetStep(){scan();showToast(shopNudgePending?streetShopNudge(CITY_QUEST_REWARD):nextText()+'.');shopNudgePending=false;}
function closePrompt(){change('play');if(shopNudgePending)nextStreetStep();else if(state.step===questions.length&&state.done)scan();}
function prompt(){
 const q=at(activeStation);
 if(!q){summary();return;}
 $('card').innerHTML=screenHeader(stations[q.station],(state.step+1)+'/'+questions.length)+'<div class="screen-content"><div class="badge">'+esc(q.subject)+' · Niveau '+q.level+'/3 · '+(q.level*10)+' B-punten</div><h2>'+esc(q.title)+'</h2>'+(q.visual==='bus'?busArt:q.visual==='river'?mapArt:q.visual==='fraction'?'<div class="barrow" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<i'+(i<3?' class="filled"':'')+'></i>').join('')+'</div>':'')+'<div class="answers">'+q.answers.map((a,i)=>'<button data-answer="'+i+'">'+esc(a)+'</button>').join('')+'</div><p role="status" id="feedback"></p><div class="line"><button class="primary" id="next" hidden>Volgende</button>'+((lesson.hints&&q.hint)?'<button id="answerHint">Geef een hint</button>':'')+'</div><p role="status" id="hintText"></p></div>';
 let correct=false, wasWrong=false;
 if($('answerHint')){
  if(hintsSeen.has(q.id))$('hintText').textContent=q.hint;
  $('answerHint').onclick=()=>{hintsSeen.add(q.id);$('hintText').textContent=q.hint;$('answerHint').hidden=true;};
 }
 for(const b of $('card').querySelectorAll('[data-answer]'))b.onclick=()=>{
  if(correct||b.disabled)return;
  correct=answer(state,q,+b.dataset.answer);sync();
  b.classList.add(correct?'good':'bad');b.disabled=true;
  if(correct){
   completed.add(q.id);if(lesson===streetLesson&&!schoolMode)noteOtherCityQuestion(state,q.station);if($('answerHint'))$('answerHint').hidden=true;
   if(!wasWrong&&!hintsSeen.has(q.id)&&now-qStart<13){bonus+=3;state.score+=3;}if(state.step===questions.length)earn(state,questions.length);saveLessonState();sync();
   for(const a of $('card').querySelectorAll('[data-answer]'))a.disabled=true;
   const reward = claimCityReward();
   if (reward === 'earned') shopNudgePending = true;
const money = reward === 'earned'
  ? ` Eenmalige stadsbeloning: +${CITY_QUEST_REWARD} dukaten. Je kunt nu bij De Bouwdoos iets kopen.`
  : reward === 'already'
    ? ' De eenmalige stadsbeloning was al ontvangen.'
    : reward === 'storage-error'
      ? ' De beloning kon niet lokaal worden opgeslagen.'
      : '';
   $('feedback').textContent = q.explanation + money;$('next').textContent=state.step===questions.length?'Ontvang je sleutel':at(activeStation)?'Volgende':lesson.free?'Verder verkennen':'Naar de volgende locatie';$('next').hidden=false;$('next').focus();
  }else{
   wasWrong=true;saveLessonState();$('feedback').textContent='Bijna. Dat kost maximaal 5 B-punten. Probeer nog eens.'; $('card').querySelector('[data-answer]:not(:disabled)')?.focus();
  }
 };
 $('leave').onclick=closePrompt;$('next').onclick=()=>{if(state.step===questions.length)summary();else if(!at(activeStation)){change('play');nextStreetStep();}else{qStart=now;prompt();}};
 $('card').querySelector('[data-answer]')?.focus();
}
function summary(){
 earn(state,questions.length);sync();
 $('card').innerHTML=screenHeader(stations[activeStation],'Klaar')+'<div class="screen-content"><div class="badge">SLEUTEL VERDIEND</div><h2>De glazen poort wacht.</h2><p>Je hebt alle opdrachten opgelost. Volg de straat naar de Tramremise.</p><div class="line"><button class="primary" id="backToStreet">Ga terug naar de straat</button></div></div>';
 $('leave').onclick=closePrompt;$('backToStreet').onclick=closePrompt;$('backToStreet').focus();
}
function finish(){
 change('finish');
 $('card').innerHTML='<div class="eyebrow">WIJK 02 BEREIKT</div><h2>De stad gaat open.</h2><p class="finishscore">'+(state.scoreKnown===false?'B-punten onbekend':state.score+' B-punten')+'</p><p>'+questions.length+' opdracht'+(questions.length===1?'':'en')+' · 1 sleutel verdiend · 2 stadsdelen bereikt · '+state.errors+' fout'+(state.errors===1?'':'en')+'</p><p class="hint">'+bonus+' B-punten snelheidsbonus. Je kunt gewoon verder rondlopen.</p><div class="line"><button class="primary" id="exploreTram">Verder verkennen</button><button id="again">Speel opnieuw</button><button id="backTitle">Startscherm</button></div>';
  $('again').onclick=()=>{clearRouteProgress(storage,lesson);completed.clear();start(lesson);};$('backTitle').onclick=titleScreen;$('exploreTram').onclick=()=>change('play');$('exploreTram').focus();
}
function titleScreen(){
 flushCityPosition();
 w.canal.update(0,false);change('title');$('card').innerHTML=landing;
 const startButton=$('start'),devMenu=$('dev-menu');
 if(schoolMode){
  $('card').querySelector('.secondary-menu')?.remove();
  $('card').querySelectorAll('[data-start-school]').forEach(button=>button.remove());
  startButton.querySelector('.ss-icon-label').textContent='Loop de stad in';
  $('start-context').textContent='De schoolles gaat verder bij de opdrachtplek.';
  const mission=$('card').querySelector('.mission-card');
  mission.querySelector('strong').textContent='Volg je les';
  mission.querySelector('small').textContent='Je docent bepaalt de opdrachten.';
  startButton.onclick=async()=>{if(!await checkSchool().catch(()=>{alert('De schooldatabase is niet bereikbaar.');return false;}))return;
   start();state.open=true;sync();};
  return;
 }

 if(localGateSetting){
  const setting=document.createElement('label');
  setting.className='test-gate-setting';
  setting.innerHTML='<input type="checkbox" id="test-auto-gates" aria-describedby="test-gate-help"><span>Wijkpoorten automatisch openen<small id="test-gate-help">Alleen in deze testtab. Je sleutels en voortgang veranderen niet.</small></span>';
  const checkbox=setting.querySelector('input');checkbox.checked=autoGates;
  checkbox.onchange=()=>{
   autoGates=checkbox.checked;temporaryGateOpen=false;
   try{sessionStorage.setItem(GATE_TEST_KEY,autoGates?'1':'0');}catch{}
  };
  $('start-context').after(setting);
 }

 if(devMenu)devMenu.hidden=!canOpenDevPrototypes(location);
 const startsAtYard=(resume)=>shouldStartAtYard({wallet,resume,skip:Boolean(comoProof)||canOpenDevPrototypes(location)});
 const updateStart=()=>{
  const saved=(!profiles.enabled||profiles.current)?loadRouteSave(storage,streetLesson):null;
  const resume=hasResumableProgress(saved);
  const yardFirst=startsAtYard(resume);
  startButton.querySelector('.ss-icon-label').textContent=resume?'Ga verder':'Spelen';
  $('start-context').textContent=resume?'Je hervat je bewaarde voortgang in de stad.':yardFirst?(wallet.playerName?'Ga verder met je eerste avontuur.':'Je begint op je eigen erf.'):'Je begint in de Bibliotheekstraat.';
  $('card').querySelector('.welcome-copy').textContent=yardFirst
   ?'Bouw iets op je eigen plek. Daarna verken je de stad en verdien je dukaten voor jouw volgende idee.'
   :'Ontdek de Bibliotheekstraat. Vind aanwijzingen, los opdrachten op en open de wijkpoort.';
  $('card').querySelector('.mission-card strong').textContent=yardFirst?(wallet.playerName?'Verder op je erf':'Kies je speelnaam en poort'):'Ga naar de pc in de bibliotheek';
  $('card').querySelector('.mission-card small').textContent=yardFirst?'Je eerste bouwpakket staat klaar.':'Los daar je eerste opdracht op.';
  startButton.disabled=profiles.enabled&&!profiles.current;
 };
 if(profiles.enabled){
  const section=document.createElement('section');section.className='test-login';
  section.innerHTML='<strong>Lokale testspeler</strong><p>Alleen fictieve testnamen. Geen account of wachtwoord.</p><div class="test-login-buttons"><button type="button" data-name="Pim">Pim</button><button type="button" data-name="Noor">Noor</button></div><form><label>Andere testnaam <input maxlength="24" autocomplete="off"></label><button type="submit">Kies naam</button></form><p class="test-profile-current" role="status"></p></section>';
  const card=$('card');card.querySelector('.mission-card').before(section);
  const update=()=>{const current=profiles.current;section.querySelector('.test-profile-current').textContent=current?`Actieve testspeler: ${current.name}`:'Kies een testspeler om te beginnen.';updateStart();};
  const choose=name=>{if(!profiles.selectName(name)){section.querySelector('.test-profile-current').textContent='Gebruik 1–24 letters, cijfers, spaties, streepjes of _. ';return;}wallet=restoreProfileWallet(profiles,{key:WERF_KEY,restore:restoreWerfState,grant:testBudget,hostname:location.hostname});cityEntry.textContent=cityStatus();update();if(location.hash.startsWith('#les='))openHash();};
  section.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>choose(b.dataset.name));
  section.querySelector('form').onsubmit=e=>{e.preventDefault();choose(section.querySelector('input').value);};
  const farm=document.createElement('button');farm.type='button';farm.textContent='Open Boerderijproef';section.querySelector('.test-login-buttons').append(farm);
  farm.onclick=async()=>{farm.disabled=true;const previous=profiles.current;
   try{const source=await catalog();profiles.selectName(FARM_PLAYER);seedFarmProfile(profiles,new Map(source.items.map(p=>[p.id,p])));
    location.href='./steenwerf.html?from=city';
   }catch(error){if(previous?.id==='legacy')profiles.selectLegacy();else if(previous)profiles.selectName(previous.name);else profiles.clear();
    farm.disabled=false;section.querySelector('.test-profile-current').textContent='De boerderij kon niet worden geopend: '+error.message;
   }
  };
  if(profiles.hasLegacyData()){const old=document.createElement('details');old.className='legacy-profile';old.innerHTML='<summary>Oude lokale voortgang</summary><button type="button">Open deze voortgang</button>';old.querySelector('button').onclick=()=>{profiles.selectLegacy();wallet=restoreProfileWallet(profiles,{key:WERF_KEY,restore:restoreWerfState,grant:testBudget,hostname:location.hostname});cityEntry.textContent=cityStatus();update();};section.append(old);}
  update();
 } else updateStart();
 $('start').onclick=()=>{
  if(startsAtYard(hasResumableProgress(loadRouteSave(storage,streetLesson)))){
   location.href='./steenwerf.html?from=city&eerste=1';return;
  }
  start();
 };$('card').querySelectorAll('[data-start-school]').forEach(button=>{button.onclick=()=>$('joinMode').click();});
 $('teacherMode').onclick=()=>{change('teacher');showTeacher($('card'),start,titleScreen);};$('joinMode').onclick=()=>{change('join');showJoin($('card'),start,titleScreen);};
}
const openHash=()=>{if(location.hash==='#spelers'){titleScreen();return;}if(location.hash.startsWith('#les=')&&(!profiles.enabled||profiles.current)){change('join');showJoin($('card'),start,titleScreen);}};
titleScreen();if(!schoolMode){openHash();addEventListener('hashchange',openHash);}else{void updateSchool();setInterval(()=>void updateSchool(),2200);setInterval(tickSchoolTime,250);}
function refreshWorkshop(message) {
  $('werf-balance').textContent = `${wallet.balance} dukaten`;
  $('werf-task').textContent = message ?? (wallet.cityRewardDone
    ? 'De eenmalige stadsbeloning is ontvangen.'
    : cityShopUnlocked(wallet, location.hostname)
      ? `${LOCAL_TEST_DUKATEN} startdukaten voor deze lokale test. Je kunt meteen kopen.`
      : `Los een stadsopdracht op voor ${CITY_QUEST_REWARD} testdukaten.`);
  const item=document.querySelector('.werf-item');
  item.replaceChildren(...cityShopParts(wallet).map(({part,stock,placed}) => {
    const preview={blind:'catalogus/gevels/blind.webp'}[part.id];
    const card=partCard(part,{meta:preview?{preview}:null,stock,placed,balance:wallet.balance,canBuy:cityShopUnlocked(wallet, location.hostname)&&stock<99,onBuy:()=>purchaseCityPart(part),buyLabel:`Koop · ${part.price} dukaten`});
    card.dataset.shopPart=part.id;
    return card;
  }));
}
function purchaseCityPart(part) {
  try { wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY) || 'null')); } catch {}
  if(!cityShopUnlocked(wallet, location.hostname)) return;
  const before=JSON.stringify(wallet);
  if(!buyPart(wallet,part.id)){refreshWorkshop('Deze aankoop is niet gelukt. Controleer je saldo.');return;}
  const saved=persistWallet(before);
  cityEntry.textContent=cityStatus();
  refreshWorkshop(saved ? `${part.label} gekocht en aan je voorraad toegevoegd.` : 'Opslaan lukte niet; de aankoop is teruggedraaid.');
  const control=document.querySelector(`[data-shop-part="${part.id}"] button:not([disabled])`);
  if(control)control.focus({preventScroll:true});else $('werf-to-yard').focus({preventScroll:true});
}
let openShopBranch=null;
function openWorkshop(branch) {
  openShopBranch=branch??null;
  const guide=schoolMode?null:shopkeeperFor(branch?.id??'werf');
  $('werf-title').textContent=branch?'De Bouwdoos · '+branch.name:'De Bouwdoos';
  $('shopkeeper').hidden=!guide;
  $('shopkeeper-name').textContent=guide?.name??'';
  $('shopkeeper-answer').textContent=guide?.greeting??'';
  if(guide){if(branch)branch.object?.greet();else w.vendor?.userData.actor.greet();}
  try { wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY) || 'null')); } catch {}
  refreshWorkshop();
  cityClock.setMenuOpen(true);
  $('werf-dialog').showModal();
}
$('werf-dialog').addEventListener('close',()=>cityClock.setMenuOpen(false));
$('werf-close').classList.add('ss-button');$('werf-to-yard').classList.add('ss-button','ss-button-primary');
$('werf-close').onclick = () => $('werf-dialog').close();

function saveCityReturn() {
  try {
    tabStorage.setItem(RETURN_KEY, JSON.stringify({
      player: { ...player },
      state: { ...state },
      completed: [...completed],
      hintsSeen: [...hintsSeen],
      bonus, activeStation, lesson, temporaryGateOpen, openAddresses:[...openAddresses], street: lesson === streetLesson
    }));
    return true;
  } catch {
    showToast('De terugkeer naar dezelfde stadsplek kon niet worden voorbereid.');
    return false;
  }
}
let activeTravelPortal=null;
let vendorWelcomed=false;
const travelToYard=mountPortalTravel({save:saveCityReturn,heading:'Op weg naar Mijn erf',onStart:()=>{
  const portal=workshopDialog.open&&openShopBranch?openShopBranch.object?.portal:w.erfpoort;
  activeTravelPortal=portal?.userData.activate()?portal:null;
  return Boolean(activeTravelPortal);
}});
$('werf-to-yard').addEventListener('click', e => {
  e.preventDefault();
  if(!travelToYard(e.currentTarget.href))$('werf-task').textContent='Je vertrekplek kon niet worden bewaard. Probeer het opnieuw.';
});
for(const button of $('shopkeeper').querySelectorAll('[data-shop-help]')){
  button.addEventListener('click',()=>{
    if(openShopBranch)openShopBranch.object?.greet();else w.vendor?.userData.actor.greet();
    $('shopkeeper-answer').textContent=shopAdvice(button.dataset.shopHelp,wallet,{canBuy:cityShopUnlocked(wallet,location.hostname)}).text;
  });
}
$('scan').onclick=scan;$('pause').onclick=pause;$('use').onclick=use;
const controls=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','e','r','i','m','escape'];
const cityPad=connectGamepad(source=>{if(source==='gamepad'){input.clear();dragging=null;}});
const keyLabel=(key,pad)=>cityPad.mode==='gamepad'?pad:key;
function putText(el,text){if(el&&el.textContent!==text)el.textContent=text;}
function updatePadHints(){
 const usingPad=cityPad.mode==='gamepad',playing=mode==='play';
 putText($('scan').querySelector('kbd'),keyLabel('R','X'));
 putText($('world-map-open').querySelector('kbd'),keyLabel('M','View'));
 putText($('pause').querySelector('kbd'),keyLabel('Esc','Menu'));
 $('pad-guide').hidden=!usingPad||!playing;
 putText($('pad-guide'),schoolMode?'Xbox · Linker stick: lopen · Rechter stick: kijken · A: gebruiken':'Xbox · Linker stick: lopen · Rechter stick: kijken · A: gebruiken · Y: Mijn stad');
 putText($('pad-welcome'),keyLabel('WASD lopen · pijltjes of slepen om rond te kijken · E gebruiken · R radar','Xbox · Richtingsknop: kiezen · A: bevestigen. Links lopen, rechts kijken.'));
 putText($('pause-controls'),keyLabel('WASD om te lopen. Pijltjes of slepen om te kijken. E om iets te gebruiken, R voor de radar.','Menu of B om verder te spelen. Linker stick: lopen. Rechter stick: kijken. A: gebruiken. X: radar. View: wereldkaart.'));
 const doc=$('school-task-frame')?.contentDocument;
 if(doc?.documentElement&&doc.documentElement.dataset.input!==cityPad.mode)doc.documentElement.dataset.input=cityPad.mode;
}
function handleCityPad(frame){
 const keys=frame.pressed;
 const moving=frame.moveX||frame.moveY||frame.lookX||frame.lookY;
 if(keys.size||moving)cityClock.activity();
 if(!keys.size&&!(moving&&mode==='play'))return;
 const dialog=[workshopDialog,cityPanel.dialog,worldMapDialog].find(d=>d?.open);
 if(dialog){
  if(keys.has('back')||keys.has('menu')||dialog===worldMapDialog&&keys.has('map')||dialog===cityPanel.dialog&&keys.has('city'))dialog.close();
  else driveGamepadMenu(dialog,frame);
  return;
 }
 if(mode==='play'){
  if(moving&&document.activeElement!==$('stage'))$('stage').focus({preventScroll:true});
  if(keys.has('menu'))pause();
  else if(keys.has('map'))openCityWorldMap();
  else if(keys.has('city')&&!schoolMode)cityPanel.open();
  else if(keys.has('radar'))scan();
  else if(menuStep(keys))driveGamepadMenu($('stage'),frame,{prefer:$('scan')});
  else if(keys.has('confirm')){
   const control=document.activeElement;
   if(control!==$('use')&&menuControls($('stage')).includes(control))control.click();
   else use();
  }
  return;
 }
 if(keys.has('back')||keys.has('menu')&&mode==='pause'){
  if(mode==='pause')pause();
  else if(mode==='pc'||mode==='puzzle')$('leave')?.click();
  else if(mode==='school-task')$('school-close')?.click();
  else if(mode==='finish')change('play');
  else if(mode!=='title')titleScreen();
  return;
 }
 if(mode==='school-task'){
  const inner=$('school-task-frame')?.contentDocument;
  driveGamepadMenu(inner?.body,frame,{prefer:inner?.querySelector('.question-form input:not([type=hidden]),.question-form select')});
  return;
 }
 const startButton=$('start');
 driveGamepadMenu($('card'),frame,{prefer:mode==='title'?startButton:undefined,confirmUnfocused:mode==='title'&&startButton&&!startButton.disabled});
}
addEventListener('keydown',e=>{
 if($('werf-dialog').open||cityPanel.isOpen||worldMapDialog.open)return;
 const k=e.key.toLowerCase();if(!controls.includes(k))return;cityClock.activity();
 if(k==='m'&&mode==='play'&&!e.repeat){e.preventDefault();openCityWorldMap();return;}
 if(k==='i'&&!schoolMode&&mode==='play'&&!e.repeat){e.preventDefault();cityPanel.open();return;}
 if(mode==='play'||((mode==='pc'||mode==='puzzle'||mode==='pause')&&k==='escape'))e.preventDefault();
 if(k==='escape'&&!e.repeat){if(mode==='school-task')$('school-close')?.click();else if(mode==='pc'||mode==='puzzle')change('play');else pause();return;}
 if(mode!=='play')return;
 if(k==='e'&&!e.repeat)use();else if(k==='r'&&!e.repeat)scan();else {input.add(k);if(!e.repeat&&k!=='e'&&k!=='r')gameplay(.055);}
});
addEventListener('keyup',e=>input.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{input.clear();dragging=null;});
$('werf-dialog').addEventListener('close',()=>{input.clear();dragging=null;});
for(const el of $('touch').querySelectorAll('[data-key]')){
 const k=el.dataset.key.toLowerCase();
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);input.add(k);gameplay(.055);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>input.delete(k));
}
const surface=w.renderer.domElement;
surface.addEventListener('pointerdown',e=>{cityClock.activity();if(mode!=='play')return;surface.setPointerCapture(e.pointerId);dragging={x:e.clientX,y:e.clientY};});
surface.addEventListener('pointermove',e=>{if(mode!=='play'||!dragging)return;player.yaw-=(e.clientX-dragging.x)*.006;player.pitch=Math.max(-.55,Math.min(.55,player.pitch-(e.clientY-dragging.y)*.004));dragging={x:e.clientX,y:e.clientY};});
for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,()=>dragging=null);
function canWalk(x,z,gate=gatePassable(),liveDoors=true){
 const isComo=inComoDistrict(x,z);
 if(isComo){if(!comoAllows(x,z,comoProgress()))return false;}
 else {
  const allowsCanal=()=>w.canal.allows(x,z,gate,factoryProgress(),liveDoors?openWaterlintHomes:undefined);
  if(!cityAllowsPoint(x,z,gate)){if(!allowsCanal())return false;}
  else if(x<w.canal.entryX&&!allowsCanal())return false;
 }
 if(CITY_ADDRESSES.some(a=>doorBlocks(a.door,x,z,liveDoors&&openAddresses.has(a.id))))return false;
 return !w.walls.some(b=>Math.abs(x-b.x)<b.a/2+.24&&Math.abs(z-b.z)<b.c/2+.24) &&
   !w.roundObstacles.some(obstacle=>isRoundObstacle(x,z,obstacle));
}
function gameplay(dt,live=true,pad=null){
 if(live&&!gatePassable()&&testGateApproach({enabled:autoGates,x:player.x,z:player.z})){
  temporaryGateOpen=true;sync();scan();showToast('Testinstelling: de wijkpoort gaat vanzelf open.');
 }

 player.yaw+=((input.has('arrowleft')?1:0)-(input.has('arrowright')?1:0)-(pad?.lookX??0))*1.93*dt;
 player.pitch=Math.max(-.55,Math.min(.55,player.pitch-(pad?.lookY??0)*1.58*dt));
 const f=pad?-pad.moveY:(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0);
 const t=pad?pad.moveX:(input.has('d')?1:0)-(input.has('a')?1:0), speed=dt*3.65/Math.max(1,Math.hypot(f,t));
 const x=player.x+(-Math.sin(player.yaw)*f+Math.cos(player.yaw)*t)*speed;
 const z=player.z+(-Math.cos(player.yaw)*f-Math.sin(player.yaw)*t)*speed;
 if(canWalk(x,player.z))player.x=x;if(canWalk(player.x,z))player.z=z;
 player.y=spawn.y+(inComoDistrict(player.x,player.z)?comoHeight(player.x,player.z):parisHeight(player.x,player.z));
 if(live&&!state.hit&&dist(w.thief.position.x,w.thief.position.z)<1.65&&npcClearSegment(w.thief.position,player,(x,z)=>canWalk(x,z))){
  const result=theft(state);saveLessonState();sync();scan();showToast(result==='key'?'Sleutel gestolen! Je kunt hem terugpakken bij het bankje.':'Zakkenroller! Je verliest maximaal 10 B-punten.');
 }
 w.canal.update(player.x,gatePassable());
 if(live&&!schoolMode&&lesson===streetLesson){
  w.canal.animateThieves(dt,player.x,player.z,state.streetThefts);
  const thief=w.canal.thieves().find(t=>!state.streetThefts?.includes(t.id)&&dist(t.node.position.x,t.node.position.z)<1.07&&
   npcClearSegment(t.node.position,player,(x,z)=>canWalk(x,z)));
  if(thief){
   const score=state.score,previous=state.streetThefts,loss=sideStreetTheft(state,thief.id);
   if(!saveLessonState()){
    state.score=score;if(previous)state.streetThefts=previous;else delete state.streetThefts;
   }else{sync();scan();showToast(loss?'Zakkenroller! Je verliest '+loss+' B-punten, maar houdt je sleutels.':'Zakkenroller! Je houdt je sleutels.');}
  }
 }
 if(lesson!==streetLesson)w.canal.alleyTargets(state,false);
 if(live)rememberCityPosition();
 const q=w.canal.quarterAt(player.x,player.z);
 const district=inComoDistrict(player.x,player.z)?'como':q?'hof:'+q.name:player.x<w.canal.entryX?'lindengracht':cityDistrict(player.z);
 const stroken=w.canal.loaded().join(',');if($('world').dataset.wijkstroken!==stroken)$('world').dataset.wijkstroken=stroken;
 if(district!==currentDistrict){
  currentDistrict=district;
  $('routeTag').textContent=q?'03 / '+q.name.toUpperCase():district==='lindengracht'?'03 / LINDENGRACHT':district==='tramremise'?'02 / TRAMREMISE':district==='como'?'COMO · ITALIA':lesson===streetLesson?'01 / DE BIBLIOTHEEKSTRAAT':'GROEP '+lesson.group+' · CA. '+lesson.minutes+' MIN';
  sync();scan();
  if(district==='lindengracht')showToast('Lindengracht · Steek over via de brug en volg de kade.');
  if(district==='como')showToast('Como · Van Porta Torre naar de kade, of volg het bergpad.');
  if(district==='tramremise')showToast('Welkom bij de Tramremise. Je kunt via dezelfde poort terug.');
 }
 w.canal.syncFactories(factoryProgress());
 w.canal.syncWaterlint(state,schoolMode,schoolPlay);
 w.canal.syncParkQuest(factoryProgress()?.parklus,schoolMode);
 w.canal.syncHomeDoors(openWaterlintHomes);
 const k=target(), button=$('use');
 let caption=k?labels[k]:null, routeHint=false;
 if(k===comoShop.id)caption='Open De Bouwdoos · Como';
 if(k==='como-alimentari'||k==='como-libreria')caption='Bekijk de toonbank';
 if(typeof k==='string'&&Object.hasOwn(COMO_TASKS,k))caption=k==='boothuis'?'Lees het havenbord':k==='ruine'?'Los de ruïnepuzzel op':k==='steiger'?'Kies een aanlegplek':'Beantwoord de vraag bij berghek '+(COMO_GATE_IDS.indexOf(k)+1);

 if(!schoolMode&&branchById(k))caption='Open De Bouwdoos';
 const parkObject=getParkObject(k);if(parkObject)caption=parkCaption(parkObject,factoryProgress()?.parklus);
 const home=getWaterlintHomeDoor(k);
 if(home)caption=(openWaterlintHomes.has(home.id)?'Sluit ':'Open ')+home.name;
 const waterFind=getWaterlintObject(k);
 if(waterFind)caption=waterFind===WATERLINT_CHEST?((schoolMode||state.waterlint?.includes('waterlint-sleutel'))?'Open de brugwachterskist':'Bekijk de brugwachterskist'):waterFind.prompt;
 const factory=findFactoryAction(k);
 if(factory)caption=factory.action===factory.f.route.key?'Pak de archiefsleutel':factoryProgress()?.letterpers==='key'?'Open het archief':'Bekijk de archiefdeur';
 if(k==='telefoon')caption='Bekijk de gevonden telefoon';
 if(k==='market-case')caption=marketNext(state)?'Doe de puzzels bij de leestafel':'Je kaartsleutel is verdiend';
 if(k==='boekenkraam')caption='Geef de telefoon terug';
 const resident=getResident(k);if(resident)caption='Vraag '+resident.name+' de weg';
 const alleyTarget=getAlleyTarget(k);if(alleyTarget)caption=alleyTarget.revisit&&alleyTarget.remaining?'Nog even op pad · '+alleyTarget.mission.name:alleyTarget.revisit&&alleyTarget.key!=='item'?'Nieuwe leervraag · '+alleyTarget.label:alleyTarget.key==='item'?'Pak op: '+alleyTarget.label:alleyTarget.mission.verb+' · '+alleyTarget.label;
 const streetStation=getStreetStation(k);if(streetStation)caption=streetStation.schoolOnly?'Bekijk '+(streetStation.label==='tablet'?'de ':'het ')+streetStation.label:assigned(state,streetStation.case)?'Straatopdracht al opgelost':'Bekijk '+streetStation.label.toLowerCase();
 if(k?.address){
  const {address,action}=k;
  if(action==='door')caption=(openAddresses.has(address.id)?'Sluit':'Open')+' de deur van het '+address.label;
  else if(action==='screen')caption='Gebruik de '+address.device+' van het '+address.label;
  else caption=address.id==='office'?'Bestelling al verstuurd':address.id==='home'?'Tablet-opdracht is klaar':'Kaartopdracht is klaar';
 }
 const schoolSpot=schoolMode&&(k?.action==='screen'?k.address.id:!k?.address&&(k==='market-case'?'market':k));
 if(schoolPlaceLabel(schoolSpot))caption=schoolPlay?.status==='complete'?null:cityPlaceWaiting(schoolPlay?.cityVisits,schoolSpot)?'Kom later terug':'Open opdracht · '+schoolPlaceLabel(schoolSpot);
 if(!schoolMode&&k&&Object.hasOwn(stopPositions,k)){
  const decision=decide(k);
  if(decision.action==='route'){caption=lesson.free?'Bekijk de open opdrachten':'Eerst naar '+shortStops[decision.next];routeHint=true;}
  if(decision.action==='done'){caption=null;}
 }
 button.hidden=!caption;button.classList.toggle('routehint',routeHint);
 const nextLabel=caption?caption+' · '+keyLabel('E','A'):'';
 if(button.textContent!==nextLabel)button.textContent=nextLabel;

}
const g=$('map').getContext('2d');
const CITY_MAP_SURFACES=[...ARRIVAL_SURFACES,...TRAM_SURFACES];
function map(){
 const on=mode==='play'&&now<radarUntil;$('radar').hidden=!on;if(!on)return;
 const scale=7.6;g.clearRect(0,0,228,228);g.save();g.beginPath();g.arc(114,114,111,0,Math.PI*2);g.clip();g.fillStyle='#182a30';g.fillRect(0,0,228,228);
 g.translate(114,114);g.rotate(player.yaw);g.scale(scale,scale);g.translate(-player.x,-player.z);
 for(const {kind,color,points} of [...CITY_MAP_SURFACES,...COMO_SURFACES,...w.canal.surfaces()]){
  if(kind==='rail'||kind==='klinker'||kind==='band'||kind==='markering'||(kind==='plaza'&&points[2][0]-points[0][0]<1))continue;
  g.fillStyle=color;g.beginPath();g.moveTo(...points[0]);
  for(const p of points.slice(1))g.lineTo(...p);
  g.closePath();g.fill();
 }
 g.fillStyle='#a5a18e';for(const b of w.walls)g.fillRect(b.x-b.a/2,b.z-b.c/2,b.a,b.c);
 const dot=(x,z,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,6.284);g.fill();};
 if(!state.done)for(const sid of new Set(todo().map(q=>q.station)))dot(...stopPositions[sid],'#b7ff99',.56);
 if(lesson===streetLesson)for(const a of CITY_ADDRESSES)if(!assigned(state,a.case)&&(a.id==='office'||gatePassable()))dot(a.door.x,a.door.z,'#e0c195',.45);
 if(lesson===streetLesson&&!schoolMode){
  for(const a of w.canal.alleyTargets(state))if(!a.remaining&&(!a.revisit||a.key!=='item'))dot(a.x,a.z,a.key==='item'?'#ffdb93':'#a3dbff',.39);
  for(const a of w.canal.stations())if(a.schoolOnly||!assigned(state,a.case))dot(a.x,a.z,a.schoolOnly?'#9ccfff':'#b7ff99',.50);
  for(const t of w.canal.thieves())if(!state.streetThefts?.includes(t.id))dot(t.node.position.x,t.node.position.z,'#ffb464',.40);
 }
 if(lesson===streetLesson&&marketDesk&&marketNext(state))dot(marketDesk.x,marketDesk.z,'#b7ff99',.50);
 const lead=lesson===streetLesson?phoneHuntTarget(state):null;
 if(lead){
  const dx=lead.x-player.x,dz=lead.z-player.z,rx=Math.min(1,11.8/(Math.hypot(dx,dz)||1));
  g.save();g.translate(player.x+dx*rx,player.z+dz*rx);g.rotate(-player.yaw+Math.PI/4);
  g.fillStyle='#ffdc8a';g.fillRect(-.46,-.46,.92,.92);g.restore();
 }
 if(state.stolen)dot(3.85,-10,'#ffc079',.55);
 dot(RADAR_POST.x,RADAR_POST.z,'#9ccfff',.32);dot(0,-19,'#9ef1e0',.57);if(!state.hit)dot(w.thief.position.x,w.thief.position.z,'#ff8b79',.48);
const brickTarget = (x, z) => {
  const dx = x - player.x, dz = z - player.z;
  const distance = Math.hypot(dx, dz);
  const maxDistance = 12.2; // binnen de kaartcirkel, met ruimte voor het pictogram
  const scaleToMap = distance > maxDistance ? maxDistance / distance : 1;
  const px = player.x + dx * scaleToMap;
  const pz = player.z + dz * scaleToMap;

  g.save();
  g.translate(px, pz);
  g.rotate(-player.yaw); // pictogram blijft recht; de kaartpositie draait met de speler
  g.fillStyle = '#a65940';
  g.fillRect(-0.62, -0.42, 1.24, 0.84);
  g.strokeStyle = '#f4e4c5';
  g.lineWidth = 0.1;
  g.strokeRect(-0.62, -0.42, 1.24, 0.84);
  g.beginPath();
  g.moveTo(-0.62, 0);
  g.lineTo(0.62, 0);
  g.moveTo(0, -0.42);
  g.lineTo(0, 0);
  g.stroke();
  g.restore();
};
brickTarget(7.0, -16.5);
 g.restore();g.strokeStyle='#bdeed58a';g.lineWidth=2;g.beginPath();g.arc(114,114,111,0,6.284);g.stroke();
 g.fillStyle='#fff9da';g.beginPath();g.moveTo(114,104);g.lineTo(108,120);g.lineTo(114,117);g.lineTo(120,120);g.fill();
}
const measureRoute = ['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname) &&
  new URLSearchParams(location.search).get('routemeting') === '1';
const routeFrameMeter = measureRoute ? createFrameMeter({capacity:900}) : null;
let routeFrameOutput, lastFrameReport = 0, lastMeasuredMotion = null;
const walkControls = ['w','a','s','d','arrowup','arrowdown'];
const lookControls = ['arrowleft','arrowright'];
if (routeFrameMeter) {
  routeFrameOutput = document.createElement('output');
  routeFrameOutput.id = 'route-frame-summary';
  routeFrameOutput.textContent = 'Route: loop of draai om te meten.';
  $('stage').append(routeFrameOutput);
}
function measureRouteFrame(ms,pad) {
  if (!routeFrameMeter) return;
  const active = mode === 'play' && !document.hidden && !$('werf-dialog').open && !cityPanel.isOpen;
  routeFrameOutput.hidden = !active;
  const phase = !active ? null : (pad?.moveX||pad?.moveY||walkControls.some(key=>input.has(key))) ? 'lopen' :
    (pad?.lookX||pad?.lookY||dragging || lookControls.some(key=>input.has(key))) ? 'draaien' : null;
  if (phase && lastMeasuredMotion === phase) routeFrameMeter.record(ms-time,phase);
  lastMeasuredMotion = phase;
  if (!active || ms-lastFrameReport<420) return;
  const report = routeFrameMeter.report();
  const stats = ['lopen','draaien'].map(key=>{
    const v=report.phases[key];
    return v.count ? `${key} n=${v.count} · ${v.medianMs.toFixed(1)} / ${v.p95Ms.toFixed(1)} ms` : `${key}: nog geen meting`;
  });
  const result = [$('world').dataset.renderer || '3D', ...stats].join(' · ');
  if (routeFrameOutput.textContent !== result) routeFrameOutput.textContent = result;
  lastFrameReport = ms;
}

let time=performance.now();
function frame(ms){
 const rawPad=cityPad.poll();
 const pad=cityPad.mode==='gamepad'?rawPad:null;
 measureRouteFrame(ms,pad);
 const dt=Math.min(.07,Math.max(0,(ms-time)/1000));time=ms;now=ms/1000;
 handleCityPad(rawPad);
 updatePadHints();
 cityClock.setPlaying(mode==='play');
 if(mode==='play'){
  if(w.vendor){
   const distance=dist(w.vendor.position.x,w.vendor.position.z);
   if(distance>5)vendorWelcomed=false;
   if(distance<3.12&&!vendorWelcomed&&w.vendor.userData.actor.motion!=='fallback'){
    vendorWelcomed=true;w.vendor.userData.actor.greet();
   }
   w.vendor.userData.actor.update(dt,{distance});
  }
  w.tramBranch?.object.update(dt,dist(w.tramBranch.x,w.tramBranch.z));
  comoShop.object?.update(dt,dist(comoShop.x,comoShop.z));
 }
 if(mode==='play'&&!$('werf-dialog').open&&!cityPanel.isOpen&&!worldMapDialog.open){
  moveCityPeople(dt);
  const p=w.thief.position;
  w.teacher.userData.actor.update(dt,{distance:dist(w.teacher.position.x,w.teacher.position.z)});
  w.warning.position.set(p.x,p.y+.03,p.z);w.warning.visible=!state.hit;
  gameplay(dt,true,pad);w.canal.animateNature(player.x,player.z,now,player.yaw);
  if(toastUntil&&now>toastUntil){$('toast').textContent='';toastUntil=0;}
 }
 const travelling=document.querySelector('.portal-trip[open]');
 if(travelling&&activeTravelPortal){
  const {x,y,z}=activeTravelPortal.position,a=activeTravelPortal.rotation.y;w.camera.position.set(x+Math.sin(a)*4.1+Math.cos(a)*.33,y+1.53,z+Math.cos(a)*4.1-Math.sin(a)*.33);w.camera.lookAt(x,y+1.18,z);
  renderErfpoortFrame(w.renderer,w.camera,activeTravelPortal);requestAnimationFrame(frame);return;
 }else if(['title','teacher','join'].includes(mode)){w.camera.position.set(-1.6,2.3,7.3);w.camera.lookAt(-1.9,1.65,-9);}
 else if(mode==='pc'){const s=screens[activeStation], f=screenFrame??fitScreen();w.camera.position.set(s.x,s.y,s.z+f.distance);w.camera.lookAt(s.x,s.y,s.z);}
 else{w.camera.position.set(player.x,player.y,player.z);w.camera.rotation.order='YXZ';w.camera.rotation.set(player.pitch,player.yaw,0);}
 for(const [id,leaf] of Object.entries(w.addressLeaves)){
  const yaw=openAddresses.has(id)?-Math.PI/2:0;leaf.rotation.y+=(yaw-leaf.rotation.y)*Math.min(1,dt*13);
 }
 const gy=gatePassable()?3.8:0;w.gate.position.y+=(gy-w.gate.position.y)*Math.min(1,dt*5);
 if(now-lastHUD>.055){map();lastHUD=now;}
 const inComo=inComoDistrict(player.x,player.z);
 w.horizon(w.camera.position.x,inComo);w.focusShadows(player.x,player.z,inComo||currentDistrict==='hof:Waterlint'||currentDistrict==='hof:Parklus'||currentDistrict==='lindengracht'||(player.x>=PARIS_EXTENT.west&&player.x<=PARIS_EXTENT.east&&player.z>=PARIS_EXTENT.north&&player.z<=PARIS_EXTENT.south));w.scene.fog.near=inComo?35:29;w.scene.fog.far=inComo?180:80;
 if(inComo)w.como.update(comoProgress(),dt,now,player,(x,z)=>canWalk(x,z));
 if(!travelling||activeTravelPortal)w.renderer.render(w.scene,w.camera);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function resumeFromYard() {
  if (new URLSearchParams(location.search).get('return') !== 'werf') return;
  try {
    const saved = JSON.parse(tabStorage.getItem(RETURN_KEY) || 'null');
    if (new URLSearchParams(location.search).get('eerste')==='1'&&!schoolMode&&(!profiles.enabled||profiles.current)) {
      start();return;
    }
    if (!saved?.player || !saved?.state) return;

    try { wallet=restoreWerfState(JSON.parse(storage.getItem(WERF_KEY)||'null')); } catch {}
    cityEntry.textContent=cityStatus();
    Object.assign(player, saved.player);
    state = Object.assign(fresh(), saved.state);
    lesson = saved.street ? streetLesson : (saved.lesson || streetLesson);
    temporaryGateOpen=autoGates&&saved.temporaryGateOpen===true;
    openAddresses=new Set(Array.isArray(saved.openAddresses)?saved.openAddresses:(saved.officeOpen===true?['office']:[]));
    questions = lesson.questions || streetLesson.questions;
    activeStation = saved.activeStation || 'pc';
    bonus = Number(saved.bonus) || 0;

    completed.clear();
    for (const id of saved.completed || []) completed.add(id);
    const persisted=loadRouteSave(storage,lesson);
    if(!state.open&&!temporaryGateOpen&&saved.temporaryGateOpen===true)restoreCityPosition(persisted);
    else {
      cityPosition=chooseCityPosition(persisted.position);
      w.canal.update(player.x,gatePassable());rememberCityPosition();
    }
    if(!persisted.legacy)saveLessonState();
    hintsSeen.clear();
    for (const id of saved.hintsSeen || []) hintsSeen.add(id);

    $('routeTag').textContent = saved.street
      ? '01 / DE BIBLIOTHEEKSTRAAT'
      : `GROEP ${lesson.group} · CA. ${lesson.minutes} MIN`;
    sync();
    now = performance.now() / 1000;
    change('play');
    scan();
    showToast('Je bent terug bij je vertrekpunt. Je staat weer op dezelfde plek in de stad.');
    tabStorage.removeItem(RETURN_KEY);
  } catch {}
}
resumeFromYard();
