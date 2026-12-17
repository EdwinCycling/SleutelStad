import {comoSurfaceTexture} from './como-stone.js';
import {finishRelief} from './como-finishes.js';

export function woonSurface(s,index){
 if(s.waterlint)return {klinker:'straatsteen',achterstraat:'cement',tuin:'ground',band:'flagstone',border:'ground',brug:'wood'}[s.kind]??null;
 if(s.park)return {parkgras:'ground',achterstraat:s.layer===19?'grind':s.layer===18?'straatsteen':'flagstone',brug:'wood'}[s.kind]??null;
 if(s.kind==='achterstraat'&&s.layer>=6&&s.layer<=9.2)return [7,8.7,9.2].includes(s.layer)?'straatsteen':'flagstone';
 if(index===0&&s.layer<=5)return {kade:'flagstone',klinker:'straatsteen',band:'flagstone',hof:'straatsteen',brug:'wood'}[s.kind]??null;
 return null;
}
export function woonRelief(kind,u,v){
 if(!['baksteen','perssteen','straatsteen'].includes(kind))return finishRelief(kind,u,v);
 const f=a=>a-Math.floor(a), rows=kind==='baksteen'?12:kind==='perssteen'?10:10;
 const cols=kind==='straatsteen'?6:4, v0=f(v)*rows, row=Math.floor(v0);
 const x=f(u)*cols+(row%2)*.5, col=Math.floor(x);
 const bi=(col+cols)%cols, tone=f(Math.sin(bi*37.94+row*79.17)*42312.7);
 const margin=Math.min(f(x),1-f(x),f(v0),1-f(v0));
 const edge=Math.min(1,Math.max(0,(margin-.028)*18));
 return .38+edge*(.40+.12*tone+.16*(finishRelief('plaster',u,v)-.78));
}
const byScene=new WeakMap();
function pool(T,mat){
 if(!byScene.has(mat))byScene.set(mat,{textures:new Map(),materials:new Map(),cubes:new Map(),T,mat});
 return byScene.get(mat);
}
export function woonMaterial(T,mat,color,kind){
 const {textures,materials}=pool(T,mat),key=color+':'+kind;
 if(!textures.has(kind))textures.set(kind,comoSurfaceTexture(T,kind,woonRelief));
 if(!materials.has(key)){
  const {map,bump}=textures.get(kind),material=mat(color).clone();
  const scale=kind==='baksteen'||kind==='perssteen'?.019:kind==='wood'?.015:.012;
  material.setValues({map,bumpMap:bump,bumpScale:scale,roughness:.88});materials.set(key,material);
 }
 return materials.get(key);
}
// Scale UVs per face in metres, not one identical texture stretched across a whole house.
export function woonFinish(T,mat,mesh,color,kind){
 const m=woonMaterial(T,mat,color,kind);
 const {x:w,y:h,z:d}=mesh.scale,k=kind==='baksteen'||kind==='perssteen'?.96:kind==='wood'?.66:.83;
 const {cubes}=pool(T,mat),key=w+':'+h+':'+d+':'+k;
 let cube=cubes.get(key);
 if(!cube){
  cube=mesh.geometry.clone();
  const normal=cube.attributes.normal,uv=cube.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const ny=Math.abs(normal.getY(i)),nx=Math.abs(normal.getX(i));
   uv.setXY(i,uv.getX(i)*(nx>.5?d:w)*k,uv.getY(i)*(ny>.5?d:h)*k);
  }
  cubes.set(key,cube);
 }
 mesh.geometry=cube;mesh.material=m;return mesh;
}

export function mountWoonNature(host,points,{T,loadModel,gl,reduced}){
 if(!gl)return {animate(){}};
 const entries=points.map(p=>({p,object:null,loading:false}));
 const animate=(x,z,t)=>{
  for(const entry of entries){
   const {p}=entry,dist=Math.hypot(x-p.x,z-p.z),tree=p.asset.startsWith('plataan');
   if(entry.object){
    const show=dist<(tree?43:24);
    entry.object.visible=show;
    if(p.proxy)p.proxy.root.visible=!show;
    if(show&&!reduced.matches){entry.object.rotation.z=Math.sin(t*1.41+p.angle)*.006;entry.object.rotation.x=Math.sin(t*1.83+p.x)*.004;}
   }else if(!entry.loading&&dist<(tree?31:21)){
    entry.loading=true;
    const variant=p.asset==='plataan'&&dist>21?'plataan-lite':p.asset;
    loadModel('nature/web/natuur.'+variant+'.glb').then(o=>{
     if(!host.parent)return;
     o.name='Woonwijk natuur: '+variant;
     o.position.set(p.x,p.y??.04,p.z);o.scale.setScalar(p.scale);o.rotation.y=p.angle;
     o.traverse(child=>{if(child.isMesh){child.castShadow=tree;child.receiveShadow=true;}});
     host.add(o);entry.object=o;if(p.proxy)p.proxy.root.visible=false;
    }).catch(()=>{});
   }
  }
 };
 return {animate};
}

export function woonWaterMaterial(T,mat,color){
 const p=pool(T,mat);p.water??=new Map();
 if(!color)return [...p.water.values()].map(({clock})=>clock);
 if(!p.water.has(color)){
  const material=mat(color).clone(),clock={value:0};p.water.set(color,{material,clock});
  material.onBeforeCompile=shader=>{
   shader.uniforms.woonWaveTime=clock;
   shader.vertexShader='varying vec3 woonWaterPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nwoonWaterPos=(modelMatrix*vec4(position,1.0)).xyz;');
   shader.fragmentShader='varying vec3 woonWaterPos;\nuniform float woonWaveTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 wp=woonWaterPos.xz;
    float a=sin(dot(wp,vec2(4.2,6.1))+.71*woonWaveTime+.8*sin(wp.x*1.6));
    float b=sin(dot(wp,vec2(-7.3,9.7))-.91*woonWaveTime+1.6*a);
    float c=sin(dot(wp,vec2(.88,1.88))+1.2*sin(wp.x*.22));
    float grazing=pow(1.-clamp(normalize(cameraPosition-woonWaterPos).y,0.,1.),4.);
    vec3 shallow=vec3(.11,.18,.12)*(1.+.13*c);
    vec3 sky=vec3(.33,.56,.63);
    vec3 river=mix(shallow,diffuseColor.rgb,.52)+vec3(.065,.085,.077)*(pow(max(0.,b*.66+a*.34),6.));
    diffuseColor.rgb=mix(river,sky,grazing*.48);
   `);
  };
  material.customProgramCacheKey=()=> 'woonwijk-water-v1';
 }
 return p.water.get(color).material;
}

// Rear and side windows use a shared instanced batch per streamed neighbourhood.
export function woonWindows(T,group,owned,mat){
 const buckets=new Map();
 function part(color,x,y,z,w,h,d,yaw){
  if(!buckets.has(color))buckets.set(color,[]);
  buckets.get(color).push({x,y,z,w,h,d,yaw});
 }
 function windowAt(x,y,z,yaw,w,h,palette){
  const u=Math.cos(yaw),v=-Math.sin(yaw),nx=Math.sin(yaw),nz=Math.cos(yaw);
  const piece=(a,b,c,ww,hh,dd,color)=>part(color,x+u*a+nx*c,y+b,z+v*a+nz*c,ww,hh,dd,yaw);
  piece(0,0,0,w+.09,h+.08,.087,palette.trim);
  piece(0,0,.052,w-.052,h-.065,.031,palette.frame);
  piece(0,.01,.071,w-.13,h-.132,.014,palette.glass);
  piece(-w*.24,-.016,.082,w*.236,h-.17,.011,palette.linen);
  piece(w*.21,-.019,.084,w*.179,h-.17,.011,palette.linen);
  piece(0,0,.091,.026,h-.093,.031,palette.frame);
  piece(0,h*.15,.093,w-.065,.023,.032,palette.frame);
  piece(0,-h*.532,.062,w+.14,.056,.182,palette.trim);
 }
 function mount(){
  if(!buckets.size)return;
  const geometry=new T.BoxGeometry(1,1,1),item=new T.Object3D();owned.push(geometry);
  for(const [color,list] of buckets){
   const mesh=new T.InstancedMesh(geometry,mat(color),list.length);mesh.receiveShadow=true;
   list.forEach((v,i)=>{
    item.position.set(v.x,v.y,v.z);item.scale.set(v.w,v.h,v.d);item.rotation.y=v.yaw;
    item.updateMatrix();mesh.setMatrixAt(i,item.matrix);
   });
   mesh.computeBoundingSphere();group.add(mesh);owned.push(mesh);
  }
 }
 return {windowAt,mount};
}
