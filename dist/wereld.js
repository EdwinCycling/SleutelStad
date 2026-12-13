import {makeKit} from './world-kit.js';
import {neighborhood,curveSamples} from './bends.js';
import {generate,normalizeSeed,version,origin,depth,chunkIndex,shortSave,loadSave,walkHeight} from './world-code.js';
const edition=new URLSearchParams(location.search).get('regels');
const rules=edition==='4'?4:edition==='1'?1:edition==='2'?2:3;
const $=id=>document.getElementById(id);
let w;
try{w=makeKit($('world'),rules);}catch(e){$('error').textContent='De 3D-wereld kon in deze browser niet worden geopend.';throw e;}
let seed='TUIN-01', playing=false, state={x:0,z:5,floor:0,yaw:0,key:false,gate:false}, visualFloor=0, input=new Set(), dragging=null;
let tour=null,tip=0;
const hof=rules===4;
const tips=['Avontuur · Kies een boek met een kaart en volg de reis van de hoofdpersoon.','Natuur · Zoek een vogelgids en herken drie vogels uit je buurt.','Geschiedenis · Zoek een oude stadskaart. Welke straat bestaat nog?'];
let now=0,tick=0,stored=0,last='',closedToast=0,radarUntil=0,radarTick=0;
const saveName=()=> 'sleutelstad:wereldproef:v'+rules+':'+seed;
const d=(x,z)=>Math.hypot(x-state.x,z-state.z);
const toast=t=>{$('toast').textContent=t;closedToast=now+4;};
function save(visible=false){
 const raw=shortSave(seed,state,rules);
 try{
  if(last!==raw||visible)localStorage.setItem(saveName(),raw);
  last=raw;stored=new TextEncoder().encode(raw).length;
  if(visible)toast('Opgeslagen: '+stored+' bytes aan voortgang.');
 }catch{stored=null;if(visible)toast('Deze browser staat lokaal opslaan niet toe.');}
 refresh();
}
function refresh(){
 const i=chunkIndex(state.z);const inAtrium=state.z>origin;const p=w.zones.get(i)?.plan??generate(seed,i,rules);
 const sq=rules>=2&&!inAtrium?neighborhood(p).square:null, square=sq&&d(...sq)<2.7;
 $('seedbadge').textContent=seed+' · REGELS V'+rules;$('district').textContent=inAtrium?'Atrium':({tuin:'Tuin',passage:'Passage',hof:'Woonhof'}[p.variant])+' '+(i+1)+(square?' · plein':'');
 if(hof&&state.x>5.5)$('district').textContent=state.x>18?'Buurtbieb':w.court.label;
 $('loaded').textContent=w.zones.size;$('size').textContent=stored===null?'—':stored+' B';
 $('objective').textContent=state.gate?(inAtrium?'De poort is open. Verken de wijk.':(square?'Beide routes komen hier samen.':'Volg het pad naar een volgend stadsdeel')):state.key?'Breng de sleutel naar de poort beneden':'Zoek de sleutel op de galerij';
 if(hof&&state.x>5.5)$('objective').textContent=state.x>18?'Bekijk het scherm bij de balie':'Loop onder de boog naar de bieb';

}
const mg=$('map').getContext('2d');
const ping=()=>{radarUntil=now+4.4;map();};
function map(){
 const on=playing&&now<radarUntil;$('radar').hidden=!on;if(!on)return;
 mg.clearRect(0,0,228,228);mg.save();mg.beginPath();mg.arc(114,114,111,0,Math.PI*2);mg.clip();mg.fillStyle='#192d30';mg.fillRect(0,0,228,228);mg.translate(114,114);mg.rotate(state.yaw);mg.scale(7,7);mg.translate(-state.x,-state.z);
 const route=(line,color,width)=>{mg.strokeStyle=color;mg.lineWidth=width;mg.lineCap='round';mg.lineJoin='round';mg.beginPath();mg.moveTo(...line[0]);for(const p of line.slice(1))mg.lineTo(...p);mg.stroke();};
 const mark=(x,z,c,r)=>{mg.fillStyle=c;mg.beginPath();mg.arc(x,z,r,0,Math.PI*2);mg.fill();};
 mg.fillStyle='#586963';mg.fillRect(-5.65,-10.52,11.3,12.2);route([[0,1.6],[0,-12]],'#b9aa89',2); 
 if(hof){route([[0,5],[23,5]],'#efbc7e',1.55);mark(23,5,'#ffed9d',.53);}
 if(!state.gate)route([[-1.42,-11.65],[1.42,-11.65]],'#9febd8',.4);
 if(!state.key&&!state.gate)mark(0,-8.4,'#ffc47f',.36);
 for(const {plan} of w.zones.values()){
  if(rules>=2){const n=neighborhood(plan);for(const q of [n.arrival,n.branchL,n.branchR,n.depart])route(curveSamples(q,6),'#b6a58a',1.55);mark(...n.square,'#cbf0b0',.46);}
  else route(plan.path,'#b6a58a',1.55);
 }
 mg.restore();mg.strokeStyle='#c8e7c888';mg.lineWidth=2;mg.beginPath();mg.arc(114,114,111,0,Math.PI*2);mg.stroke();mg.fillStyle='#fff3d4';mg.beginPath();mg.moveTo(114,104);mg.lineTo(108,120);mg.lineTo(120,120);mg.closePath();mg.fill();
}
function showMenu(){tour=null;$('tour').hidden=true;if(playing)save();playing=false;input.clear();dragging=null;for(const id of ['hud','aim','bar','use','touch','radar'])$(id).hidden=true;$('panel').hidden=false;$('toast').textContent='';}
function begin(raw){
 try{seed=normalizeSeed(raw);}catch(e){$('error').textContent=e.message;return;}
 let sv;try{
  const raw=localStorage.getItem(saveName());
  sv=loadSave(raw,seed,rules);
  if(!raw&&rules===3)sv=loadSave(localStorage.getItem('sleutelstad:wereldproef:v2:'+seed),seed,2);
 }catch{}
 state=sv??{x:hof?4.65:0,z:5,floor:0,yaw:hof?-Math.PI/2:0,key:false,gate:false};visualFloor=state.floor;playing=true;input.clear();last='';stored=0;
 w.stream(seed,state.z,state.gate);
 if(sv&&!w.free(state.x,state.z)){
   const oldX=state.x,oldZ=state.z;
   outer:for(let r=.25;r<=4;r+=.25)for(let k=0;k<12;k++){const a=k*Math.PI/6,x=oldX+r*Math.cos(a),z=oldZ+r*Math.sin(a);
    if(w.free(x,z)){state.x=x;state.z=z;break outer;}
   }
 }
 w.gate.position.y=state.gate?3:0;w.key.visible=!state.key&&!state.gate;
 $('panel').hidden=true;$('error').textContent='';for(const id of ['hud','bar','aim'])$(id).hidden=false;
 $('touch').hidden=!matchMedia('(pointer:coarse)').matches;$('stage').focus({preventScroll:true});save();
 if(sv)toast(sv.gate?'Je bent terug in dezelfde wijk. De poort is nog open.':'Voortgang van '+seed+' opgehaald.');
 else toast(hof?'Door de boog naar de buurtbieb. Kies Wandel mee of loop zelf.':'Loop het atrium in en neem een trap.');
 if(rules>=2&&!hof)ping();
}
function target(){if(hof&&d(23.5,5)<1.66)return 'book';if(!state.key&&!state.gate&&state.floor>2.65&&d(0,-8.4)<1.50)return 'key';
 if(!state.gate&&state.floor<.5&&d(0,-11.5)<2.05)return 'gate';
 return null;
}
function use(){switch(target()){
 case 'book':toast(tips[tip++%tips.length]);break;
 case 'key':state.key=true;w.key.visible=false;toast('Sleutel gevonden! De poort staat achterin, beneden.');save();break;
 case 'gate':
  if(!state.key){toast('De sleutel ligt boven op de galerij.');break;}
  state.key=false;state.gate=true;w.stream(seed,state.z,true);toast('Poort open. Je voortgang is opgeslagen.');save();if(rules>=2)ping();break;
}}
$('seedform').onsubmit=e=>{e.preventDefault();begin($('seed').value);};
document.querySelectorAll('[data-seed]').forEach(x=>x.onclick=()=>begin(x.dataset.seed));
$('radarBtn').onclick=ping;$('choose').onclick=showMenu;$('save').onclick=()=>save(true);$('use').onclick=use;
const keys=['w','a','s','d','arrowright','arrowleft','arrowup','arrowdown','e','r','escape'];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!playing||!keys.includes(k))return;e.preventDefault();
 if(k==='escape'&&!e.repeat){showMenu();return;}if(k==='r'){if(!e.repeat)ping();return;}if(k==='e'){if(!e.repeat)use();return;}tour=null;input.add(k);if(!e.repeat)move(.048);});
addEventListener('keyup',e=>input.delete(e.key.toLowerCase()));addEventListener('blur',()=>{input.clear();dragging=null;});
addEventListener('pagehide',()=>{if(playing)save();});
for(const el of $('touch').querySelectorAll('[data-key]')){
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);tour=null;input.add(el.dataset.key);move(.048);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>input.delete(el.dataset.key));
}
const surface=w.renderer.domElement;let pitch=0;
surface.addEventListener('pointerdown',e=>{if(playing){surface.setPointerCapture(e.pointerId);tour=null;dragging=[e.clientX,e.clientY];}});
surface.addEventListener('pointermove',e=>{if(!playing||!dragging)return;state.yaw-=(e.clientX-dragging[0])*.005;pitch=Math.max(-.55,Math.min(.55,pitch-(e.clientY-dragging[1])*.004));tour=null;dragging=[e.clientX,e.clientY];});
for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,()=>dragging=null);
function can(x,z){if(!state.gate&&z<-11.24)return false;if(state.floor>2.7&&state.z<-7.15&&state.z>-9.55&&(z<-9.50||z>-7.09&&Math.abs(x)<3.15))return false;return w.free(x,z);}
// Short, interruptible guided walks share the same collision checks as free movement.
const stops=[4.65,11.25,19.63,22.55];
$('tour').onclick=()=>{
 if(tour!==null){tour=null;return;}
 tour=stops.find(x=>x>state.x+.09)??stops[0];
 pitch=tour===stops[0]?0:-.035;
};
function guide(dt){
 const button=$('tour');
 button.hidden=state.x<3.6||Math.abs(state.z-5)>.62||state.x>22.95;
 const text=tour!==null?'Stop':state.x>=22.46?'Terug naar atrium':state.x>=19.54?'Naar balie':state.x>=11.16?'Naar binnen':'Wandel mee';
 if(button.textContent!==text)button.textContent=text;
 if(tour===null)return;
 const dx=tour-state.x,dz=5-state.z,len=Math.hypot(dx,dz);
 const step=Math.min(3.45*dt,len);
 if(len<.003){tour=null;save();return;}
 state.yaw=dx<0?Math.PI/2:-Math.PI/2;
 const x=state.x+step*dx/len,z=state.z+step*dz/len;
 if(!can(x,z)){tour=null;toast('De weg is bezet. Loop zelf even verder.');return;}
 state.x=x;state.z=z;
}
function move(dt){
 if(hof)guide(dt);
 state.yaw+=((input.has('arrowleft')?1:0)-(input.has('arrowright')?1:0))*1.90*dt;
 state.yaw=Math.atan2(Math.sin(state.yaw),Math.cos(state.yaw));
 const f=(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0),t=(input.has('d')?1:0)-(input.has('a')?1:0);
 const speed=3.45*dt/Math.max(1,Math.hypot(f,t)),x=state.x+(-Math.sin(state.yaw)*f+Math.cos(state.yaw)*t)*speed,z=state.z+(-Math.cos(state.yaw)*f-Math.sin(state.yaw)*t)*speed;
 if(can(x,state.z))state.x=x;if(can(state.x,z))state.z=z;
 state.floor=walkHeight(state.x,state.z,state.floor);visualFloor+=(state.floor-visualFloor)*Math.min(1,dt*9);
 const k=target(),btn=$('use');btn.hidden=!k;
 const label=k==='book'?'Leestip · E':k==='key'?'Pak de wijksleutel · E':k==='gate'?(state.key?'Open de poort · E':'De poort zit op slot · E'):'';
 if(btn.textContent!==label)btn.textContent=label;
}
w.stream(seed,state.z,false);
$('rulelabel').textContent=rules===3?'WERELDPROEF 03 / STADSBOUWDOOS':rules===2?'WERELDPROEF 02 / STRATEN MET BOCHTEN':'WERELDPROEF 01 / EERSTE STRATENPLAN';
$('previous').textContent=rules===3?'Vorige wereldproef (02)':rules===2?'Open de eerste Wereldproef':'Open de Stadsbouwdoos (03)';
$('previous').href=rules===3?'./wereld.html?regels=2':rules===2?'./wereld.html?regels=1':'./wereld.html';
if(hof){
 $('hofLink').hidden=true;
 $('rulelabel').textContent='WERELDPROEF 04 / DE BUURTBIEB';
 $('previous').textContent='Stadsbouwdoos (03)';$('previous').href='./wereld.html';
 document.querySelector('.sheet h1').innerHTML='Loop de <span>buurtbieb</span> in.';
 document.querySelector('.sheet p').textContent='Ga door de boog, ontdek de leeszaal en haal een leestip bij de balie. Draai om voor de trap en de wijksleutel in het atrium.';
 document.querySelector('[data-seed="TUIN-01"] small').textContent='Via het ommuurde leeshof';
 document.querySelector('[data-seed="PLEIN-02"] small').textContent='Langs de boekenmarkt';
}
let lastFrame=performance.now(), prevRender='', lastDraw=0;
function frame(ms){
 const dt=Math.min(.07,(ms-lastFrame)/1000);lastFrame=ms;now=ms/1000;
 if(playing){
  move(dt);w.stream(seed,state.z,state.gate);
 w.gate.position.y+=((state.gate?3:0)-w.gate.position.y)*Math.min(1,dt*5);
  w.camera.position.set(state.x,1.66+visualFloor,state.z);w.camera.rotation.order='YXZ';w.camera.rotation.set(pitch,state.yaw,0);
  if(now>closedToast&&$('toast').textContent)$('toast').textContent='';
  if(now-tick>1.2){save();tick=now;}
  if(now-radarTick>.065){map();radarTick=now;}
 }else{if(hof){w.camera.position.set(6,1.78,4.2);w.camera.lookAt(15,1.97,5);}else{w.camera.position.set(1.7,2.52,6);w.camera.lookAt(-.8,2.86,-6);}}
 if(hof){
  const world=$('world');
  world.dataset.positie=[state.x,state.z].map(x=>x.toFixed(2)).join(',');
  if(world.dataset.hof==='fout')$('objective').textContent='Een model ontbreekt. Vernieuw de pagina.';
 }
 const view=[$('world').dataset.hofGeladen,...w.camera.position.toArray(),...w.camera.quaternion.toArray(),w.camera.aspect,$('world').clientWidth,$('world').clientHeight,$('world').dataset.blenderModels,$('world').dataset.bouwdoosRevision,w.gate.position.y.toFixed(2),w.key.visible,seed,playing].join('|');
 if(view!==prevRender||ms-lastDraw>950){prevRender=view;lastDraw=ms;w.updateDetail?.(w.camera.position);w.renderer.render(w.scene,w.camera);}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
