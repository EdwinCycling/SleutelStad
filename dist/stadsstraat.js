import {straatdieren} from './straatdieren.js';
import {leessteeg} from './leessteeg.js';
import {plantPatches,animate} from './stadsnatuur.js';
import {woonMaterial,mountWoonNature} from './woonkwaliteit.js';

export function mountStreetLife({T,scene,gl,box,shape,cyl,mat,load}){
 const park=new T.Group(),trees=[], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 park.name='Bibliotheekstraat en Wisselplein';scene.add(park);
 const flora=(id,x,y,z,s,seed,angle=0)=>plantPatches(park,[{id,x,y,z,s,seed,angle}],gl);
 let dieren,nature,last=-Infinity;
 function tree(x,z,n){
  const key=37+Math.round(113*x-79*z+n*127),a=n*2.39+x,scale=.75+.035*(Math.abs(key)%5);
  box(x,.133,z,.95,.266,.95,'#806c59',true,park);
  box(x,.271,z,.92,.026,.92,'#544a37',false,park).castShadow=false;
  for(const side of [-1,1])for(const axis of [0,1]){
   box(x+(axis?0:side*.453),.274,z+(axis?side*.453:0),axis?.95:.055,.067,axis?.055:.84,'#aa9a83',false,park).castShadow=false;
  }
  flora('linde',x,.28,z,scale,key,a);
  trees.push({asset:'plataan-lite',x,y:.28,z,angle:a,scale:scale*.92,proxy:park.userData.garden.at(-1)});
  if(n%3!==1)flora(n%2?'salie':'gras',x+.23,.287,z+.21,.67,key+67);
 }
 function lamp(x,z,d){
  const proxy=new T.Group();park.add(proxy);proxy.position.set(x,.045,z);
  const cast='#294339';
  for(const [y,r,h,color] of [[1.54,d/2,3.08,cast],[.11,.12,.22,cast],[.29,.093,.23,cast],[.43,.086,.04,'#977849'],[3.02,.111,.077,cast],[3.115,.225,.08,cast],[3.345,.171,.38,'#f9d9a3'],[3.565,.225,.076,cast],[3.642,.149,.08,cast],[3.723,.049,.118,'#ae9260']])shape(cyl,0,y,0,r,h,r,color,proxy);
  for(const a of [-1,1])for(const b of [-1,1])box(a*.126,3.35,b*.126,.023,.415,.023,cast,false,proxy);
  if(gl)load('bouwdoos/lantaarn-Lite.glb').then(o=>{o.position.copy(proxy.position);park.add(o);park.remove(proxy);}).catch(()=>{});
 }
 const paving=kind=>{
  const type=gl&&({road:'grind',stoep:'flagstone',band:'flagstone',klinker:'straatsteen',steeg:'straatsteen'})[kind];
  if(!type)return null;
  const m=woonMaterial(T,mat,'#ffffff',type);
  return {map:m.map,bump:m.bumpMap,bumpScale:m.bumpScale,scale:type==='grind'?.38:.86,type};
 };
 function pot(x,y,z,w,d){
  const b=(...args)=>box(...args,false,park);
  b(x,y+.199,z,w-.08,.398,d-.08,'#8c7762');
  b(x,y+.38,z,w,.078,d,'#c7b698');
  b(x,y+.426,z,w-.09,.021,d-.104,'#503e2d');
  if(w<.75){flora('salie',x,y+.44,z,.63,371);return;}
  for(const s of [-1,1]){
   flora(s>0?'salie':'margriet',x+s*.29,y+.44,z+.04,.72,742+s);
   if(gl)trees.push({asset:s>0?'lavendel':'berm',x:x+s*.294,y:y+.44,z,scale:.72,angle:s*.28,proxy:park.userData.garden.at(-1)});
  }
  flora('gras',x,y+.44,z-.076,.72,137);
 }
 function finish(){
  leessteeg({T,scene,park,gl,box,mat,flora});
  if(gl)batchStreet(T,park,0);
  dieren=straatdieren({T,park,box,mat,gl});
  flora('mus',7.37,.054,10.86,.96,836,1.4);flora('mus',6.94,.054,10.52,1.02,181,-1.1);
  flora('mus',-10.58,.075,-36.22,1,252,1.91);
  flora('atalanta',-5.62,.89,1.75,.92,612,.08);
  nature=mountWoonNature(park,trees,{T,loadModel:load,gl,reduced});
 }
 function tick(x,z,time,hidden){
  const show=x>-53&&x<52&&z<51&&z>-81;
  if(!show){park.visible=false;return;}
  if(park.visible&&time-last<1/(gl?18:9))return;
  park.visible=true;last=time;
  const t=reduced.matches?0:time;
  dieren(x,z,t);
  animate(park,x,z,t,gl);nature.animate(x,z,t);
 }
 return {pot,lamp,tree,finish,tick,paving};
}

// Only run on a freshly built range of fixed architecture, never on actors or fallback props.
export function batchStreet(T,parent,start,owned=[]){
 const bins=new Map();
 for(const o of parent.children.slice(start)){
  if(!o.isMesh||o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||!o.visible||o.material.type!=='MeshStandardMaterial'||o.material.map||o.material.transparent||o.material.roughness!==.83)continue;
  const key=[o.castShadow,Math.floor(o.position.x/14),Math.floor(o.position.z/14)].join('/');
  if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
 }
 for(const list of bins.values()){
  if(list.length<3)continue;
  const ref=list[0],m=ref.material.clone();m.color.set(0xffffff);
  const mesh=new T.InstancedMesh(ref.geometry,m,list.length);mesh.castShadow=ref.castShadow;mesh.receiveShadow=true;
  list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,o.material.color);parent.remove(o);});
  mesh.computeBoundingSphere();mesh.name='Vaste gevel- en straatdetails';parent.add(mesh);owned.push(m,mesh);
 }
}
