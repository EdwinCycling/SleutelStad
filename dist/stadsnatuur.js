import * as T from './vendor/three.module.min.js';
import {parts,breeze} from './groen-kit.js';

export function gardens(c){
 const out=[],add=(id,x,z,s=1,angle=0,y=.04)=>out.push({id,x,z,s,angle,y,seed:(c.n+out.length*7919)>>>0});
 const tree=(x,z,s=1)=>add('linde',x,z,s*(.95+c.n%9*.012));
 const bed=(x,z,n,step,s)=>{for(let i=0;i<n;i++)add(['struik','salie','gras','margriet','salie'][i%5],x+i*step,z,s*(.88+((c.n+i*7)%11)*.022));};
 if(c.kind==='bieb'){
  tree(-10.15,-3.65,1.11);tree(-10,4.7);tree(7,5.74);tree(12,-5.31);bed(11.42,-4.42,4,.34,.91);
  for(const side of [-1,1]){
   const X=-6+side*1.68;
   bed(X-.46+side*.11,-1.76,5,.23,.96);
   if(side<0)bed(X-.61+side*.38,-3.54,5,.32,1.13);
   add('struik',X+side*.47,-2.5,1.35);
  }
  bed(4.22,-4.07,5,.49,.65);bed(8.45,-4.07,5,.46,.63);
  bed(5.17,4.52,8,.51,1.15);
  add('atalanta',-4.58,-1.52,1,.6,.91);
 }else if(c.kind==='straat'){
  for(const x of [12.66,21.12,32.55])tree(x,5.67);
  tree(25.8,-5.91,1.07);
  bed(12.28,-5.02,6,.5,1.08);bed(22.53,-5.34,10,.51,1.18);
  bed(28.88,3.54,3,.31,.64);bed(31.02,3.57,6,.32,.66);
  bed(11.82,5.31,5,.36,1.1);bed(19.01,5.31,7,.55,.87);
  add('atalanta',24.12,-5.12,.95,.3,.92);
 }else if(c.kind==='plein'){
  for(const x of [-9.74,-4.09,9.68])tree(x,16.14,1.16);
  tree(-10.48,23.65);tree(1.03,29.03,1.15);tree(9.54,22.67);
  bed(-10,16.23,13,.49,1.15);bed(-.53,29,7,.52,1.26);
  bed(-9.42,27.66,5,.39,1.1);bed(-4.35,27.61,5,.35,1.06);
  add('mus',-4.95,24.48,1.14,1.95,.047);
  add('mus',-4.23,24.73,1.04,-2.17,.047);
 }else if(c.kind==='erf'){
  for(const [x,z,s] of [[-12,-6,1],[-5.5,-11,.82],[4.3,-11,1.13],[12,-5.7,1],[12,7,.88],[-12,8,.95]])tree(x,z,s);
  bed(-9,2,7,.43,.65);bed(6.7,2,7,.43,.65);
  bed(-10,-8.7,9,.55,.72);bed(5.3,-9.6,9,.55,.70);
  for(const s of [-1,1])for(let i=0;i<8;i++){
   add(i%2?'struik':'gras',s*(11.6+.3*sin(i)),-9+i*2.7,.78);
  }
  add('atalanta',8.9,2.2,.96,1,.6);
  add('mus',-6.02,1.61,.80,1.4,.047);
 }else if(c.kind==='woonstraat'){
  tree(c.x-8.5,c.z-7.4,c.n%2?.91:1.04);
  tree(c.x+7.6,c.z-8.8,c.n%2?1.02:.88);
  for(const [dx,dz] of [[-7.4,-5.7],[5.3,-6.9],[8.2,-6.1]])add('struik',c.x+dx,c.z+dz,.86);
 }else if(c.kind==='kaai'){
  tree(c.x-2.28,c.z+3.46,c.n%2?.83:.91);
  tree(c.x+1.92,c.z+3.58,c.n%2?.93:.79);
  bed(c.x-3.05,c.z+2.52,6,.45,.82);
  bed(c.x+1.08,c.z+2.58,5,.44,.76);
  if(c.n%2){add('mus',c.x-2.1,c.z+.10,1.10,1.27,.058);}
  else add('atalanta',c.x-1.6,c.z+2.52,.98,.85,.58);
 }else for(const a of [-1,1])for(const b of [-1,1]){
  if(c.n%3!==1||a!==b)tree(c.x+a*7.49,c.z+b*7.61,.87);
 }
 return out;
}
const {sin,cos,hypot}=Math;
export function pose(p,t){
 const {x,z,id,angle,seed}=p;
 const phase=seed%31;
 if(id==='mus'){
  const u=(t+phase)%6.5,k=Math.min(1,u/.76),hop=Math.abs(sin(k*2*Math.PI));
  const offset=.24*(.5-.5*cos(k*Math.PI*2));
  return [offset,.099*hop,offset*.44,angle+.23*sin(t*2+phase),Math.max(0,sin(u*3.4))**6*.88,0];
 }
 if(id==='atalanta'){
  const a=t*1.36+phase;
  return [.34*sin(a),.112*sin(a*2)+.08*cos(3.1*t),.19*cos(a),a,.18+.96*(.5+.5*sin(t*25)),0];
 }
 return [0,0,0,0,0,breeze(x,z,t)];
}

const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),obj=new T.Object3D(),color=new T.Color();
const sphere=new T.SphereGeometry(1,7,5),stem=new T.CylinderGeometry(.55,1,1,6);
const material=new T.MeshLambertMaterial();
const lamina=(()=>{
 const pos=[],rgb=[];
 const r=[[-.5,0,0],[-.23,.72,.045],[.07,1,.09],[.30,.53,.17],[.50,0,.24]];
 const colors={rib:[1,.99,.78],blade:[.68,.78,.50],lip:[.81,.89,.56]};
 for(let i=1;i<r.length;i++)for(const side of [-1,1]){
  const [a,wa,za]=r[i-1],[b,wb,zb]=r[i];
  for(const [x,y,z,k] of [[0,a,za+.17,'rib'],[side*wa,a,za,'lip'],[side*wb,b,zb,'blade'],
   [0,a,za+.17,'rib'],[side*wb,b,zb,'blade'],[0,b,zb+.17,'rib']]){
   pos.push(x,y,z);rgb.push(...colors[k]);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();return geo;
})();
const leafMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86});
const plantBin=m=>m==='lamina'?2:Number(pointed(m));

const tall=id=>['linde','wilg','cipres'].includes(id);
const pointed=m=>m==='wood'||m==='blade'||m==='beak'||m==='leg';
export function matrix(a,b,r,mode,roll=0){
 dir.subVectors(b,a);obj.position.lerpVectors(a,b,.5);
 const flat=mode==='lamina';
 obj.scale.set(r,dir.length()*(pointed(mode)||flat?1:.5),flat?r*.85:r);
 obj.quaternion.setFromUnitVectors(axis,dir.normalize());if(flat)obj.rotateY(roll);obj.updateMatrix();return obj.matrix;
}
const muted=new Map();
function shade(c){
 if(!muted.has(c))muted.set(c,'#'+color.set(c).multiplyScalar(.52).getHexString());
 return muted.get(c);
}
export function plant(group,c,gl){
 plantPatches(group,gardens(c),gl);
}
export function plantPatches(group,placements,gl){
 const patches=group.userData.garden??=[];
 for(const p of placements){
  const list=parts(p.id,p.seed);
  const root=new T.Group();group.add(root);root.position.set(p.x,p.y,p.z);root.scale.setScalar(p.s);
  const bins=[];
  for(let j=0;j<(gl?3:2);j++){
   const items=list.filter(q=>(gl?plantBin(q.mode):Number(pointed(q.mode)))===j&&q.mode!=='shadow');
   if(!items.length)continue;
   const mesh=gl?new T.InstancedMesh([sphere,stem,lamina][j],j===2?leafMaterial:material,items.length):new T.Mesh(sphere,material);
   // Fixed bounds cover every wind pose and avoid recomputing instance bounds.
   if(gl)mesh.boundingSphere=tall(p.id)
    ?new T.Sphere(new T.Vector3(0,2.6,0),4.4)
    :new T.Sphere(new T.Vector3(0,p.id==='riet'?.65:.45,0),p.id==='riet'?1.5:1.1);
   if(gl){mesh.castShadow=tall(p.id);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);}
   else mesh.userData.botany=[];
   root.add(mesh);
   bins.push({mesh,items:items.map(q=>({...q,shade:shade(q.color),v:new T.Vector3(),w:new T.Vector3()}))});
  }
  if(!gl)bins[0].items.push(...list.filter(q=>q.mode==='shadow').map(q=>({...q,v:new T.Vector3(),w:new T.Vector3()})));
  patches.push({p,root,bins});
 }
}
export function prune(g){
 for(const patch of g.userData.garden||[])for(const {mesh} of patch.bins)mesh.dispose?.();
}
function end(v,arr,flex,w,mode,h){
 let [x,y,z]=arr;
 if(mode==='wing'){y+=Math.abs(x)*sin(h);x*=cos(h);}
 if(mode==='head'||mode==='beak'){
  const a=y-.136;
  y=.136+cos(h)*a-sin(h)*z;z=sin(h)*a+cos(h)*z;
 }
 return v.set(x+flex*w,y,z+flex*w*.38);
}
export function animate(g,x,z,t,gl){
 for(const patch of g.userData.garden){
  const {p,root,bins}=patch,d=hypot(p.x-x,p.z-z);
  root.visible=d<(tall(p.id)?39:p.id==='riet'?25:16);
  if(!root.visible)continue;
  const frame=d<15?t:0;
  if(frame===patch.frame&&Math.abs(d-patch.d)<.45)continue;
  patch.frame=frame;patch.d=d;
  const [dx,dy,dz,yaw,h,wind]=pose(p,frame);
  root.position.set(p.x+dx,p.y+dy,p.z+dz);root.rotation.y=yaw;
  for(const {mesh,items} of bins){
   let n=0;
   for(const q of items){
    if(d>q.range)continue;
    const w=wind+(q.flex>.14||q.mode==='blade' ? .18*sin(frame*5.2+q.a[0]*5+q.a[2]):0);
    end(q.v,q.a,q.base,w,q.mode,h);end(q.w,q.b,q.flex,w,q.mode,h);
    if(gl){
     mesh.setMatrixAt(n,matrix(q.v,q.w,q.r,q.mode,q.a[0]*9+q.a[2]*7));
     mesh.setColorAt(n,color.set(q.color));
    }else mesh.userData.botany[n]=q;
    n++;
   }
   if(gl){mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
   else mesh.userData.botany.length=n;
  }
 }
}

