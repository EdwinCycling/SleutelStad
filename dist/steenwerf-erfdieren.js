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
 const walk=animations.find(a=>a.name==='Walk')??(part.activity==='Stap'?clip:null);
 if(walk)mixer.clipAction(walk).setEffectiveWeight(walk===clip?1:0).play();
 mixer.clipAction(clip).play();
 const idle=animations.find(a=>a.name==='Idle');
 if(idle)mixer.clipAction(idle).setEffectiveWeight(0).play();
 scene.userData.erfdier={detail:high&&part.fullPath?'full':'lite',mixer,duration:clip.duration,feed:mixer.clipAction(clip),idle:idle?mixer.clipAction(idle):null,walk:walk?mixer.clipAction(walk):null};
 return scene;
}
export function animateYardAnimal(piece,t){
 const a=piece.object.userData.erfdier;
 if(!a)return false;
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
