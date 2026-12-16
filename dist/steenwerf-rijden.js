import {YARD_CELL} from './steenwerf-zones.js';

// Demo controls and paddock rules, not real-world keeping or riding advice.
export const RIDE_RULES=Object.freeze({
  cellMeters:YARD_CELL,minEnclosureAreaM2:100,minEdgeClearanceM:1.2,
  walkSpeedMps:1.2,turnRateRadPerSec:1.05,maxFrameSeconds:.05,dismountOffsetM:1.35
});
const FENCES=new Set(['erf-draaipoort','erf-gaashek-laag','erf-lattenhek']);
const DIRECTIONS=[[1,0],[0,-1],[-1,0],[0,1]];
const point=id=>id.split(',').map(Number);

function fenceLoops(pieces,openGates){
 const graph=new Map();
 function add(a,b){if(!graph.has(a))graph.set(a,new Set());graph.get(a).add(b);}
 for(const piece of pieces){
  if(!FENCES.has(piece.partId)||!Number.isInteger(piece.ix)||!Number.isInteger(piece.iz))continue;
  if(piece.partId==='erf-draaipoort'&&openGates.has(piece.key))continue;
  const dir=DIRECTIONS[piece.turn];if(!dir)continue;
  const a=[piece.ix,piece.iz].join(','),b=[piece.ix+dir[0],piece.iz+dir[1]].join(',');
  add(a,b);add(b,a);
 }
 // Dead-end spurs don't form a boundary; crossings and joined loops are ambiguous.
 const ends=[...graph.keys()].filter(k=>graph.get(k).size<2);
 while(ends.length){
  const k=ends.pop(),neighbors=graph.get(k);if(!neighbors||neighbors.size>1)continue;
  graph.delete(k);
  for(const n of neighbors){const next=graph.get(n);next.delete(k);if(next.size<2)ends.push(n);}
 }
 const visited=new Set(),loops=[];
 for(const a of graph.keys()){
  if(visited.has(a))continue;
  const component=[],stack=[a];let regular=true;
  while(stack.length){
   const b=stack.pop();if(visited.has(b))continue;
   component.push(b);visited.add(b);
   const adj=graph.get(b);regular=regular&&adj.size===2;stack.push(...adj);
  }
  if(!regular||component.length<4)continue;
  const polygon=[point(a)];let b=graph.get(a).values().next().value,prev=a;
  while(b!==a&&polygon.length<=component.length){
   polygon.push(point(b));const next=[...graph.get(b)].find(n=>n!==prev);prev=b;b=next;
  }
  if(b!==a||polygon.length!==component.length)continue;
  const areaCells=Math.abs(polygon.reduce((s,p,i)=>{
   const q=polygon[(i+1)%polygon.length];return s+p[0]*q[1]-q[0]*p[1];
  },0))/2;
  if(areaCells>0)loops.push({polygon,areaCells});
 }
 return loops;
}

export function ridingBoundary(point,polygon,rules=RIDE_RULES){
 if(!point||![point.x,point.z].every(Number.isFinite)||!polygon?.length)return {inside:false,clearanceM:0};
 const cell=rules.cellMeters??RIDE_RULES.cellMeters;
 let inside=false,best=Infinity;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const [ax,az]=polygon[j].map(v=>v*cell),[bx,bz]=polygon[i].map(v=>v*cell);
  if(((az>point.z)!==(bz>point.z))&&point.x<(bx-ax)*(point.z-az)/(bz-az)+ax)inside=!inside;
  const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,((point.x-ax)*dx+(point.z-az)*dz)/len)):0;
  best=Math.min(best,Math.hypot(point.x-ax-t*dx,point.z-az-t*dz));
 }
 return {inside,clearanceM:best};
}
export function horseEnclosureStatus(pieces,point,openGateKeys=new Set(),rules=RIDE_RULES){
 if(!point||![point.x,point.z].every(Number.isFinite))return {allowed:false,reason:'position'};
 const cell=rules.cellMeters??RIDE_RULES.cellMeters;
 let failure={allowed:false,reason:'not-enclosed',areaM2:0};
 for(const {polygon,areaCells} of fenceLoops(pieces??[],openGateKeys).sort((a,b)=>a.areaCells-b.areaCells)){
  const {inside,clearanceM}=ridingBoundary(point,polygon,rules);if(!inside)continue;
  const areaM2=areaCells*cell*cell;
  if(areaM2<(rules.minEnclosureAreaM2??RIDE_RULES.minEnclosureAreaM2)){
   if(failure.reason!=='too-close-to-fence')failure={allowed:false,reason:'too-small',areaM2};
  }else if(clearanceM<(rules.minEdgeClearanceM??RIDE_RULES.minEdgeClearanceM)){
   failure={allowed:false,reason:'too-close-to-fence',areaM2,clearanceM};
  }else return {allowed:true,reason:null,polygon,areaM2,clearanceM};
 }
 return failure;
}
export function horseRideEligibility({horse,horsePart,gear,gearPart,pieces,openGateKeys=new Set(),visitor=false,rules=RIDE_RULES}){
 if(visitor)return {allowed:false,reason:'visitor'};
 if(!horse||!horsePart?.horseRide)return {allowed:false,reason:'not-a-horse'};
 if(!gear||gearPart?.horseGear?.kind!=='saddle')return {allowed:false,reason:'saddle-required'};
 if(gearPart.horseGear.size!==horsePart.horseRide.size)return {allowed:false,reason:'wrong-saddle-size'};
 if(gear.horseKey!==horse.key)return {allowed:false,reason:'saddle-not-fitted'};
 const cell=rules.cellMeters??RIDE_RULES.cellMeters;
 return horseEnclosureStatus(pieces,horse.object?.position??{x:horse.ix*cell,z:horse.iz*cell},openGateKeys,rules);
}
export function advanceHorseRide(state,input,dt,{canMove=()=>true,rules=RIDE_RULES}={}){
 const seconds=Math.max(0,Math.min(Number(dt)||0,rules.maxFrameSeconds??RIDE_RULES.maxFrameSeconds));
 const axis=v=>Math.max(-1,Math.min(1,Number(v)||0));
 const yaw=state.yaw+axis(input?.turn)*(rules.turnRateRadPerSec??RIDE_RULES.turnRateRadPerSec)*seconds;
 const distance=axis(input?.forward)*(rules.walkSpeedMps??RIDE_RULES.walkSpeedMps)*seconds;
 const x=state.x+Math.sin(yaw)*distance,z=state.z+Math.cos(yaw)*distance;
 const moving=Boolean(distance&&canMove(x,z,yaw));
 return {x:moving?x:state.x,z:moving?z:state.z,yaw,moving};
}
export function safeDismountPoint(state,canMove,{distance=RIDE_RULES.dismountOffsetM}={}){
 const {x,z,yaw}=state,c=Math.cos(yaw)*distance,s=Math.sin(yaw)*distance;
 for(const [dx,dz] of [[c,-s],[-c,s],[-s,-c]]){
  const spot={x:x+dx,z:z+dz,yaw};if(canMove(spot.x,spot.z))return spot;
 }
 return null;
}


export function horseGearAt(horse,pieces,specs){
 const size=specs.get(horse?.partId)?.horseRide?.size;
 if(!size)return null;
 return pieces.find(gear=>gear.ix===horse.ix&&gear.iz===horse.iz&&specs.get(gear.partId)?.horseGear?.size===size)??null;
}
