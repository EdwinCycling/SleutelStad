import {plantPatches} from './stadsnatuur.js';
import {comoSurfaceTexture} from './como-stone.js';
import {finishRelief} from './como-finishes.js';
import {parisScenery} from './paris-quality.js';
const materials=new WeakMap(),textures=new Map();
export function parisAged(T,mesh,type){
 const source=mesh.material;
 if(!source?.isMeshStandardMaterial||!type)return mesh;
 let cache=materials.get(source);
 if(!cache)materials.set(source,cache=new Map());
 if(!textures.has(type))textures.set(type,comoSurfaceTexture(T,type,finishRelief));
 if(!cache.has(type)){
  const {map,bump}=textures.get(type),m=source.clone();
  m.setValues({map,bumpMap:bump,bumpScale:type==='wood'?.012:type==='masonry'?.039:.017,roughness:.86});
  cache.set(type,m);
 }
 mesh.material=cache.get(type);return mesh;
}

export function mountParisScenery(plan,{T,group,owned,box,mat,loadModel,gl,obstacles}){
 if(!plan.ground)return {animate(){}};
 const {west,east}=plan.ground,near=parisScenery().filter(p=>p.x>west&&p.x<=east);
 const detail=new T.Group();detail.name='Décor de rue';group.add(detail);
 const benchWood='#937250',iron='#47554e';
 const pool={rod:new T.CylinderGeometry(.76,1,1,9),bud:new T.SphereGeometry(1,10,7),roof:new T.ConeGeometry(1,1,4)};
 owned.push(...Object.values(pool));
 function small(root,geometry,c,x,y,z,sx,sy,sz){
  const o=new T.Mesh(pool[geometry],mat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=false;root.add(o);return o;
 }
 const living=[];
 for(const spot of near){
  const root=new T.Group();root.position.set(spot.x,spot.y,spot.z);root.rotation.y=spot.angle;detail.add(root);
  const b=(...args)=>box(...args,false,root);
  if(spot.kind==='plane-tree'||spot.kind==='border'){
   const tree=spot.kind==='plane-tree',scale=tree?(spot.district==='seine'?1.06:.92):.79;
   const i0=group.userData.garden?.length??0;
   plantPatches(group,[{id:tree?'linde':'salie',x:spot.x,z:spot.z,y:spot.y,s:scale*(tree?.83:1),angle:spot.angle,seed:spot.seed}],gl);
   const patch=group.userData.garden[i0];
   living.push({spot,root,scale,patch,tree,asset:false,busy:false});
   if(tree)obstacles?.push({x:spot.x,z:spot.z,radius:.24*scale});
   if(!tree){
    // Naturalistic support for small plants; terracotta and rounded iron edging.
    const tub=small(root,'rod','#99826d',0,.03,0,.49,.11,.44);
    if(gl)parisAged(T,tub,'flagstone');
    small(root,'rod','#554e3e',0,.094,0,.433,.049,.387);
   }else{
    small(root,'rod','#7b7966',0,.019,0,.44,.075,.44);
    small(root,'rod','#514c38',0,.066,0,.353,.034,.353);
   }
  }else if(spot.kind==='seat'){
   for(const side of [-.61,.61]){
    b(side,.21,.03,.063,.43,.306,iron);
    b(side,.56,.17,.052,.56,.055,iron).rotation.x=.10;
    b(side,.54,.04,.055,.045,.30,iron);
   }
   for(let i=0;i<5;i++){
    const o=b(0,.448,-.150+i*.071,1.42,.042,.062,i%2?benchWood:'#a88761');
    const back=b(0,.60+i*.063,.174,1.41,.054,.041,i%2?benchWood:'#a88761');back.rotation.x=-.14;
    if(gl){parisAged(T,o,'wood');parisAged(T,back,'wood');}
   }
  }else{
   small(root,'rod','#796c58',0,.10,0,.12,.20,.12);
   small(root,'rod',iron,0,.38,0,.092,.52,.092);
   small(root,'rod',iron,0,1.38,0,.046,2.0,.046);
   for(const y of [.22,.66,2.22,2.35])small(root,'rod','#3f4540',0,y,0,.073,.065,.073);
   b(0,2.44,0,.179,.064,.175,iron);
   b(0,2.56,0,.207,.241,.205,'#dfc090');
   for(const i of [-.096,.096])for(const j of [-.096,.096])b(i,2.56,j,.025,.27,.025,iron);
   small(root,'roof',iron,0,2.727,0,.166,.146,.166).rotation.y=Math.PI/4;
   small(root,'bud',iron,0,2.825,0,.039,.046,.039);
  }
 }
 return {animate(x,z,t){
  for(const entry of living){
   const {spot,root,patch,tree,scale}=entry,dist=Math.hypot(x-spot.x,z-spot.z);
   root.visible=dist<38;
   if(gl&&dist<24&&!entry.asset&&!entry.busy){
    entry.busy=true;
    const variant=tree?(dist>17?'plataan-lite':spot.seed%7===0?'plataan-herfst':'plataan'):spot.seed%3===0?'lavendel':'berm';
    loadModel('nature/web/natuur.'+variant+'.glb').then(model=>{
     if(!group.parent)return;
     const pivot=new T.Group();pivot.position.y=tree?.07:.105;
     pivot.scale.setScalar(tree?scale*.87:scale*.72);
     model.traverse(o=>{if(o.isMesh){o.castShadow=tree&&dist<19;o.receiveShadow=true;}});
     pivot.add(model);root.add(pivot);entry.asset=pivot;root.userData.parisNature=variant;
    }).catch(()=>{});
   }
   if(entry.asset){
    if(patch)patch.root.visible=false;
    const sway=.013*Math.sin(t*1.14+spot.seed*.18)+.009*Math.sin(t*2.7+spot.seed*.4);
    entry.asset.rotation.z=sway*(tree?.56:1.28);
    entry.asset.rotation.x=.007*Math.cos(t*1.68+spot.angle);
   }
  }
 }};
}

// A small, stable set of moored barges, scaled to the miniature-city river.
// None of these props changes crossing rules or becomes a floating shortcut.
export function parisRiverBoats(T,scene,box,mat,moorings,{dutch=false}={}){
 const fleet=new T.Group();fleet.name=dutch?'Nederlandse grachtbootjes':'Péniches de la Seine';scene.add(fleet);
 const owned=[];
 function build(){
  const shape=new T.Shape();shape.moveTo(-.25,-1.34);shape.lineTo(-.44,-1.02);
  shape.lineTo(-.44,.83);shape.quadraticCurveTo(-.33,1.30,0,1.48);
  shape.quadraticCurveTo(.33,1.30,.44,.83);shape.lineTo(.44,-1.02);
  shape.lineTo(.25,-1.34);shape.closePath();
  const hull=new T.ExtrudeGeometry(shape,{depth:.20,bevelEnabled:true,bevelThickness:.016,bevelSize:.014,bevelSegments:1,curveSegments:5});
  hull.rotateX(-Math.PI/2);owned.push(hull);return hull;
 }
 const hull=build();
 for(const [i,p] of moorings.entries()){
  const root=new T.Group();root.position.set(p.x,-.13,p.z);root.rotation.y=p.yaw;if(dutch)root.scale.setScalar(.78);fleet.add(root);
  const hp=new T.Mesh(hull,mat(i%2?'#313d3b':'#35474b'));root.add(hp);
  const b=(...args)=>{const o=box(...args,false,root);o.castShadow=false;return o;};
  b(0,.222,.12,.76,.045,2.24,'#716955');
  b(0,.302,.47,.74,.121,1.14,dutch?'#9b7950':'#566449');
  for(let n=0;n<6;n++)b(0,.366,.02+n*.166,.74,.031,.011,'#3f503c');
  b(0,.422,-.71,.70,.405,.58,'#ded1b1');
  for(const s of [-1,1])for(const z of [-.79,-.56])b(s*.354,.487,z,.019,.16,.17,'#567678');
  for(const x of [-.225,0,.225])b(x,.485,-.412,.174,.164,.020,'#567678');
  b(0,.645,-.70,.79,.055,.70,dutch?'#6f4442':'#4e6256');
  b(-.185,.647,-.93,.085,.131,.086,'#575451');
  for(const s of [-1,1]){
   for(const z of [-.98,-.21,.93])b(s*.414,.30,z,.030,.181,.036,'#3e4543');
   b(s*.414,.395,-.03,.024,.021,2.1,'#b3a68a');
   b(s*.45,.174,.13,.048,.045,1.84,'#545350');
  }
  b(0,.29,1.13,.205,.135,.10,'#414846');
  if(dutch){b(.26,.65,-.88,.022,.46,.022,'#681b23');
   for(let j=0;j<3;j++)b(.26,.864-j*.038,-.773,.017,.041,.203,['#994949','#e6dec6','#4a6781'][j]);}
 }
 return {update(time){for(const [i,r] of fleet.children.entries()){
  r.position.y=(dutch?-.081:-.14)+.012*Math.sin(time*1.6+i*2.7);r.rotation.z=.014*Math.sin(time*.91+i*3.4);
 }},dispose(){scene.remove(fleet);owned.forEach(g=>g.dispose());}};
}
