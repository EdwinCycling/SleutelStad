import {AnimationMixer,LoopOnce,LoopRepeat,Color as TColor} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';

const speeds=Object.freeze({leraar:.967059,zakkenroller:1.278461,wijkagent:.967059,buurtbewoner:0,'fien-bouwer':.95,'bouwer-variant':.95,'bouwer-variant-b':.95});
const loader=new GLTFLoader();
export function characterPath(role,webgl){
 if(!Object.hasOwn(speeds,role))throw Error('Onbekend personage.');
 return new URL('./models/personages/'+role+(webgl?'':'-Lite')+'.glb',import.meta.url);
}

// Each actor owns its own asset instance, skeleton and mixer.
export function mountCharacter(node,proxy,role,{webgl,load=url=>loader.loadAsync(url.href),warn=console.warn,onChange}){
 const sitting=role==='buurtbewoner', idle=sitting?'SitIdle':'Idle', greet=sitting?'SitGreet':'Greet';
 const shopkeeper=role==='fien-bouwer'||role.startsWith('bouwer-variant');
 const required=sitting?[idle,greet]:[idle,'Walk',greet];
 let model=null,mixer=null,actions={},current=null,greeting=false,canShow=webgl,disposed=false;
 const materials=new Map();
 function switchTo(name){
  if(current===name||!actions[name])return;
  if(current)actions[current].fadeOut(.16);
  current=name;
  const action=actions[name];action.reset();
  if(name===greet){action.setLoop(LoopOnce,1);action.clampWhenFinished=true;}
  else action.setLoop(LoopRepeat,Infinity);
  action.setEffectiveTimeScale(1).setEffectiveWeight(1).play();
  if(name!==idle||mixer.time>0)action.fadeIn(.16);
  onChange?.(name);
 }
 const disposeAsset=root=>{
  const geometries=new Set(),mats=new Set(),skeletons=new Set(),textures=new Set();
  root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);
   for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){
    mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
   }});
  for(const resources of [skeletons,geometries,mats,textures])for(const asset of resources)asset.dispose?.();
 };
 const ready=Promise.resolve().then(()=>load(characterPath(role,webgl))).then(g=>{
  if(disposed){disposeAsset(g.scene);return false;}
  const clips=new Map(g.animations.map(clip=>[clip.name,clip]));
  if(!required.every(name=>clips.has(name)))throw Error('Een vereiste animatie ontbreekt.');
  model=g.scene;model.name=role+'-model';
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return;
   o.material=o.material.clone();const pool=materials.get(o.material.name)??[];pool.push(o);materials.set(o.material.name,pool);
   o.castShadow=true;o.receiveShadow=!(shopkeeper&&o.material.name.startsWith('Huid · fijn kleurverloop'));o.frustumCulled=false;
   o.userData.renderRealGeometry=true;o.userData.realSkin=true;
  });
  node.add(model);
  model.visible=canShow;proxy.visible=!canShow;
  mixer=new AnimationMixer(model);
  for(const name of required)actions[name]=mixer.clipAction(clips.get(name));
  mixer.addEventListener('finished',({action})=>{
   if(action===actions[greet]&&greeting){greeting=false;switchTo(idle);}
  });
  switchTo(idle);mixer.update(0);return true;
 }).catch(error=>{proxy.visible=true;warn('Personage niet geladen:',role,error.message);return false;});
 return {
  ready,
  dispose(){
   disposed=true;
   if(!model)return;
   mixer.stopAllAction();mixer.uncacheRoot(model);
   node.remove(model);disposeAsset(model);materials.clear();actions={};mixer=null;model=null;
  },
  get motion(){return current??'fallback';},
  update(dt,{distance=0,speed=0}={}){
   if(!mixer)return;
   canShow=webgl||greeting||distance<10.5||(canShow&&distance<12);
   model.visible=canShow;proxy.visible=!canShow;
   if(!greeting){
    switchTo(!sitting&&speed>.19?'Walk':idle);
    if(current==='Walk')actions.Walk.setEffectiveTimeScale(Math.max(.24,Math.min(2.65,speed/speeds[role])));
   }
   if(canShow)mixer.update(Math.max(0,Math.min(dt,.07)));
  },
  greet(){
   if(!mixer||greeting)return;
   greeting=true;switchTo(greet);
  },
  tintApron(color){
   model?.traverse(mesh=>{
    if(!mesh.isSkinnedMesh||!mesh.name.toLowerCase().includes('schort'))return;
    mesh.material.color.lerp(new TColor(color),.16);
   });
  },
  recolor(palette={}){
   let changed=false;
   for(const [name,color] of Object.entries(palette)){
    if(typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||!materials.has(name))continue;
    for(const mesh of materials.get(name)){
     const existing=mesh.material;mesh.material=existing.clone();mesh.material.color.set(color);existing.dispose();changed=true;
    }
   }
   return changed;
  }
 };
}
