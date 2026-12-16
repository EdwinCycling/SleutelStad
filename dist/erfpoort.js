import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {portalTravel} from './route-guidance.js';

export const CITY_PORTAL={x:7.55,z:-14.17,yaw:-Math.PI/2};
export const YARD_PORTAL={x:4.15,z:-10.25,yaw:0};

const sources=new Map();
export function mountErfpoort(T,scene,{x,z,yaw,webgl=true,y=0}){
 const variant=webgl?'erfpoort.glb':'erfpoort-Lite.glb';
 const frame=new T.Group();frame.name='Erfpoort · open reiscapsule';frame.position.set(x,y,z);frame.rotation.y=yaw;scene.add(frame);
 const metal=new T.MeshStandardMaterial({color:'#3b4643',metalness:.45,roughness:.43});
 const brass=new T.MeshStandardMaterial({color:'#bd985b',metalness:.59,roughness:.36});
 const rubber=new T.MeshStandardMaterial({color:'#283532',roughness:.88});
 const light=new T.MeshBasicMaterial({color:'#f9ce79'});
 function mesh(g,m,y,yaw=0){
  const o=new T.Mesh(g,m);o.position.y=y;o.rotation.y=yaw;
  o.userData.renderRealGeometry=true;frame.add(o);return o;
 }
 for(const [y,h] of [[.043,.08],[2.43,.17]]){
  mesh(new T.CylinderGeometry(.96,.95,h,36),metal,y);
  mesh(new T.CylinderGeometry(.976,.976,.027,36),brass,y+(y<1?.049:-.086));
  const ring=mesh(new T.TorusGeometry(.90,.024,8,36),light,y+(y<1?.066:-.103));ring.rotation.x=Math.PI/2;
 }
 mesh(new T.CylinderGeometry(.81,.81,.032,36),rubber,.105);
 const glass=new T.MeshBasicMaterial({color:'#80a99f',side:T.DoubleSide,transparent:true,opacity:.27,depthWrite:false});
 mesh(new T.CylinderGeometry(.91,.91,2.24,32,1,true,1.30,Math.PI*2-2.60),glass,1.23);
 for(const a of [-2.32,-1.31,1.31,2.32,Math.PI]){
  const spine=mesh(new T.BoxGeometry(.061,2.24,.103),brass,1.24,a);
  spine.position.x=Math.sin(a)*.889;spine.position.z=Math.cos(a)*.889;
 }
 const fallback=new T.Group();
 for(const child of [...frame.children])fallback.add(child);
 frame.add(fallback);
 let mixer,action,active=false;
 if(!sources.has(variant)) sources.set(variant,new GLTFLoader().loadAsync(new URL('./models/erfpoort/'+variant,import.meta.url).href));
 frame.userData.ready=sources.get(variant).then(g=>{
  const clip=g.animations.find(a=>a.name==='Transport');
  if(!clip||clip.duration<1)return false;
  const model=g.scene.clone(true);model.name='Astra · Erfpoort';
  model.traverse(o=>{if(o.isMesh){o.userData.renderRealGeometry=true;o.castShadow=true;o.receiveShadow=true;}});
  fallback.removeFromParent();frame.add(model);
  mixer=new T.AnimationMixer(model);action=mixer.clipAction(clip);
  action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();mixer.update(0);action.paused=true;return true;
 }).catch(()=>false);
 frame.userData.activate=()=>{
  if(!mixer||active)return false;
  active=true;action.reset().play();
  const start=performance.now();
  function frameStep(now){
   const elapsed=Math.min(1.1,(now-start)/1000);
   action.time=elapsed;mixer.update(0);
   if(elapsed<1.1)requestAnimationFrame(frameStep);
   else {action.reset().play();mixer.update(0);action.paused=true;active=false;}
  }
  requestAnimationFrame(frameStep);return true;
 };
 return frame;
}

export function mountPortalTravel({save,heading,onStart=()=>false}){
 const dialog=document.createElement('dialog');
 dialog.className='portal-trip';dialog.setAttribute('aria-label',heading);
 const effect=document.createElement('div');effect.className='portal-trip-effect';effect.setAttribute('aria-hidden','true');
 for(let i=0;i<5;i++)effect.append(document.createElement('i'));
 const text=document.createElement('p');text.setAttribute('role','status');text.textContent=heading;
 dialog.append(effect,text);document.body.append(dialog);
 dialog.addEventListener('cancel',e=>e.preventDefault());
 addEventListener('pageshow',e=>{if(e.persisted&&dialog.open)dialog.close();});
 let go;
 const init=()=>portalTravel({save,open:()=>{dialog.dataset.scene=String(onStart());dialog.showModal();},reduce:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,navigate:href=>location.assign(href)});
 go=init();
 addEventListener('pageshow',e=>{if(e.persisted)go=init();});
 return href=>go(href);
}

// Use the same animated mesh on an isolated stage during the short journey. This
// keeps the effect smooth on laptops while the neighbourhood is normally costly.
const previews=new WeakMap();
export function renderErfpoortFrame(renderer,camera,frame){
 let preview=previews.get(frame);
 if(!preview){
  preview=new T.Scene();preview.background=new T.Color('#203634');
  const sky=new T.HemisphereLight('#fff0d4','#506b72',2.45),key=new T.DirectionalLight('#fff1d2',2.1);
  key.position.set(frame.position.x-2,frame.position.y+4,frame.position.z+2.6);
  const floor=new T.Mesh(new T.CircleGeometry(22,40),new T.MeshStandardMaterial({color:'#293e39',roughness:.8}));
  floor.rotation.x=-Math.PI/2;floor.position.copy(frame.position);floor.position.y-=.03;
  preview.add(sky,key,floor);previews.set(frame,preview);
 }
 const parent=frame.parent;
 preview.add(frame);
 try{renderer.render(preview,camera);}finally{parent?.add(frame);}
}
