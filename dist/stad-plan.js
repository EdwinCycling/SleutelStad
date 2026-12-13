import {profile} from './straatprofiel.js';
import {normalizeSeed} from './world-code.js';
import {normalizeLesson,routeStops} from './lessons.js';
import {fresh,answer,earn} from './rules.js';
import {touchesFootprint} from './street-assets-layout.js';

export const span=24, limit=2;
export const stops={
 bieb:{at:[-6,1.64],label:'Leeshof',look:[-6,-5]},
 pc:{at:[-6,-6.24],label:'Bieb-pc',look:[-6,-9.6]},
 bus:{at:[19.8,-1.12],label:'Woonstraat',look:[19.8,-4.4]},
 plein:{at:[-3.85,21.83],label:'Marktplein',look:[-6,31]},
 wall:{at:[-6,31.81],label:'Buurthuis',look:[-6,34.8]},
 splitsing:{at:[-2.71,.18],label:'Kruising',look:[17,-5.8]}
};
export function hash(key){
 let h=2166136261;
 for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);
 return (h^(h>>>16))>>>0;
}
const valid=([i,j])=>Math.max(Math.abs(i),Math.abs(j))<=limit;
export function coord(x,z){return [Math.floor(x/span+.5),Math.floor(z/span+.5)];}
export function windowAt(x,z){
 const [i,j]=coord(x,z),list=[];
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)if(valid([a,b]))list.push([a,b]);
 return list;
}
// Both endpoints sample a single canonical curve. Halfway is the shared seam.
export function edge(seed,a,b){
 if(a.join()>b.join())return edge(seed,b,a).reverse();
 const [dx,dz]=[b[0]-a[0],b[1]-a[1]],bend=((hash(seed+'|'+a+'|'+b)%13)-6)*.185;
 return Array.from({length:13},(_,k)=>{
  const t=k/12,offset=(dx&&dz&&k===6?0:Math.sin(Math.PI*t*(dx&&dz?2:1))**2*bend);
  return [(a[0]+dx*t)*span-dz*offset,(a[1]+dz*t)*span+dx*offset];
 });
}
export function cell(seed,i,j){
 if(!valid([i,j]))throw RangeError('Stadsgrens');
 const key=i+','+j;
 const neighbors=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(valid);
 if(key==='1,0')neighbors.push([0,1]);
 if(key==='0,1')neighbors.push([1,0]);
 const links=neighbors.map(to=>({to,line:edge(seed,[i,j],to).slice(0,7)}));
 const kind=({'0,0':'bieb','1,0':'straat','0,1':'plein'})[key]??'tuin';
 const n=hash(seed+'|'+key);
 return {key,kind,x:i*span,z:j*span,links,n};
}
export function district(seed){
 const cache=new Map();
 function get(i,j){
  const k=i+','+j;
  if(!cache.has(k)){
   if(cache.size>=16)cache.delete(cache.keys().next().value);
   cache.set(k,cell(seed,i,j));
  }
  return cache.get(k);
 }
 const blocks=[];
 function block(x,z,w,d){blocks.push({x,z,w,d});}
 for(const dir of [-1,1]){
  const x=-6,z=dir===-1?0:24;
  for(const side of [-1,1]){
   block(x+side*2.22,z+dir*4.15,2.76,.36);
   block(x+side*3.45,z+dir*7.6,.36,7.2);
   if(dir<0)block(x+side*3.03,z+dir*8,.47,5.1);
   else block(x+side*2.78,z+dir*7.96,1.12,4.88);
  }
  block(x,z+dir*11.05,7.2,.36);
 }
 block(7.36,-6.87,7.18,5.13);
 block(-6,-9.6,2.42,.94);
 for(const x of [-7.51,-4.49])block(x,-2.14,1.05,.47);
 block(-8.8,-3.1,1.32,.65);
 block(19.8,-4.57,4.1,1.75);
 for(const x of [17.5,30.5])block(x,-8.76,4.45,7.1);
 block(30,7,7.2,6.61);block(27.6,2.978,2.32,1.34);block(-5.5,3.64,1.78,.64);block(-7.48,5.95,1.82,1.33);block(-5.5,19.6,1.8,.65);block(-8.52,19.63,1.82,1.33);block(2.95,-2.87,.25,.25);block(-3.02,-2.76,.39,.39);block(27.05,-3.43,.39,.39);for(const i of [-1,1])block(-6+i*1.54,27.044,.24,.24);
 block(5.35,28.62,3.12,3.12);
 for(const x of [-10,7.5])block(x,27.4,2.4,1.35);
 block(-2.7,26.6,.52,.52);
 function free(x,z){
  const [a,b]=coord(x,z);
  if(!valid([a,b])||Math.abs(x)>58||Math.abs(z)>58)return false;
  const {kind,x:X,z:Z,links}=get(a,b);
  const u=x-X,v=z-Z;
  if(blocks.some(box=>touchesFootprint(x,z,box,.22)))return false;
  if(Math.hypot(x-12,z-12)<2.3)return true;
  if(kind==='tuin'&&Math.abs(u)>3.65&&Math.abs(v)>3.65)return false;
  if(kind==='bieb'&&u< -2.4&&u> -9.6&&v<2.11&&v> -11.2)return true;
  if(kind==='plein'&&u< -2.4&&u> -9.6&&v>0&&v<11.2)return true;
  if(Math.hypot(u,v)<(kind==='plein'?8.55:kind==='straat'?5.2:4.3))return true;
  return links.some(({line,to})=>line.slice(1).some(([bx,bz],i)=>{
   const [ax,az]=line[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
   const {half,walk}=profile([a,b],to,x);
   return Math.hypot(x-ax-t*dx,z-az-t*dz)<Math.max(2.14,half+walk-.18);
  }));
 }
 return {get,blocks,free};
}
// Use the actual walking test along every segment, including doorways.
export function clear(free,a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.1));
 for(let i=1;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
 return true;
}
export function guide(free,start,end){
 const dist=([x,z])=>Math.hypot(end[0]-x,end[1]-z);
 const startPoint=start.map(x=>Math.round(x*2)/2);
 const queue=[],visited=new Set();
 for(const dx of [0,.5,-.5])for(const dz of [0,.5,-.5]){
  const p=[startPoint[0]+dx,startPoint[1]+dz];
  if(clear(free,start,p))queue.push({p,prev:null,d:0,f:dist(p)});
 }
 while(queue.length){
  queue.sort((a,b)=>b.f-a.f);
  const node=queue.pop(),{p,d}=node;
  if(visited.has(p.join()))continue;
  visited.add(p.join());
  if(dist(p)<.76&&clear(free,p,end)){
   const path=[end];for(let it=node;it;it=it.prev)path.unshift(it.p);
   const out=[];let pos=start;
   while(path.length){
    let i=path.length-1;while(i>0&&!clear(free,pos,path[i]))i--;
    pos=path[i];out.push(pos);path.splice(0,i+1);
   }
   return out;
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const q=[p[0]+i*.5,p[1]+j*.5];
   if(visited.has(q.join())||!clear(free,p,q))continue;
   const cost=d+Math.hypot(i,j)*.5;
   queue.push({p:q,prev:node,d:cost,f:cost+dist(q)*1.22});
  }
 }
 return [];
}
export function lesson(group){
 const items=[group===6?'muur-kaart-01':group===7?'muur-geschiedenis-01':'taal-signaal-01',group===6?'bus-tekst-01':'bus-tijd-01','pc-rekenen-02'];
 return normalizeLesson({group,items,free:true,hints:true,title:'Stadsproef',minutes:10});
}
export function attempt(game,station,choice){
 const {progress,course,solved}=game;
 const q=routeStops(course.questions,solved,course.free).find(q=>q.station===station);
 if(!q||![0,1,2].includes(choice))return null;
 const ok=answer(progress,q,choice);
 if(ok){solved.add(q.id);earn(progress,course.questions.length);}
 return ok;
}
export function saveKey(seed,group){return 'sleutelstad:stad:v5:'+normalizeSeed(seed)+':'+group;}
export function encode(g){
 return JSON.stringify({v:5,c:g.seed,g:g.course.group,p:[...g.pos,g.yaw].map(n=>+n.toFixed(5)),s:g.progress.score,e:g.progress.errors,q:[...g.solved]});
}
export function restore(seed,group,raw){
 seed=normalizeSeed(seed);
 const course=lesson(group),city=district(seed),progress=fresh(),solved=new Set();
 const g={seed,course,city,progress,solved,pos:[-6,1.64],yaw:0};
 try{
  const a=JSON.parse(raw);
  if(a?.v!==5||a.c!==seed||a.g!==group||!Array.isArray(a.p)||a.p.length!==3||!a.p.every(Number.isFinite)||!Array.isArray(a.q)||new Set(a.q).size!==a.q.length||!a.q.every(id=>course.items.includes(id)))return g;
  const max=course.questions.filter(q=>a.q.includes(q.id)).reduce((n,q)=>n+10*q.level,0);
  if(!Number.isSafeInteger(a.s)||a.s<0||a.s>max||!Number.isSafeInteger(a.e)||a.e<0)return g;
  a.q.forEach(id=>solved.add(id));Object.assign(progress,{score:a.s,errors:a.e,step:solved.size});earn(progress,course.questions.length);
  if(city.free(a.p[0],a.p[1])){g.pos=a.p.slice(0,2);g.yaw=a.p[2];}
 }catch{}
 return g;
}

