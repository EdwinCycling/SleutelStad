import {view} from './stad-scene.js';
import {restore,saveKey,encode,attempt,guide,stops,coord,clear} from './stad-plan.js';
import {stations,routeStops} from './lessons.js';
import {createFrameMeter} from './stad-perf.js';
const $=id=>document.getElementById(id);
const perfEnabled=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('meting')==='1';
if(perfEnabled){$('code').value='TUIN-01';$('code').readOnly=true;$('groep').value='7';$('groep').disabled=true;}
const ui=view($('beeld'),{canvasOnly:perfEnabled});
let g=restore('TUIN-01',7),playing=false,pitch=.08,trip=null,drag=null,last=0,stored='',local=true,timer;
const frameMeter=perfEnabled?createFrameMeter():null;let meterPaint=0;
const held=new Set();
function notice(text){
 clearTimeout(timer);$('bericht').textContent=text;
 timer=setTimeout(()=>$('bericht').textContent='',3600);
}
function save(){
 if(!playing||perfEnabled)return;
 const value=encode(g);if(stored===value)return;
 try{localStorage.setItem(saveKey(g.seed,g.course.group),value);stored=value;}
 catch{local=false;}
}
function begin(e){
 e.preventDefault();
 try{
  const code=perfEnabled?'TUIN-01':$('code').value,group=perfEnabled?7:+$('groep').value;
  const key=saveKey(code,group);
  let data=null;if(!perfEnabled)try{data=localStorage.getItem(key);}catch{local=false;}
  g=restore(code,group,data);
  if(frameMeter){frameMeter.reset();last=performance.now();}
  $('seed').textContent=g.seed+' · V5 · GROEP '+group;
  $('start').hidden=true;$('spel').hidden=false;
  $('melding').textContent='';pitch=0;playing=true;trip=null;stored='';save();refresh();
 }catch(err){$('melding').textContent=err.message;}
}
$('begin').onsubmit=begin;
function menu(){
 save();held.clear();trip=null;playing=false;$('spel').hidden=true;$('start').hidden=false;
}
$('menu').onclick=menu;
function distance([x,z]){return Math.hypot(g.pos[0]-x,g.pos[1]-z);}
const available=()=>routeStops(g.course.questions,g.solved,g.course.free);
const nearby=()=>available().find(q=>distance(stops[q.station].at)<1.42);
function refresh(){
 const [x,z]=g.pos,k=coord(x,z).join(),stats=ui.stats();
 const place=k==='0,0'?(x< -2.4&&z< -4?'Buurtbieb':'Leeshof'):k==='1,0'?'Lindelaan':k==='0,1'?(z>28&&x< -2.4?'Buurthuis':'Marktplein'):'Groenbuurt';
 const put=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
 put('wijk',place);
 put('score',g.progress.score+' pt · '+g.solved.size+'/3 · '+g.progress.keys+(g.progress.keys===1?' sleutel':' sleutels'));
 put('staat',stats.errors?'Model ontbreekt · herlaad de stad':stats.mode+' · '+stats.loaded+'/'+stats.requested+' modellen · '+stats.active+' buurten · '+(perfEnabled?'meting · geen opslag':local?'bewaard':'geen opslag'));
 $('routes').hidden=!!trip;$('rit').hidden=!trip;
 if(trip)put('naar','Naar '+stops[trip.id].label+'…');
 const q=nearby();
 $('actie').hidden=!!trip||!q;if(q)put('actie',stations[q.station]+' · vraag openen');
 for(const b of $('routes').children){
  const id=b.dataset.id,done=g.course.questions.some(q=>q.station===id&&g.solved.has(q.id));
  const title=(done?'✓ ':'')+stops[id].label;
  if(b.textContent!==title)b.textContent=title;
  b.classList.toggle('done',done);
 }
}
function walk(id){
 const target=stops[id],way=guide(g.city.free,g.pos,target.at);
 if(!way.length){notice('Loop eerst terug naar de straat.');return;}
 held.clear();trip={id,way};pitch=-.035;refresh();
}
for(const id of ['bieb','splitsing','bus','pc','plein','wall']){
 const b=document.createElement('button');b.dataset.id=id;b.textContent=stops[id].label;
 b.onclick=()=>walk(id);$('routes').append(b);
}
$('stop').onclick=()=>{trip=null;save();refresh();};
function interact(){
 const q=nearby();if(!q||trip||$('vraag').open)return;
 held.clear();$('vak').textContent=stations[q.station]+'  /  '+q.subject;
 $('titel').textContent=q.title;$('feedback').textContent='';
 $('bord').textContent=q.visual==='bus'?'Lijn 12  ·  Station  ·  Vertrek 14:18':'';
 $('hint').hidden=!g.course.hints||!q.hint;$('hint').onclick=()=>$('feedback').textContent=q.hint;
 $('antwoorden').replaceChildren();
 q.answers.forEach((a,i)=>{
  const b=document.createElement('button');b.textContent=a;
  b.onclick=()=>{
   const ok=attempt(g,q.station,i);
   if(ok===null)return;
   if(ok){
    for(const item of $('antwoorden').children)item.disabled=true;
    $('hint').hidden=true;
    $('feedback').textContent='Goed! +'+q.level*10+' punten. '+q.explanation+(g.progress.done?' Alle drie opgelost. Je hebt de stadssleutel!':'');
   }else $('feedback').textContent='Nog niet goed. Probeer het opnieuw.';
   save();refresh();
  };
  $('antwoorden').append(b);
 });
 $('vraag').showModal();
}
$('actie').onclick=interact;$('sluit').onclick=()=>$('vraag').close();
function turn([x,z]){g.yaw=Math.atan2(g.pos[0]-x,g.pos[1]-z);}
function step(dt){
 if(trip){
  const point=trip.way[0],d=distance(point),t=d?Math.min(1,dt*4.45/d):1;
  const next=g.pos.map((v,i)=>v+(point[i]-v)*t);
  if(!clear(g.city.free,g.pos,next)){trip=null;notice('De doorgang is geblokkeerd.');return;}
  if(d>.004)turn(point);
  g.pos=next;
  if(t===1){
   trip.way.shift();
   if(!trip.way.length){
    const id=trip.id;trip=null;turn(stops[id].look);
    // A narrower vertical field of view on landscape screens puts the
    // clock and the stop name under the HUD unless we look up a little.
    const wide=ui.canvas.clientWidth>=ui.canvas.clientHeight;
    pitch=({bieb:.126,plein:wide ? .116 : -.122,bus:wide ? -.058 : -.16,pc:-.044,wall:-.067,splitsing:-.19})[id];
    save();
   }
  }
  return;
 }
 const active=(a,b)=>Number(held.has(a)||held.has(b));
 g.yaw+=(active('arrowleft')-active('arrowright'))*dt*1.84;
 const f=active('w','arrowup')-active('s','arrowdown'),s=active('d')-active('a');
 const v=dt*3.75/Math.max(1,Math.hypot(f,s)),c=Math.cos(g.yaw),sn=Math.sin(g.yaw);
 const [x,z]=g.pos;
 if(g.city.free(x+v*(c*s-sn*f),z))g.pos[0]+=v*(c*s-sn*f);
 if(g.city.free(g.pos[0],z-v*(c*f+sn*s)))g.pos[1]-=v*(c*f+sn*s);
}
addEventListener('keydown',e=>{
 if(!playing||$('vraag').open)return;
 const k=e.key.toLowerCase();
 if(k==='escape')return menu();
 if(k==='e')return interact();
 if(!['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k))return;
 e.preventDefault();trip=null;held.add(k);if(!e.repeat)step(.032);
});
addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
if(frameMeter)addEventListener('visibilitychange',()=>{if(!document.hidden)last=performance.now();});
addEventListener('blur',()=>{held.clear();save();});
addEventListener('pagehide',save);
for(const b of $('pad').children){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);trip=null;held.add(b.dataset.key);step(.04);};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(b.dataset.key);
}
ui.canvas.onpointerdown=e=>{if(!playing)return;trip=null;ui.canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];};
ui.canvas.onpointermove=e=>{
 if(!drag)return;g.yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-.74,Math.min(.74,pitch-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY];
};
ui.canvas.onpointerup=ui.canvas.onpointercancel=()=>drag=null;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
$('rust').checked=motion.matches;
motion.addEventListener('change',e=>{$('rust').checked=e.matches;});
if(perfEnabled){
 const panel=document.createElement('section');panel.className='frame-meter';panel.setAttribute('aria-label','Lokale frametijdmeting');
 panel.innerHTML='<strong>Lokale frametijdmeting</strong><output id="frame-report" aria-live="polite">Start de meetroute voor metingen.</output><p>Frame-interval in ms; uitschieter is langer dan 50 ms.</p><details><summary>Vaste meetroute</summary><p>TUIN-01, groep 7, start vers op Leeshof. Volg de bestemmingsknoppen in volgorde: Kruising → Woonstraat → Marktplein → Buurthuis → Leeshof. Draai op elke stop één rustige 360°-ronde. Meting leest geen oude save en schrijft geen voortgang weg.</p></details><button type="button" id="frame-reset">Reset meting</button>';
 document.body.append(panel);
 panel.querySelector('#frame-reset').onclick=()=>{frameMeter.reset();last=performance.now();panel.querySelector('#frame-report').textContent=playing?'Meting opnieuw gestart.':'Start de meetroute voor metingen.';};
}
let natureTime=0,savedAt=0;
function frame(ms){
 const interval=last?ms-last:0;let dt=Math.min(interval/1000,.26);last=ms;
 if(frameMeter&&playing&&!document.hidden&&interval>0){
  const phase=trip?'lopen':(drag||held.has('arrowleft')||held.has('arrowright'))?'draaien':(held.has('w')||held.has('s')||held.has('a')||held.has('d'))?'lopen':'stilstand';
  frameMeter.record(interval,phase);
  if(ms-meterPaint>500){
   const report=frameMeter.report(),all=report.all,renderer=ui.stats().mode,out=document.getElementById('frame-report');
   const phases=Object.entries(report.phases).filter(([,v])=>v.count).map(([name,v])=>name+' '+v.medianMs.toFixed(1)+'/'+v.p95Ms.toFixed(1)+' ms').join(' · ');
   const fmt=value=>value===null?'—':value.toFixed(1);
   if(out)out.textContent=all.count<30?renderer+' · '+all.count+' frames verzameld':renderer+' · n='+all.count+' · mediaan '+fmt(all.medianMs)+' · p95 '+fmt(all.p95Ms)+' · >50ms '+all.outliers+' · max '+fmt(all.maxMs)+' · '+phases;
   meterPaint=ms;
  }
 }
 if(playing&&!$('vraag').open){
  if(!$('rust').checked&&!motion.matches&&!document.hidden)natureTime+=dt;
  while(dt>0){step(Math.min(dt,.032));dt-=.032;}
  if(ms-savedAt>900){save();savedAt=ms;}
  refresh();
 }
 ui.draw(g,pitch,$('rust').checked||motion.matches?0:natureTime);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
