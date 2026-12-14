import * as T from './vendor/three.module.min.js';
import {nativePiece} from './props.js';
import {canvasRenderer} from './fallback.js';
import {parts} from './groen-kit.js';
import {catalog} from './catalogus-data.js';
import {layout,tiles,center,end} from './straat-plan.js';
import {chooseStreetRenderer,FIXED_COMPARE_CAMERA,localComparisonEnabled} from './straat-compare.js';
const $=q=>document.querySelector(q);
const comparison=localComparisonEnabled(location);
const market=new URLSearchParams(location.search).get('pad')==='markt';
$('#name').textContent=market?'Marktsteeg':'Geveltuinen';
$('#other').href='straat.html?pad='+(market?'tuin':'markt');
$('#other').textContent=market?'Geveltuinen ↗':'Marktsteeg ↗';
if(comparison){$('#other').href+='&vergelijk=1';$('#comparison').hidden=false;$('#move-controls').hidden=true;$('#help').textContent='Vaste schuine kijkhoek op 14,5 m van 18 m.';}
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
if(comparison){
 const skyLight=new T.HemisphereLight('#fff4d5','#776b5e',2.1),sunLight=new T.DirectionalLight('#fff1ca',2.2);
 sunLight.position.set(-7,11,6);scene.add(skyLight,sunLight);
}
let renderer=canvasRenderer(),canvas=renderer.domElement;
$('#view').append(canvas);
const dummy=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
function surface(field,data,x=0,z=0){
 const o=new T.Mesh(dummy,mat);o.userData[field]=data;o.layers.set(1);o.position.set(x,0,z);scene.add(o);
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
let s=comparison?FIXED_COMPARE_CAMERA.distance:0,yaw=comparison?FIXED_COMPARE_CAMERA.yaw:0,pitch=comparison?FIXED_COMPARE_CAMERA.pitch:.09,auto=0,last=0,drag,dirty=true;
const keys=new Set(),go=$('#go');
function canvasChoice(){
 const element=document.createElement('canvas');
 return {renderer:canvasRenderer(element),canvas:element};
}
function webGLChoice(){
 const element=document.createElement('canvas');
 const context=element.getContext('webgl2',{antialias:true,alpha:false,depth:true});
 if(!context)throw new Error('WebGL2 unavailable');
 const instance=new T.WebGLRenderer({canvas:element,context,antialias:true,alpha:false});
 instance.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
 return {renderer:instance,canvas:element};
}
function setRenderer(mode){
 const oldRenderer=renderer,oldCanvas=canvas;
 const choice=chooseStreetRenderer(mode,{createCanvas:canvasChoice,createWebGL:webGLChoice,verifyWebGL:instance=>{
  instance.setSize(innerWidth,innerHeight);instance.setClearColor('#85bacd',1);instance.render(scene,camera);
  const gl=instance.getContext(),attributes=gl.getContextAttributes();
  return attributes?.depth===true&&gl.isEnabled(gl.DEPTH_TEST);
 }});
 renderer=choice.renderer;canvas=choice.canvas;oldCanvas.replaceWith(canvas);
 if(oldRenderer!==renderer)oldRenderer.dispose?.();
 bindCanvasEvents(canvas);resize();dirty=true;
 $('#renderer-status').textContent=choice.fallback?choice.reason:choice.mode==='webgl2'?'WebGL 2 · dieptetest actief':'Canvas · polygonen gesorteerd';
 for(const button of document.querySelectorAll('[data-renderer]'))button.setAttribute('aria-pressed',String(button.dataset.renderer===choice.mode));
}
if(comparison){
 $('#fixed-view').onclick=()=>{s=FIXED_COMPARE_CAMERA.distance;yaw=FIXED_COMPARE_CAMERA.yaw;pitch=FIXED_COMPARE_CAMERA.pitch;auto=0;dirty=true;};
 for(const button of document.querySelectorAll('[data-renderer]'))button.onclick=()=>setRenderer(button.dataset.renderer);
}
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
function press(k){if(comparison)return;stop();keys.add(k);}
function release(){keys.clear();drag=null;}
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
onkeydown=e=>{if(!comparison&&['w','s','ArrowLeft','ArrowRight'].includes(e.key))press(e.key)};
onkeyup=e=>keys.delete(e.key);
onblur=()=>{release();stop()};
function bindCanvasEvents(target){
 target.onpointerdown=e=>{if(comparison)return;drag=e;target.setPointerCapture(e.pointerId)};
 target.onlostpointercapture=()=>drag=null;
 target.onpointermove=e=>{
 if(!drag)return;
 yaw+=(e.clientX-drag.clientX)*.005;
 pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.004,-.61,.86);
 drag=e;dirty=true;
 };
}
bindCanvasEvents(canvas);
go.onclick=()=>{
 if(auto){stop();return}
 auto=s>=end?-1:1;yaw=0;pitch=.09;go.textContent='Pauze';
};
onresize=resize;resize();
build().then(()=>requestAnimationFrame(step)).catch(()=>$('#distance').textContent='Laden mislukt');
