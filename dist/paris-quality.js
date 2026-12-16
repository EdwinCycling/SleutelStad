import {PARIS_BUILDINGS,PARIS_DISTRICTS,PARIS_ROADS,PARIS_SEINE,PARIS_NORTH_WATER,PARIS_LINKS,parisBlocks,parisHeight} from './paris-layout.js';
export const parisWaterSurface=s=>s.paris===true&&(s.kind==='seine'||s.kind==='canal-paris');
export const parisFinish=kind=>{
 if(kind==='rive-mur')return 'masonry';
 if(kind==='klinker')return 'porfier';
 if(kind==='parktuin')return 'ground';
 if(kind==='brug')return 'masonry';
 if(['hof','parissteen','achterstraat'].includes(kind))return 'flagstone';
 return null;
};
function distance(x,z,path){
 let best=Infinity;
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t));
 }
 return best;
}
const nearestRoad=(x,z)=>Math.min(...PARIS_ROADS.map(p=>distance(x,z,p)),...PARIS_LINKS.map(p=>distance(x,z,p)));
export function parisBankFaces(){
 const out=[];
 for(const [type,stream,half] of [['seine',PARIS_SEINE,2.60],['canal',PARIS_NORTH_WATER,1.56]]){
  function point(index,sign){
   const [x,z]=stream[index],before=stream[Math.max(0,index-1)],after=stream[Math.min(stream.length-1,index+1)];
   const a=after[0]-before[0],b=after[1]-before[1],l=Math.hypot(a,b)||1;
   return [x+sign*half*b/l,z-sign*half*a/l,x+sign*(half+.13)*b/l,z-sign*(half+.13)*a/l];
  }
  for(let n=1;n<stream.length;n++){
   const [x0,z0]=stream[n-1],[x1,z1]=stream[n];
   const safe=nearestRoad((x0+x1)/2,(z0+z1)/2)>(type==='seine'?.94:.87);
   if(!safe)continue;
   for(const side of [-1,1]){
    const [x,z,u,v]=point(n-1,side),[X,Z,U,V]=point(n,side),top=.103,bottom=-.14;
    out.push([[x,bottom,z],[X,bottom,Z],[X,top,Z],[x,top,z]]);
    out.push([[x,top,z],[X,top,Z],[U,top,V],[u,top,v]]);
   }
  }
 }
 return out;
}
let memo;
export function parisScenery(){
 if(memo)return memo;
 const out=[];
 const safe=(kind,x,z)=>!parisBlocks({buildings:PARIS_BUILDINGS},x,z)&&distance(x,z,PARIS_SEINE)>2.94&&distance(x,z,PARIS_NORTH_WATER)>1.96&&
  nearestRoad(x,z)>(kind==='plane-tree'?1.68:1.04)&&
  out.every(p=>Math.hypot(p.x-x,p.z-z)>(kind==='plane-tree'&&p.kind==='plane-tree'?4.05:kind==='plane-tree'?1.72:p.kind==='plane-tree'?1.27:.66));
 function add(kind,x,z,district,angle,seed){
  if(!safe(kind,x,z))return false;
  out.push(Object.freeze({kind,x,z,y:parisHeight(x,z)+.08,district,angle,seed}));return true;
 }
 for(const [i,d] of PARIS_DISTRICTS.entries()){
  const {x,z}=d.center,cardinal=i*.33;
  for(const [j,kind] of ['plane-tree','lantern','border','seat','border','plane-tree','lantern','border'].entries()){
   const a=j*Math.PI*.25+cardinal;
   for(const offset of [2.78,3.55,4.2,2.1])if(add(kind,x+Math.sin(a)*offset,z+Math.cos(a)*offset,d.id,a,1907+i*341+j*21))break;
  }
 }
 for(const [i,stream] of [PARIS_SEINE,PARIS_NORTH_WATER].entries()){
  let last=-Infinity;
  for(let n=2;n<stream.length-2;n++){
   const [x,z]=stream[n],u=stream[n+1][0]-stream[n-1][0],v=stream[n+1][1]-stream[n-1][1],l=Math.hypot(u,v)||1;
   if(last>-Infinity&&Math.hypot(x-stream[last][0],z-stream[last][1])<4.2)continue;
   last=n;
   for(const side of [-1,1]){
    const d=(i?2.54:3.64)*side,bx=x+v*d/l,bz=z-u*d/l,a=Math.atan2(u,v);
    const quarter=i?'canal':'seine',kind=n%4===0?'lantern':n%3===0?'border':'plane-tree',seed=n*67+i*191;
    const planted=[0,.67,1.08,-.28].some(k=>add(kind,bx+v*k*side/l,bz-u*k*side/l,quarter,a,seed));
    if(!planted)add('border',x+v*(d+side*.61)/l,z-u*(d+side*.61)/l,quarter,a,seed);
   }
  }
 }
 return memo=Object.freeze(out);
}
export function parisMoorings(){
 const out=[];
 for(const preferred of [24,43,56]){
  for(let n=preferred;n<PARIS_SEINE.length-2;n++){
   const [x,z]=PARIS_SEINE[n],before=PARIS_SEINE[n-1],after=PARIS_SEINE[n+1];
   const a=after[0]-before[0],b=after[1]-before[1],l=Math.hypot(a,b)||1;
   if(nearestRoad(x,z)<2.2||out.some(p=>Math.hypot(p.x-x,p.z-z)<9))continue;
   const side=out.length%2===0?1:-1;
   out.push({x:x+side*.83*b/l,z:z-side*.83*a/l,yaw:Math.atan2(a,b)});break;
  }
 }
 return out;
}
