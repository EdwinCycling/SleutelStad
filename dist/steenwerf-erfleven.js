import {landscapeFaces} from './city-horizon.js';

export function farmLandscape(){
 const faces=landscapeFaces(0).filter(f=>f.kind!=='cattle'&&f.points.every(([x])=>Math.abs(x)<164))
  .map(f=>({...f,points:f.points.map(([x,y,z])=>[x,y,-z])}));
 for(let i=0;i<60;i++){
  const a=i/60*Math.PI*2,b=(i+1)/60*Math.PI*2;
  const p=(s,r,y)=>[Math.cos(s)*r,y,Math.sin(s)*r];
  // Continuous green outskirts at the sides, but no ground on top of the northern lake.
  const north=i>=34&&i<56, end=north?25:160;
  const height=s=>north?-.62:-.61+5.9*Math.sin(s*7+1.6)**2;
  const c=['#849667','#8b9b70','#7c9264','#82946a'][Math.floor(i/4)%4];
  const inner=north?end:57;
  const patches=[[p(a,12,-.58),p(b,12,-.58),p(b,inner,-.59),p(a,inner,-.59)]];
  if(!north)patches.push([p(a,inner,-.59),p(b,inner,-.59),p(b,end,height(b)),p(a,end,height(a))]);
  for(const quad of patches)for(const ids of [[0,1,2],[0,2,3]])
   faces.push({kind:'outskirts',order:2.7,color:c,points:ids.map(i=>quad[i])});
 }
 return faces;
}
const routes={
 'erf-dwerggeit':[-6,7,-8.05,7.77,9.03,.47,0],
 'erf.koe-zwartbont':[3,5,4.23,5.63,7.08,.76,0],
 'erf.koe-lakenvelder':[5,6,6.12,6.09,7.35,.713,5.3],
 'erf.koe-jersey':[7,7,7.86,6.4,7.57,.735,9.5],
 'erf.varken-roze':[-6,5,-6.34,5.43,6.75,.557,3.8],
 'erf.hen-bruin':[-3,6,-3.58,6.69,7.74,.30,6.1]
};
export function farmAnimalRoute(piece){
 const r=routes[piece.partId];
 if(!r||r[0]!==piece.ix||r[1]!==piece.iz||piece.fixedStill)return null;
 const [, ,x,front,back,speed,phase]=r;
 return {x,front,back,speed,phase};
}
const smooth=v=>v*v*(3-2*v);
export function farmAnimalPose(r,t){
 const length=r.back-r.front,walk=length/r.speed,rest=3.1,turn=1.55,cycle=2*(rest+walk+turn);
 let s=((t+r.phase)%cycle+cycle)%cycle;
 const value=(z,yaw,mode,distance=0)=>({x:r.x,z,yaw,mode,distance});
 if(s<rest)return value(r.front,0,'feed');
 if((s-=rest)<walk)return value(r.front+s*r.speed,0,'walk',s*r.speed);
 if((s-=walk)<turn)return value(r.back,Math.PI*smooth(s/turn),'idle');
 if((s-=turn)<rest)return value(r.back,Math.PI,'feed');
 if((s-=rest)<walk)return value(r.back-s*r.speed,Math.PI,'walk',s*r.speed);
 return value(r.front,Math.PI+Math.PI*smooth((s-walk)/turn),'idle');
}
export function fountainDrop(j,u,t){
 const angle=j*Math.PI/3, radius=.14+.9*u;
 const sway=.03*u*u*Math.sin(.82*t+j);
 return [Math.sin(angle)*radius+sway,1.17+.50*u-1.25*u*u,Math.cos(angle)*radius+.012*Math.sin(1.7*t)*u];
}
export function farmFlagPoint(u,v,t){
 return [u*.85,(.5-v)*.39-u*.12+u*u*.028*Math.sin(4.5*t+u*5+v),u*u*(.11*Math.sin(4.25*t-u*5+v)+.05*Math.sin(7.5*t+v*2))];
}
export function mountFarmLandscape(T,parent){
 const batches=new Map();
 for(const f of farmLandscape()){
  const key=f.color+':'+f.order;
  if(!batches.has(key))batches.set(key,{...f,faces:[],pos:[]});
  batches.get(key).faces.push(f.points);batches.get(key).pos.push(...f.points.flat());
 }
 const scene=new T.Group();scene.name='Landschap bij De Kromme Weide';parent.add(scene);
 for(const {color,order,faces,pos} of batches.values()){
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,fog:false}));
  m.userData.groundFaces=faces;m.userData.groundOrder=-120+order;scene.add(m);
 }
 // Soft cloud cards in a distant band: far behind the land, with stable world-space anchors.
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=192;
 const g=canvas.getContext('2d');
 for(const [x,y,r] of [[85,112,65],[149,86,80],[230,74,96],[306,90,73],[386,109,66]]){
  const paint=g.createRadialGradient(x,y-8,5,x,y,r);paint.addColorStop(0,'rgba(250,248,237,.94)');
  paint.addColorStop(.52,'rgba(245,248,243,.46)');paint.addColorStop(1,'rgba(232,241,241,0)');
  g.fillStyle=paint;g.fillRect(x-r,y-r,r*2,r*2);
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false});
 const clouds=[];
 for(const [x,y,z,w] of [[-69,50,-153,80],[28,59,-182,86],[113,54,-140,72],[-151,48,-34,86],[132,54,30,78],[13,50,157,86]]){
  const cloud=new T.Mesh(new T.PlaneGeometry(w,w*.4),mat);
  cloud.position.set(x,y,z);cloud.rotation.y=Math.atan2(-x,-z);cloud.renderOrder=1;scene.add(cloud);
  clouds.push({cloud,x,y,z});
 }
 return t=>{for(const {cloud,x} of clouds)cloud.position.x=x+4.4*Math.sin(t*.046);};
}
export function makeYardFountain(T,parent){
 const water=new T.Group();water.name='Bewegend fonteinwater';parent.add(water);
 const dot=new T.SphereGeometry(1,7,5),mat=new T.MeshBasicMaterial({color:'#defbf5'});
 const drops=Array.from({length:24},(_,i)=>{
  const o=new T.Mesh(dot,mat);o.scale.set(.026,.036,.026);water.add(o);return o;
 });
 const rings=Array.from({length:3},(_,i)=>{
  const g=new T.RingGeometry(.96,1,32);
  g.rotateX(-Math.PI/2);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#bdf2e9',transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide}));
  m.geometry.type='BufferGeometry';m.userData.renderRealGeometry=true;water.add(m);return m;
 });
 return t=>{
  for(const [i,o] of drops.entries()){
   const u=(t*.86+(i%4)/4+(i/4|0)*.071)%1;
   o.position.set(...fountainDrop(i/4|0,u,t));
  }
  for(const [i,r] of rings.entries()){
   const v=(t*.48+i/3)%1;
   r.position.set(0,.402+i*.001,0);r.scale.setScalar(.29+.79*v);r.material.opacity=.39*(1-v);
  }
 };
}
export function makeFarmFlag(T,parent){
 const g=new T.PlaneGeometry(.85,.39,9,4),p=g.getAttribute('position');
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#a95d39',side:T.DoubleSide,roughness:.92}));
 mesh.position.set(.03,2.95,.01);mesh.userData.renderRealGeometry=true;parent.add(mesh);
 return t=>{
  for(let i=0;i<p.count;i++){
   const u=i%10/9,v=Math.floor(i/10)/4;
   p.setXYZ(i,...farmFlagPoint(u,v,t));
  }
  p.needsUpdate=true;g.computeVertexNormals();
 };
}
