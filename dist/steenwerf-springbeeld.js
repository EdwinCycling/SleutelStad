import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {nativePiece} from './props.js';

const palette=['#318b79','#b2573b','#4a639d'];
const square=(w,h,d,color,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),color,x,y,z);
function mesh(geometry,color,x,y,z){
  const item=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.83}));
  item.position.set(x,y,z);item.castShadow=true;item.receiveShadow=true;
  item.userData.renderRealGeometry=true;return item;
}
const file = asset => 'springparcours/'+asset+'.glb';

function numberMarker(n){
  const board=new T.Group(),c=document.createElement('canvas');
  c.width=128;c.height=128;
  const g=c.getContext('2d');g.fillStyle='#ffefd0';g.fillRect(0,0,128,128);
  g.strokeStyle='#5e4d35';g.lineWidth=8;g.strokeRect(4,4,120,120);
  g.textAlign='center';g.textBaseline='middle';g.font='800 95px system-ui';g.fillStyle='#483621';g.fillText(String(n),64,63);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  board.add(square(.06,.68,.07,'#75573d',0,.34,0));
  for(const z of [-1,1]){
    const face=new T.Mesh(new T.PlaneGeometry(.31,.31),new T.MeshBasicMaterial({map:texture}));
    face.rotation.y=z===-1?Math.PI:0;face.position.set(0,.63,z*.043);face.userData.renderRealGeometry=true;board.add(face);
  }
  return board;
}
function fallbackRail(item){
  const group=new T.Group(),color=palette[item.number-1],w=item.width;
  for(const x of [-w/2,w/2]){
    group.add(square(.10,.74,.12,'#745838',x,.37,0));
    group.add(square(.3,.06,.37,'#856344',x,.03,0));
    group.add(square(.15,.16,.15,color,x,.67,0));
  }
  const rings=7;
  for(let i=0;i<rings;i++){
    const bar=mesh(new T.CylinderGeometry(.053,.053,w/rings,10),i%2?'#fff0ce':color,-w/2+(i+.5)*w/rings,item.height,0);
    bar.rotation.z=Math.PI/2;group.add(bar);
  }
  return group;
}
function fallbackProp(id){
  const g=new T.Group();
  if(id==='opstapblok'){
    g.add(square(.60,.17,.58,'#876141',0,.085,0));
    g.add(square(.60,.13,.41,'#996e46',0,.235,.085));
    g.add(square(.60,.13,.22,'#ac8253',0,.365,.18));
  }else{
    const bar=mesh(new T.CylinderGeometry(.069,.069,2.4,10),'#c78c42',0,.074,0);
    bar.rotation.z=Math.PI/2;g.add(bar);
  }
  return g;
}

export function mountSpringCourse(scene,course,props,onAsset=()=>{}){
  const visuals=new T.Group();scene.add(visuals);
  const swap=(slot,fallback,asset)=>{
    slot.add(fallback);
    void nativePiece(file(asset)).then(model=>{
      slot.remove(fallback);slot.add(model);onAsset();
    }).catch(()=>{});
  };
  for(const item of course){
    const slot=new T.Group(),marker=numberMarker(item.number);
    slot.position.set(item.x,0,item.z);slot.rotation.y=Math.PI/2;
    marker.position.set(1.33,0,0);slot.add(marker);visuals.add(slot);
    swap(slot,fallbackRail(item),['spring-laag','spring-midden','spring-hoog'][item.number-1]);
  }
  for(const item of props){
    const slot=new T.Group();slot.position.set(item.x,0,item.z);slot.rotation.y=item.yaw;visuals.add(slot);
    swap(slot,fallbackProp(item.id),item.id);
  }
}

function fallbackRider(){
  const rider=new T.Group(),body=new T.Group();rider.add(body);
  const orb=(x,y,z,rx,ry,rz,color)=>{
    const o=mesh(new T.SphereGeometry(1,10,8),color,x,y,z);
    o.scale.set(rx,ry,rz);body.add(o);return o;
  };
  orb(0,.29,-.025,.18,.275,.145,'#324e60');
  orb(0,.596,.013,.105,.112,.105,'#b98560');
  orb(0,.661,.006,.123,.082,.122,'#25323b');
  orb(0,.613,.086,.092,.017,.089,'#25323b');
  const limbs=(a,b,r,color)=>{
    const va=new T.Vector3(...a),vb=new T.Vector3(...b),v=vb.clone().sub(va);
    const p=mesh(new T.CylinderGeometry(r*.88,r,v.length(),8),color,...va.clone().lerp(vb,.5).toArray());
    p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());body.add(p);
  };
  for(const s of [-1,1]){
    limbs([s*.10,.05,0],[s*.288,-.21,.13],.08,'#8e775e');
    limbs([s*.288,-.21,.13],[s*.248,-.47,.05],.065,'#353138');
    orb(s*.247,-.474,.102,.069,.061,.14,'#322c30');
    limbs([s*.145,.44,0],[s*.206,.28,.09],.05,'#324e60');
    limbs([s*.206,.28,.09],[s*.152,.21,.25],.044,'#324e60');
    orb(s*.153,.204,.28,.045,.045,.048,'#9b7055');
  }
  return {rider,pose:t=>{body.rotation.x=.65*Math.sin(Math.PI*t);}};
}
export function mountSpringRider(scene,onAsset=()=>{}){
  const attach=new T.Group();attach.visible=false;scene.add(attach);
  let visual=fallbackRider();attach.add(visual.rider);
  const gltf=new GLTFLoader();
  void gltf.loadAsync(new URL('./models/'+file('ruiter'),import.meta.url).href).then(({scene:rider,animations})=>{
    const jump=animations.find(a=>a.name==='Jump'||a.name.endsWith('.Jump'));
    const sit=animations.find(a=>a.name==='Sit'||a.name.endsWith('.Sit'));
    if(!jump||!sit)return;
    const mixer=new T.AnimationMixer(rider),rest=mixer.clipAction(sit).play(),air=mixer.clipAction(jump).play();
    rider.traverse(o=>{if(o.isMesh){o.userData.renderRealGeometry=true;o.userData.realSkin=o.isSkinnedMesh;o.castShadow=true;}});
    attach.remove(visual.rider);attach.add(rider);
    visual={rider,pose:t=>{
      const moving=t>0&&t<1,clip=moving?air:rest;
      air.setEffectiveWeight(moving?1:0);rest.setEffectiveWeight(moving?0:1);
      clip.time=t*clip.getClip().duration;mixer.update(0);
    }};
    onAsset();
  }).catch(()=>{});
  return {
    hide(){attach.visible=false;},
    place(horse,progress,spec){
      const size=spec.size,pony=size==='pony',haflinger=horse.partId==='paard-haflinger';
      const [x,y,z]=spec.anchor;
      const offset=pony?.078:haflinger?.109:.118;
      attach.visible=true;
      attach.position.copy(new T.Vector3(x,y+offset,z).applyEuler(horse.object.rotation).add(horse.object.position));
      attach.rotation.copy(horse.object.rotation);
      attach.scale.set(...(pony?[.746,.66,.635]:haflinger?[.9614,.92,.92]:[1,1,1]));
      visual.pose(progress);
    }
  };
}
