import {horseJumpTuck} from './steenwerf-springen.js';
import {farmAnimalRoute,farmAnimalPose} from './steenwerf-erfleven.js';
import { AnimationMixer } from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';
const loader=new GLTFLoader(), sources=new Map();
export async function makeYardAnimal(part, high=false){
 const url=new URL('./models/'+(high&&part.fullPath?part.fullPath:part.modelPath),import.meta.url);
 if(!sources.has(url.href))sources.set(url.href,fetch(url).then(r=>{
  if(!r.ok)throw Error('Diermodel ontbreekt');
  return r.arrayBuffer();
 }).catch(e=>{sources.delete(url.href);throw e;}));
 // Parse a fresh skeleton every time, not a shallow clone of a skin.
 const {scene,animations}=await loader.parseAsync(await sources.get(url.href),new URL('.',url).href);
 const clip=animations.find(a=>a.name===part.activity||a.name.endsWith('.'+part.activity));
 if(!clip)throw Error('De dieranimatie ontbreekt');
 scene.traverse(o=>{
  if(o.isMesh){o.userData.renderRealGeometry=true;o.userData.realSkin=o.isSkinnedMesh;o.castShadow=true;o.receiveShadow=true;}
 });
 if(part.activity==='Stap'){
  const travel=clip.tracks.find(t=>t.name==='Loop.position');
  if(travel)for(let i=2;i<travel.values.length;i+=3)travel.values[i]=0;
 }
 const mixer=new AnimationMixer(scene);
 if(part.smallGate){
  const action=mixer.clipAction(clip).play();
  scene.userData.smallGate=fraction=>{action.time=Math.max(0,Math.min(.99999,fraction))*clip.duration;mixer.update(0);};
  scene.userData.smallGate(0);
  return scene;
 }
 const walk=animations.find(a=>a.name==='Walk'||a.name==='Hop')??(part.activity==='Stap'?clip:null);
 if(walk)mixer.clipAction(walk).setEffectiveWeight(walk===clip?1:0).play();
 mixer.clipAction(clip).play();
 const idle=animations.find(a=>a.name==='Idle');
 if(idle)mixer.clipAction(idle).setEffectiveWeight(0).play();
 scene.userData.erfdier={small:part.smallAnimal===true,wheel:part.smallWheel===true,stride:part.smallStride,speed:part.smallSpeed,detail:high&&part.fullPath?'full':'lite',mixer,duration:clip.duration,feed:mixer.clipAction(clip),idle:idle?mixer.clipAction(idle):null,walk:walk?mixer.clipAction(walk):null};
 if(part.horseRide){
  const limb=(...names)=>names.map(name=>scene.getObjectByName(name)).filter(Boolean);
  scene.userData.erfdier.jumpLegs={front:limb('VL','VR'),rear:limb('AL','AR')};
 }
 return scene;
}
export function animateYardAnimal(piece,t){
 const a=piece.object.userData.erfdier;
 if(!a||a.small||a.wheel)return false;
 const route=a.walk?farmAnimalRoute(piece):null;
 if(route){
  const pose=farmAnimalPose(route,t);
  piece.object.position.x=pose.x;
  piece.object.position.z=pose.z;
  piece.object.rotation.y=pose.yaw;
  const chosen=pose.mode==='walk'?a.walk:pose.mode==='feed'?a.feed:a.idle??a.feed;
  for(const action of new Set([a.feed,a.idle,a.walk]))if(action)action.setEffectiveWeight(action===chosen?1:0);
  const clip=chosen.getClip();
  chosen.time=pose.mode==='walk'?(pose.distance/route.speed)%clip.duration:(chosen===a.walk?0:t%clip.duration);
  a.mixer.update(0);
  return true;
 }
 const phase=((piece.ix*41+piece.iz*83)%67+67)%67/67;
 const value=.5+.5*Math.cos((t*.095+phase*.47)*Math.PI*2);
 const weight=Math.min(1,Math.max(0,(value-.15)*2.1));
 a.feed.setEffectiveWeight(a.idle?weight:1);
 a.idle?.setEffectiveWeight(1-weight);
 a.mixer.setTime((t+phase*a.duration)*(1+phase*.10));
 return true;
}


const smallKey=piece=>piece.ix+':'+piece.iz;
const actions=a=>new Set([a.feed,a.idle,a.walk]);
function sample(a,selected,time){
 for(const action of actions(a))if(action)action.setEffectiveWeight(action===selected?1:0);
 selected.time=time%selected.getClip().duration;
 a.mixer.update(0);
}

// Calm, short movements are anchored to the placed cell. Full walks around
// paddocks remain authored paths; these animals never seek across the plot.
export function animateSmallKit(pieces,t,blocked=()=>false){
 const wheels=new Map(),mice=new Map();
 for(const p of pieces){
  if(p.partId==='klein.loopwiel')wheels.set(smallKey(p),p);
  if(p.partId==='klein.muis')mice.set(smallKey(p),p);
 }
 let changed=false;
 for(const p of pieces){
  const a=p.object.userData.erfdier;if(!a?.small&&!a?.wheel)continue;
  const k=smallKey(p),phase=((p.ix*17+p.iz*11)%16+16)%16,run=(t+phase)%9<4.2;
  if(a.wheel){
   sample(a,a.feed,mice.has(k)&&run?(t+phase)*.30:0);changed=true;continue;
  }
  const w=p.partId==='klein.muis'?wheels.get(k):null;
  if(w&&run&&a.walk){
   p.object.position.set(w.x,.04,w.z);
   p.object.rotation.y=(w.turn-1)*Math.PI/2;
   sample(a,a.walk,(t+phase)*3);changed=true;continue;
  }
  const cycle=(t+phase)%9,r=.16,angle=(p.turn??0)*Math.PI/2;
  const motion=cycle>=1&&cycle<7&&a.walk?Math.min(r,(cycle-1)*a.speed):0;
  let x=p.x+Math.sin(angle)*motion,z=p.z+Math.cos(angle)*motion;
  if(w){x=p.x+.22*Math.cos(angle);z=p.z-.22*Math.sin(angle);}
  if(blocked(x,z,p)){x=p.x;z=p.z;}
  const dx=x-p.object.position.x,dz=z-p.object.position.z,step=Math.hypot(dx,dz);
  // Stay at the current tested pose if there is an obstruction; do not jump across it.
  if(!w&&step>.045){p.object.rotation.y=Math.atan2(dx,dz);const speed=a.speed/18;if(!blocked(p.object.position.x+dx/step*speed,p.object.position.z+dz/step*speed,p)){
   p.object.position.x+=dx/step*speed;p.object.position.z+=dz/step*speed;sample(a,a.walk,t);changed=true;continue;
  }}
  p.object.position.set(x,0,z);p.object.rotation.y=angle;
  sample(a,(!w&&step>.001&&a.walk)?a.walk:a.idle??a.feed,t);changed=true;
 }
 return changed;
}


// The horse's transform belongs to its yard cell or to the rider. Only its
// skeleton moves here, so idle and grazing can't lead it through a fence.
export function animateYardHorse(piece,moving,distance,stride,ambientTime=null,jumpProgress=0){
 const a=piece.object.userData.erfdier;
 if(!a)return false;
 if(jumpProgress>0&&jumpProgress<1&&a.jumpLegs){
  sample(a,a.idle??a.feed,0);
  const pose=horseJumpTuck(jumpProgress);
  a.jumpBase??=Object.entries(a.jumpLegs).flatMap(([side,bones])=>
    bones.map(bone=>({side,bone,rest:bone.quaternion.clone()})));
  for(const {side,bone,rest} of a.jumpBase){bone.quaternion.copy(rest);bone.rotateX(pose[side]);}
  return true;
 }
 a.jumpBase=null;
 const clip=moving&&a.walk?a.walk:(ambientTime!==null&&(ambientTime+piece.ix*.79)%14>8?a.feed:a.idle??a.feed);
 const time=moving&&a.walk?distance/Math.max(.15,stride)*clip.getClip().duration:ambientTime??0;
 sample(a,clip,time);
 return true;
}
