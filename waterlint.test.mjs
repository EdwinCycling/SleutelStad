import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk,canalQuarterAt,canalActiveIndexes} from './dist/canal-layout.js';
import {cityMapData,cityMapMarkup} from './dist/city-world-map.js';
import {schoolPlaceLabel} from './dist/school/city-places.js';

test('Waterlint is a stable city extension with two links, two bridges and one walking loop',()=>{
 const a=canalChunk(0),w=a.waterlint;
 assert.deepEqual(w,canalChunk(0).waterlint);
 assert.equal(canalChunk(1).waterlint,null);
 assert.equal(w.joins.length,2);
 for(const points of [...w.roads.map(r=>r.points),...w.bridges.map(b=>[[b.x,b.z-b.length/2+.03],[b.x,b.z+b.length/2-.03]])]){
  for(let i=1;i<points.length;i++){
   const [ax,az]=points[i-1],[bx,bz]=points[i],n=Math.ceil(Math.hypot(ax-bx,az-bz)/.09);
   for(let j=0;j<=n;j++)assert.ok(canalCanWalk(ax+(bx-ax)*j/n,az+(bz-az)*j/n),[ax,az,bx,bz,j]);
  }
 }
 for(const [x,z] of w.river.slice(1,-1))if(w.bridges.every(b=>Math.abs(x-b.x)>b.half+.14))assert.ok(!canalCanWalk(x,z),[x,z]);
 for(const p of w.parcels){assert.ok(a.parcels.includes(p));assert.equal(canalCanWalk(p.x,p.z),w.homes.some(h=>h.id===p.id));}
 assert.ok(canalActiveIndexes(w.x).includes(0));
 assert.equal(canalQuarterAt(w.x,w.z).name,'Waterlint');
 assert.equal(schoolPlaceLabel(w.station.id),'Waterlint · wijkbord');
 const player={x:w.x,z:w.z};
 assert.ok(cityMapData(player,{open:true}).landmarks.some(l=>l.label==='Waterlint'));
 assert.match(cityMapMarkup(player,{open:true}),/Waterlint/);
 assert.doesNotMatch(cityMapMarkup(player,{open:false}),/Waterlint/);
});

test('Waterlint scatters reachable items, keeps the chest locked until the key is found, and pays once',async()=>{
 const {WATERLINT_FINDS,WATERLINT_CHEST,useWaterlintFind,waterlintTargets,waterlintProgress}=await import('./dist/waterlint-hunt.js');
 const {loadRouteSave,saveRouteGame}=await import('./dist/ui/mijn-stad.js');
 const {streetLesson}=await import('./dist/lessons.js');
 for(const f of [...WATERLINT_FINDS,WATERLINT_CHEST])assert.ok(canalCanWalk(f.x,f.z),f.id);
 let state={score:40};
 const chest=WATERLINT_CHEST;
 assert.equal(useWaterlintFind(state,chest.id).kind,'locked');
 assert.equal(state.score,40);
 for(const f of WATERLINT_FINDS){
  assert.equal(useWaterlintFind(state,f.id).kind,'picked');
  assert.equal(useWaterlintFind(state,f.id),null);
 }
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 saveRouteGame(storage,streetLesson,new Set(),state,0);
 state=loadRouteSave(storage,streetLesson).game;
 const attempt=useWaterlintFind(state,chest.id);
 assert.equal(attempt.kind,'quiz');
 assert.equal(useWaterlintFind(state,chest.id,(attempt.question.correct+1)%3).kind,'wrong');
 assert.equal(state.score,40);
 assert.equal(useWaterlintFind(state,chest.id,attempt.question.correct).kind,'open');
 assert.equal(useWaterlintFind(state,chest.id),null);
 assert.equal(state.score,60);
 assert.deepEqual(waterlintProgress([chest.id]),[]);
 assert.deepEqual(waterlintTargets(state),[]);
 assert.deepEqual(waterlintTargets(state,true).map(f=>schoolPlaceLabel(f.id)),['Waterlint · gevonden schetsboek','Waterlint · gevonden brief','Waterlint · brugwachterskist']);
 assert.doesNotMatch(cityMapMarkup({x:-27,z:12},{open:true}),/Koperen sleutel|Brugwachterskist|Schetsboek/);
});

test('Waterlint uses only modern homes, with several roof silhouettes and no historical gables',async()=>{
 const {modernHouseDesign}=await import('./dist/modern-house-kit.js');
 const {canalHouseDesign}=await import('./dist/canal-house-kit.js');
 const w=canalChunk(0).waterlint;
 const modern=w.parcels.map(modernHouseDesign);
 assert.equal(modern.length,8);
 assert.ok(modern.every(Boolean));
 assert.deepEqual(new Set(modern.map(m=>m.roof)),new Set(['plat','verspringend','loggia']));
 assert.ok(w.parcels.every(p=>!canalHouseDesign(p,0)));
 const old=[2,3,4].flatMap(i=>canalChunk(i).parklus.parcels.map(p=>({p,i})));
 assert.ok(old.some(({p,i})=>canalHouseDesign(p,i)?.kind==='trapgevel'));
 assert.ok(old.some(({p,i})=>canalHouseDesign(p,i)?.kind==='halsgevel'));
 assert.ok(old.every(({p})=>!modernHouseDesign(p)));
});

test('two house interiors have a real threshold, collision and a school-compatible task carrier',async()=>{
 const {homeBlocks,inWaterlintHome}=await import('./dist/waterlint-homes.js');
 const w=canalChunk(0).waterlint;
 assert.equal(w.homes.length,2);
 for(const h of w.homes){
  const {x,z}=h.door;
  assert.ok(homeBlocks(h,x,z,false),h.name);
  assert.ok(!homeBlocks(h,x,z,true),h.name);
  for(let offset=-1.42;offset<=1.01;offset+=.07){
   assert.ok(canalCanWalk(x,z+offset*h.face),[h.id,offset]);
   assert.ok(!homeBlocks(h,x,z+offset*h.face,true),[h.id,offset]);
  }
  assert.ok(homeBlocks(h,x-.43,z,true),h.name);
  assert.ok(inWaterlintHome(h,h.station.x,h.station.z));
  assert.ok(schoolPlaceLabel(h.station.id));
  for(const f of h.furniture)assert.ok(homeBlocks(h,f.x,f.z,true));
 }
});

test('Waterlint stays reachable east of x=-26 without taking over Como’s entrance',async()=>{
 const {inComoDistrict,COMO_CITY_PATHS}=await import('./dist/como-layout.js');
 const w=canalChunk(0).waterlint;
 for(const [x,z] of w.roads.flatMap(r=>r.points))assert.equal(inComoDistrict(x,z),false,[x,z]);
 for(const h of w.homes)assert.equal(inComoDistrict(h.door.x,h.door.z),false,h.id);
 for(const [x,z] of COMO_CITY_PATHS.flatMap(p=>p.points).filter(p=>p[1]>12))assert.ok(inComoDistrict(x,z),[x,z]);
 assert.ok(inComoDistrict(0,12.01));
});
