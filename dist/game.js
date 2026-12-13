import {
  STORAGE_KEY as WERF_KEY, restoreState as restoreWerfState,
  buyPart, awardCityQuest, CITY_QUEST_REWARD, cityShopParts, grantLocalTestDukaten, cityShopUnlocked, LOCAL_TEST_DUKATEN
} from './steenwerf-core.js';
import {makeWorld} from './world.js';
import {streetLesson, stations, routeStops} from './lessons.js';
import {showJoin,showTeacher,esc} from './teacher.js';
import {screens,frameScreen} from './screen-view.js';
import {fresh,answer,earn,theft,recover,unlock} from './rules.js';
import {createActiveClock,mountMyCity,partCard,readRouteProgress,writeRouteProgress,clearRouteProgress,loadRouteSave,saveRouteGame} from './ui/mijn-stad.js';
const $=id=>document.getElementById(id);
let w;
try{w=makeWorld($('world'));}catch(e){$('start').disabled=true;$('card').querySelector('.hint').textContent='Deze browser kan de 3D-wereld niet openen. Probeer Chrome of Edge met hardwareversnelling.';throw e;}

const input=new Set(), player={x:-8.1,z:4.7,y:1.67,yaw:0,pitch:0};
const landing=$('card').innerHTML;
let screenFrame;
let lesson=streetLesson, questions=lesson.questions, activeStation='pc';
const completed=new Set(), hintsSeen=new Set();
const todo=()=>routeStops(questions,completed,lesson.free), at=point=>todo().find(q=>q.station===point);
const nextText=()=>{const left=todo(), places=[...new Set(left.map(q=>q.station))];return places.length>1?'Kies een opdracht · '+places.map(x=>stations[x]).join(' / '):(stationsText[places[0]]??'Rond je opdracht af');};
const decide=point=>state.done?{action:'done'}:at(point)?{action:'open'}:todo().length?{action:'route',next:todo()[0].station}:{action:'done'};
let state=fresh(), mode='title', now=0, radarUntil=0, lastHUD=0, toastUntil=0, qStart=0, bonus=0, dragging=null, resumeMode='play';
const RETURN_KEY = 'sleutelstad:werf-return:v1';
let wallet;
try {
  wallet = restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY) || 'null'));
} catch {
  wallet = restoreWerfState(null);
}

function persistWallet(rollback) {
  try {
    localStorage.setItem(WERF_KEY, JSON.stringify(wallet));
    return true;
  } catch {
    wallet = restoreWerfState(JSON.parse(rollback));
    return false;
  }
}

const beforeTestGrant = JSON.stringify(wallet);
if (grantLocalTestDukaten(wallet, location.hostname)) persistWallet(beforeTestGrant);

function claimCityReward() {
  try { wallet=restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY) || 'null')); } catch {}
  const before = JSON.stringify(wallet);
  if (!awardCityQuest(wallet)) return wallet.cityRewardDone ? 'already' : 'none';
  const saved = persistWallet(before);
  cityEntry.textContent = `${wallet.balance} dukaten · Mijn stad`;
  return saved ? 'earned' : 'storage-error';
}
const cityClock=createActiveClock();
const cityEntry=document.createElement('button');
cityEntry.type='button';cityEntry.className='ss-button ss-button-primary ss-city-entry';cityEntry.textContent=`${wallet.balance} dukaten · Mijn stad`;
cityEntry.setAttribute('aria-label','Mijn stad: spullen, opdrachten en voortgang');
document.querySelector('.metrics')?.append(cityEntry);
const cityPanel=mountMyCity({clock:cityClock,onOpen:()=>{input.clear();dragging=null;},onClose:()=>{input.clear();dragging=null;},getSnapshot:()=>{
  try{wallet=restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY)||'null'));}catch{}
  const open=todo();const openIds=new Set(open.map(q=>q.id));
  return {wallet,assignments:questions.map(q=>({id:q.id,title:q.title,subject:q.subject,level:q.level,station:q.station,done:completed.has(q.id),available:openIds.has(q.id),next:open[0]?.station,hintEnabled:Boolean(lesson.hints&&q.hint),reward:q.level*10})),time:cityClock.read()};
}});
cityEntry.addEventListener('click',()=>cityPanel.open());
window.addEventListener('storage',event=>{if(event.key===WERF_KEY){try{wallet=restoreWerfState(JSON.parse(event.newValue||'null'));}catch{}cityEntry.textContent=`${wallet.balance} dukaten · Mijn stad`;}});
const workshopDialog=$('werf-dialog');workshopDialog.classList.add('ss-shop-dialog');
const stopPositions={pc:[-8.1,-5.15],wall:[-9.78,-7.10],bus:[3.43,-6.2]};
const stationsText={pc:'Ga naar de pc in de bibliotheek',wall:'Zoek het wandscherm achter in de bibliotheek',bus:'Ga naar het bord bij de bushalte'};
const shortStops={pc:'de bibliotheek-pc',bus:'de bushalte',wall:'het wandscherm'};
const labels={wall:'Gebruik het wandscherm',bus:'Bekijk het haltebord',pc:'Ga zitten bij de pc',teacher:'Groet de leraar',gate:'Open de wijkpoort',stash:'Pak je sleutel terug',pole:'Scan de omgeving',werf:'Open De Steenwerf'};
function showToast(t){$('toast').textContent=t;toastUntil=now+4.4;}
function scan(){radarUntil=now+4.6;}
function sync(){
 $('score').textContent=state.scoreKnown===false?'—':state.score;$('keys').textContent=state.keys;$('errors').textContent=state.errors;
 $('objective').textContent=state.open?'Loop door naar de volgende wijk':state.stolen?'Haal je sleutel terug bij het bankje':state.done?'Gebruik je sleutel bij de wijkpoort':((state.step+1)+'/'+questions.length+' · '+nextText());
 w.stash.visible=state.stolen;
}
function start(l=streetLesson){
 cityClock.activity();lesson=l;questions=l.questions;completed.clear();const routeSave=loadRouteSave(localStorage,lesson);for(const id of routeSave.completed)completed.add(id);hintsSeen.clear();
 $('routeTag').textContent=l===streetLesson?'01 / DE BIBLIOTHEEKSTRAAT':'GROEP '+l.group+' · CA. '+l.minutes+' MIN';
 state=routeSave.game?Object.assign(fresh(),routeSave.game):fresh();if(!routeSave.game)state.step=completed.size;if(!routeSave.game&&state.step===questions.length)earn(state,questions.length);if(routeSave.legacy)state.scoreKnown=false;bonus=routeSave.game?routeSave.bonus||0:0;if(routeSave.legacy)saveLessonState();Object.assign(player,{x:-8.1,z:4.7,y:1.67,yaw:0,pitch:0});input.clear();sync();change('play');scan();
 showToast(nextText()+'.');
}
function saveLessonState(){saveRouteGame(localStorage,lesson,completed,state,bonus);}
function change(m){
 mode=m;input.clear();dragging=null;
 const panel=$('panel');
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
 $('card').innerHTML='<div class="eyebrow">PAUZE</div><h2>Even stilstaan.</h2><p>WASD om te lopen. Pijltjes of slepen om te kijken. E om iets te gebruiken, R voor de radar.</p><div class="line"><button class="primary" id="resume">Verder spelen</button></div>';
 $('resume').onclick=()=>change('play');$('resume').focus();
}
const dist=(x,z)=>Math.hypot(player.x-x,player.z-z);
function target(){
 const zones=[['pc',...stopPositions.pc,1.58],['wall',...stopPositions.wall,1.26],['bus',...stopPositions.bus,1.55],['teacher',-10,-2.75,1.55],['gate',0,-18.05,3],['pole',3.6,-4,1.4],['werf',7.0,-16.5,1.65]];
 if(state.stolen)zones.unshift(['stash',3.85,-10,1.65]);
 return zones.filter(([k,x,z,d])=>dist(x,z)<d&&(k!=='gate'||(!state.open&&player.z>-19))).sort((a,b)=>dist(a[1],a[2])-dist(b[1],b[2]))[0]?.[0];
}
function use(){
 if(mode!=='play')return;
 switch(target()){
 case 'pc':case 'wall':case 'bus':
  const current=target(), decision=decide(current);
  if(decision.action==='done'){showToast('Alle opdrachten zijn klaar. Volg de aanwijzing onderaan.');return;}
  if(decision.action==='route'){showToast(lesson.free?'Hier is geen opdracht meer. De radar toont de open opdrachten.':'Deze locatie is nu niet aan de beurt. Eerst naar '+shortStops[decision.next]+'.');scan();return;}
  activeStation=current;change('pc');qStart=now;prompt();break;
 case 'teacher':{
  const assign=todo()[0];if(lesson.hints&&assign?.hint){hintsSeen.add(assign.id);showToast(stations[assign.station]+': '+assign.hint);}else showToast(state.open?'Kijk bij het bord aan de overkant.':state.done?'Je sleutel past op de glazen poort verderop.':'Kijk op je radar voor een open opdracht.');
  break;
 }
 case 'gate':
  if(unlock(state)){saveLessonState();sync();scan();showToast('Poort open. Loop door naar de Tramremise.');}
  else showToast(state.stolen?'Je sleutel ligt bij het bankje aan de rechterkant van de straat.':'Je vindt de sleutel via de pc in de bibliotheek.');
  break;
 case 'stash':if(recover(state)){saveLessonState();sync();showToast('Sleutel terug! Ga naar de wijkpoort.');}break;
 case 'pole':scan();break;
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
const screenHeader=(label,step)=>'<div class="screen-head"><div class="eyebrow">'+esc(label)+'</div><span class="screen-step">'+esc(step)+'</span><button aria-label="Sluit opdracht" class="screen-close" id="leave">✕</button></div>';
function closePrompt(){if(state.step===questions.length&&state.done){change('play');scan();}else change('play');}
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
   completed.add(q.id);if($('answerHint'))$('answerHint').hidden=true;
   if(!wasWrong&&!hintsSeen.has(q.id)&&now-qStart<13){bonus+=3;state.score+=3;}if(state.step===questions.length)earn(state,questions.length);saveLessonState();sync();
   for(const a of $('card').querySelectorAll('[data-answer]'))a.disabled=true;
   const reward = claimCityReward();
const money = reward === 'earned'
  ? ` Eenmalige stadsbeloning: +${CITY_QUEST_REWARD} testdukaten.`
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
 $('leave').onclick=closePrompt;$('next').onclick=()=>{if(state.step===questions.length)summary();else if(!at(activeStation)){change('play');scan();showToast(nextText()+'.');}else{qStart=now;prompt();}};
 $('card').querySelector('[data-answer]')?.focus();
}
function summary(){
 earn(state,questions.length);sync();
 $('card').innerHTML=screenHeader(stations[activeStation],'Klaar')+'<div class="screen-content"><div class="badge">SLEUTEL VERDIEND</div><h2>De glazen poort wacht.</h2><p>Je hebt alle opdrachten opgelost. Volg de straat naar de Tramremise.</p><div class="line"><button class="primary" id="backToStreet">Ga terug naar de straat</button></div></div>';
 $('leave').onclick=closePrompt;$('backToStreet').onclick=closePrompt;$('backToStreet').focus();
}
function finish(){
 change('finish');
 $('card').innerHTML='<div class="eyebrow">WIJK 02 BEREIKT</div><h2>De stad gaat open.</h2><p class="finishscore">'+(state.scoreKnown===false?'B-punten onbekend':state.score+' B-punten')+'</p><p>'+questions.length+' opdracht'+(questions.length===1?'':'en')+' · 1 sleutel verdiend · 2 stadsdelen bereikt · '+state.errors+' fout'+(state.errors===1?'':'en')+'</p><p class="hint">'+bonus+' B-punten snelheidsbonus. Hier eindigt de eerste route.</p><div class="line"><button class="primary" id="again">Speel opnieuw</button><button id="backTitle">Startscherm</button></div>';
  $('again').onclick=()=>{clearRouteProgress(localStorage,lesson);completed.clear();start(lesson);};$('backTitle').onclick=titleScreen;$('again').focus();
}
function titleScreen(){change('title');$('card').innerHTML=landing;$('start').onclick=()=>start();$('teacherMode').onclick=()=>{change('teacher');showTeacher($('card'),start,titleScreen);};$('joinMode').onclick=()=>{change('join');showJoin($('card'),start,titleScreen);};}
const openHash=()=>{if(location.hash.startsWith('#les=')){change('join');showJoin($('card'),start,titleScreen);}};
titleScreen();openHash();addEventListener('hashchange',openHash);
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
  try { wallet=restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY) || 'null')); } catch {}
  if(!cityShopUnlocked(wallet, location.hostname)) return;
  const before=JSON.stringify(wallet);
  if(!buyPart(wallet,part.id)){refreshWorkshop('Deze aankoop is niet gelukt. Controleer je saldo.');return;}
  const saved=persistWallet(before);
  cityEntry.textContent=`${wallet.balance} dukaten · Mijn stad`;
  refreshWorkshop(saved ? `${part.label} gekocht en aan je voorraad toegevoegd.` : 'Opslaan lukte niet; de aankoop is teruggedraaid.');
  const control=document.querySelector(`[data-shop-part="${part.id}"] button:not([disabled])`);
  if(control)control.focus({preventScroll:true});else $('werf-to-yard').focus({preventScroll:true});
}
function openWorkshop() {
  try { wallet=restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY) || 'null')); } catch {}
  refreshWorkshop();
  cityClock.setMenuOpen(true);
  $('werf-dialog').showModal();
}
$('werf-dialog').addEventListener('close',()=>cityClock.setMenuOpen(false));
$('werf-close').classList.add('ss-button');$('werf-to-yard').classList.add('ss-button','ss-button-primary');
$('werf-close').onclick = () => $('werf-dialog').close();

function saveCityReturn() {
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({
      player: { ...player },
      state: { ...state },
      completed: [...completed],
      hintsSeen: [...hintsSeen],
      bonus, activeStation, lesson, street: lesson === streetLesson
    }));
    return true;
  } catch {
    showToast('De terugkeer naar dezelfde stadsplek kon niet worden voorbereid.');
    return false;
  }
}
$('werf-to-yard').addEventListener('click', e => {
  if (!saveCityReturn()) e.preventDefault();
});
$('scan').onclick=scan;$('pause').onclick=pause;$('use').onclick=use;
const controls=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','e','r','i','escape'];
addEventListener('keydown',e=>{
 if($('werf-dialog').open||cityPanel.isOpen)return;
 const k=e.key.toLowerCase();if(!controls.includes(k))return;cityClock.activity();
 if(k==='i'&&mode==='play'&&!e.repeat){e.preventDefault();cityPanel.open();return;}
 if(mode==='play'||((mode==='pc'||mode==='pause')&&k==='escape'))e.preventDefault();
 if(k==='escape'&&!e.repeat){if(mode==='pc')change('play');else pause();return;}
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
function canWalk(x,z){
 if(x<-15||x>14||z>12||z<-28||(!state.open&&z<-18.72))return false;
 return !w.walls.some(b=>Math.abs(x-b.x)<b.a/2+.24&&Math.abs(z-b.z)<b.c/2+.24);
}
function gameplay(dt){
 player.yaw+=((input.has('arrowleft')?1:0)-(input.has('arrowright')?1:0))*1.93*dt;
 const f=(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0);
 const t=(input.has('d')?1:0)-(input.has('a')?1:0), speed=dt*3.65/Math.max(1,Math.hypot(f,t));
 const x=player.x+(-Math.sin(player.yaw)*f+Math.cos(player.yaw)*t)*speed;
 const z=player.z+(-Math.cos(player.yaw)*f-Math.sin(player.yaw)*t)*speed;
 if(canWalk(x,player.z))player.x=x;if(canWalk(player.x,z))player.z=z;
 if(!state.hit&&dist(w.thief.position.x,w.thief.position.z)<1.65){
  const result=theft(state);saveLessonState();sync();scan();showToast(result==='key'?'Sleutel gestolen! Je kunt hem terugpakken bij het bankje.':'Zakkenroller! Je verliest maximaal 10 B-punten.');
 }
 if(state.open&&player.z<-23.7){finish();return;}
 const k=target(), button=$('use');
 let caption=k?labels[k]:null, routeHint=false;
 if(k&&Object.hasOwn(stopPositions,k)){
  const decision=decide(k);
  if(decision.action==='route'){caption=lesson.free?'Bekijk de open opdrachten':'Eerst naar '+shortStops[decision.next];routeHint=true;}
  if(decision.action==='done'){caption=null;}
 }
 button.hidden=!caption;button.classList.toggle('routehint',routeHint);
 const nextLabel=caption?caption+' · E':'';
 if(button.textContent!==nextLabel)button.textContent=nextLabel;

}
const g=$('map').getContext('2d');
function map(){
 const on=mode==='play'&&now<radarUntil;$('radar').hidden=!on;if(!on)return;
 const scale=7.6;g.clearRect(0,0,228,228);g.save();g.beginPath();g.arc(114,114,111,0,Math.PI*2);g.clip();g.fillStyle='#182a30';g.fillRect(0,0,228,228);
 g.translate(114,114);g.rotate(player.yaw);g.scale(scale,scale);g.translate(-player.x,-player.z);
 g.fillStyle='#567378';g.fillRect(-3.5,-28,7,48);
 g.fillStyle='#a5a18e';for(const b of w.walls)g.fillRect(b.x-b.a/2,b.z-b.c/2,b.a,b.c);
 const dot=(x,z,c,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,6.284);g.fill();};
 if(!state.done)for(const sid of new Set(todo().map(q=>q.station)))dot(...stopPositions[sid],'#b7ff99',.56);
 if(state.stolen)dot(3.85,-10,'#ffc079',.55);
 dot(3.6,-4,'#9ccfff',.32);dot(0,-19,'#9ef1e0',.57);if(!state.hit)dot(w.thief.position.x,w.thief.position.z,'#ff8b79',.48);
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
let time=performance.now();
function frame(ms){
 cityClock.setPlaying(mode==='play');
 const dt=Math.min(.07,(ms-time)/1000);time=ms;now=ms/1000;
 if(mode==='play'&&!$('werf-dialog').open&&!cityPanel.isOpen){
  const p=w.thief.position, next=1.5+Math.sin(now*.88)*3.15;
  p.x=next;p.z=-10.3+Math.cos(now*.75)*1.24;w.thief.rotation.y=Math.cos(now*.88)>0?Math.PI/2:-Math.PI/2;
  for(let i=0;i<2;i++)w.thief.userData.legs[i].rotation.x=Math.sin(now*7)*.30*(i?1:-1);
  w.warning.position.x=p.x;w.warning.position.z=p.z;w.warning.visible=!state.hit;
  gameplay(dt);
  if(toastUntil&&now>toastUntil){$('toast').textContent='';toastUntil=0;}
 }
 if(['title','teacher','join'].includes(mode)){w.camera.position.set(-1.6,2.3,7.3);w.camera.lookAt(-1.9,1.65,-9);}
 else if(mode==='pc'){const s=screens[activeStation], f=screenFrame??fitScreen();w.camera.position.set(s.x,s.y,s.z+f.distance);w.camera.lookAt(s.x,s.y,s.z);}
 else{w.camera.position.set(player.x,player.y,player.z);w.camera.rotation.order='YXZ';w.camera.rotation.set(player.pitch,player.yaw,0);}
 const gy=state.open?3.8:0;w.gate.position.y+=(gy-w.gate.position.y)*Math.min(1,dt*5);
 if(now-lastHUD>.055){map();lastHUD=now;}
 w.renderer.render(w.scene,w.camera);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function resumeFromYard() {
  if (new URLSearchParams(location.search).get('return') !== 'werf') return;
  try {
    const saved = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null');
    if (!saved?.player || !saved?.state) return;

    try { wallet=restoreWerfState(JSON.parse(localStorage.getItem(WERF_KEY)||'null')); } catch {}
    cityEntry.textContent=`${wallet.balance} dukaten · Mijn stad`;
    Object.assign(player, saved.player);
    state = Object.assign(fresh(), saved.state);
    lesson = saved.lesson || streetLesson;
    questions = lesson.questions || streetLesson.questions;
    activeStation = saved.activeStation || 'pc';
    bonus = Number(saved.bonus) || 0;

    completed.clear();
    for (const id of saved.completed || []) completed.add(id);
    if(!loadRouteSave(localStorage,lesson).legacy)saveLessonState();
    hintsSeen.clear();
    for (const id of saved.hintsSeen || []) hintsSeen.add(id);

    $('routeTag').textContent = saved.street
      ? '01 / DE BIBLIOTHEEKSTRAAT'
      : `GROEP ${lesson.group} · CA. ${lesson.minutes} MIN`;
    sync();
    now = performance.now() / 1000;
    change('play');
    scan();
    showToast('Terug bij De Steenwerf. Je staat weer op dezelfde plek in de stad.');
    sessionStorage.removeItem(RETURN_KEY);
  } catch {}
}
resumeFromYard();
