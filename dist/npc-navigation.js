import {curveSamples} from './bends.js';

export function boxAtNPC(x,z,box,radius=.26){
 const dx=Math.max(0,Math.abs(x-box.x)-box.a*.5);
 const dz=Math.max(0,Math.abs(z-box.z)-box.c*.5);
 return dx*dx+dz*dz<radius*radius;
}
function inside(x,z,p){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j],[c,d]=p[i];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
export function npcGroundHeight(x,z,surfaces){
 let y=0;
 for(const s of surfaces)if(s.kind!=='gracht'&&s.y>y&&inside(x,z,s.points))y=s.y;
 return y;
}
export function makePatrol(waypoints,speed=1.1){
 const points=curveSamples(waypoints,6),knots=[0];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i], [u,v]=points[i-1];
  knots.push(knots.at(-1)+Math.hypot(x-u,z-v));
 }
 return {points,knots,speed,distance:0,direction:1};
}
function at(p,d){
 let i=p.knots.findIndex(n=>n>d);
 if(i===-1)i=p.knots.length-1;
 const a=p.points[i-1],b=p.points[i],d0=p.knots[i-1],d1=p.knots[i];
 const f=d1===d0?0:Math.min(1,Math.max(0,(d-d0)/(d1-d0)));
 return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f};
}
export function advancePatrol(p,dt,walkable){
 const current=at(p,p.distance),span=p.knots.at(-1),d=p.speed*Math.max(0,Math.min(dt,.07));
 if(!d)return {...current,dx:0,dz:0,speed:0};
 for(let attempt=0;attempt<2;attempt++){
  const target=p.distance+d*p.direction;
  if(target<0||target>span){p.direction*=-1;continue;}
  let valid=true;
  const steps=Math.max(1,Math.ceil(d/.065));
  for(let i=1;i<=steps;i++){
   const sample=at(p,p.distance+(target-p.distance)*i/steps);
   if(!walkable(sample.x,sample.z)){valid=false;break;}
  }
  if(!valid){p.direction*=-1;continue;}
  p.distance=target;
  const next=at(p,target);
  return {...next,dx:next.x-current.x,dz:next.z-current.z,speed:p.speed};
 }
 return {...current,dx:0,dz:0,speed:0};
}

export const SHORT_CHASE=Object.freeze({notice:3.4,release:5.0,seconds:2.1,leash:3.4,speed:2.35,cooldown:3});
export const makeShortChase=()=>({phase:'patrol',armed:true,elapsed:0,cooldown:0,trail:[],position:null});
export function npcClearSegment(from,to,walkable){
 const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.06));
 for(let i=1;i<=n;i++)if(!walkable(from.x+(to.x-from.x)*i/n,from.z+(to.z-from.z)*i/n))return false;
 return true;
}
function towards(from,to,limit){
 const d=Math.hypot(to.x-from.x,to.z-from.z),f=d?Math.min(1,limit/d):0;
 return {x:from.x+(to.x-from.x)*f,z:from.z+(to.z-from.z)*f};
}
// The patrol cursor is frozen while away from its route. Retrace the checked
// steps before advancing it again, rather than snapping across an obstacle.
export function advanceShortChase(chase,patrol,dt,target,walkable,enabled=true){
 const {notice,release,seconds,leash,speed,cooldown}=SHORT_CHASE;
 dt=Math.max(0,Math.min(dt,.07));
 const current=chase.position??at(patrol,patrol.distance);
 const d=Math.hypot(target.x-current.x,target.z-current.z);
 if(chase.phase==='patrol'){
  chase.cooldown=Math.max(0,chase.cooldown-dt);
  if(d>release)chase.armed=true;
  const near=towards(current,target,Math.max(0,d-.55));
  if(!enabled||!chase.armed||chase.cooldown>0||d>notice||d<.55||!npcClearSegment(current,near,walkable))
   return {...advancePatrol(patrol,dt,walkable),chasing:false};
  chase.phase='pursue';chase.elapsed=0;chase.armed=false;chase.trail=[current];
 }
 let next=current;
 if(chase.phase==='pursue'){
  chase.elapsed+=dt;
  const origin=chase.trail[0];
  const candidate=towards(current,target,Math.min(speed*dt,Math.max(0,d-.55)));
  if(!enabled||chase.elapsed>=seconds||d>release||
   Math.hypot(candidate.x-origin.x,candidate.z-origin.z)>leash||!npcClearSegment(current,candidate,walkable)){
   chase.phase='return';
  }else if(candidate.x!==current.x||candidate.z!==current.z){
   next=candidate;chase.trail.push(candidate);
  }
 }
 if(chase.phase==='return'){
  let budget=speed*dt;
  while(chase.trail.length>1&&budget>0){
   const goal=chase.trail.at(-2),remaining=Math.hypot(goal.x-next.x,goal.z-next.z);
   const candidate=towards(next,goal,budget);
   if(!npcClearSegment(next,candidate,walkable))break;
   next=candidate;
   if(remaining<=budget){chase.trail.pop();budget-=remaining;}
   else break;
  }
  if(chase.trail.length<=1){chase.phase='patrol';chase.cooldown=cooldown;}
 }
 chase.position=chase.phase==='patrol'?null:next;
 const dx=next.x-current.x,dz=next.z-current.z;
 return {...next,dx,dz,speed:dt?Math.hypot(dx,dz)/dt:0,chasing:chase.phase==='pursue'};
}
