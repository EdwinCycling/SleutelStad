import * as T from './vendor/three.module.min.js';
import {nativePiece} from './props.js';
import {canvasRenderer} from './fallback.js';
import {parts} from './groen-kit.js';
import {catalog} from './catalogus-data.js';
import {layout,tiles,center,end} from './straat-plan.js';
const $=q=>document.querySelector(q);
const market=new URLSearchParams(location.search).get('pad')==='markt';
$('#name').textContent=market?'Marktsteeg':'Geveltuinen';
$('#other').href='straat.html?pad='+(market?'tuin':'markt');
$('#other').textContent=market?'Geveltuinen ↗':'Marktsteeg ↗';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),renderer=canvasRenderer(),canvas=renderer.domElement;
$('#view').append(canvas);
const dummy=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
function surface(field,data,x=0,z=0){
 const o=new T.Mesh(dummy,mat);o.userData[field]=data;o.position.set(x,0,z);scene.add(o);
}
surface('streetFaces',tiles(market));
async function build(){
 const index=new Map((await catalog()).items.map(o=>[o.id,o]));
 await Promise.all(layout(market).map(async ({id,x,y,z,yaw})=>{
  const o=index.get(id);
  if(o.generator){
   const botany=parts(id,o.seed).map(q=>({...q,v:new T.Vector3(...q.a),w:new T.Vector3(...q.b),
    shade:'#'+new T.Color(q.color).multiplyScalar(.51).getHexString()}));
   surface('botany',botany,x,z);return;
  }
  const item=await nativePiece(o.variants.lite.path.slice('models/'.length));
  item.position.set(x,y,z);item.rotation.y=yaw;
  scene.add(item);
 }));
}
let s=0,yaw=0,pitch=.09,auto=0,last=0,drag,dirty=true;
const keys=new Set(),go=$('#go');
function stop(){auto=0;go.textContent=s>=end?'Teruglopen':'Wandel';}
function step(time){
 const dt=Math.min(.16,(time-last)/1000);last=time;
 const move=auto||Number(keys.has('w'))-Number(keys.has('s'));
 const look=Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight'));
 if(move||look||dirty){
  yaw+=dt*look*1.5;s=T.MathUtils.clamp(s+dt*move*3,0,end);
  if(auto&&(s===0||s===end))stop();
  const x=center(market,s);
  camera.position.set(x,1.62,-s);
  const angle=Math.atan((center(market,s+2)-center(market,s-2))/4);
  camera.rotation.set(pitch,yaw-angle,0,'YXZ');
  renderer.render(scene,camera);
  $('#distance').textContent=s.toFixed(1).replace('.',',')+' / 18 m';
  dirty=false;
 }
 requestAnimationFrame(step);
}
function resize(){
 const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.fov=Math.min(101,Math.max(66,Math.atan(.59/camera.aspect)*115));
 camera.updateProjectionMatrix();renderer.setSize(w,h);dirty=true;
}
function press(k){stop();keys.add(k);}
function release(){keys.clear();drag=null;}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
onkeydown=e=>{if(['w','s','ArrowLeft','ArrowRight'].includes(e.key))press(e.key)};
onkeyup=e=>keys.delete(e.key);
onblur=()=>{release();stop()};
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw+=(e.clientX-drag.clientX)*.005;
 pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.004,-.61,.86);
 drag=e;dirty=true;
};
go.onclick=()=>{
 if(auto){stop();return}
 auto=s>=end?-1:1;yaw=0;pitch=.09;go.textContent='Pauze';
};
onresize=resize;resize();
build().then(()=>requestAnimationFrame(step)).catch(()=>$('#distance').textContent='Laden mislukt');
