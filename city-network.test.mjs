import test from 'node:test';
import assert from 'node:assert/strict';
import {canalCanWalk,canalGetChunk} from './dist/canal-layout.js';
import {cityMapData,cityMapMarkup} from './dist/city-world-map.js';

test('rear streets connect three existing quarters and share the geometry actually used by the game',()=>{
 for(let index=0;index<3;index++){
  const area=canalGetChunk(index),network=area.network??[];
  assert.ok(network.length>=2,'a district needs a lane to the common backstreet');
  for(const path of network){
   assert.ok(path.points.every(([x,z])=>canalCanWalk(x,z)),'walkable ribbon including boundary');
   assert.ok(area.surfaces.some(s=>s.kind==='achterstraat'));
  }
  assert.deepEqual(network[0].points[0],area.quarter.routes[0][4]);
  assert.deepEqual(network[0].points.at(-1),network[1].points.find(p=>p[0]===network[0].points.at(-1)[0]&&p[1]===network[0].points.at(-1)[1]));
 }
 const a=canalGetChunk(0).network[1].points.at(-1),b=canalGetChunk(1).network[1].points[0];
 assert.deepEqual(a,b);
 assert.ok(!canalCanWalk(-40.65,-71),'decor scenery is not a new walkable world');
});

test('the map labels the shop and construction yard even before the gate opens',()=>{
 const player={x:0,z:6};
 assert.ok(cityMapData(player,{open:false}).landmarks.some(p=>p.label==='Steenwerf / Bouwplaats'));
 assert.ok(!cityMapData(player,{open:false}).segments.length);
 const svg=cityMapMarkup(player,{open:true});
 assert.match(svg,/Lindelaan/);
 assert.doesNotMatch(svg,/270 km/);
});

test('new generated neighborhoods keep a curving connected street network beyond the first three',()=>{
 for(const index of [3,4,8,27,81,999]){
  const area=canalGetChunk(index),roads=area.network;
  assert.ok(roads.length>=3,`buurt ${index} has a through lane and two plaza connections`);
  assert.deepEqual(roads[0].points[0],area.quarter.routes[0][4]);
  assert.deepEqual(roads[2].points[0],area.quarter.routes[1][4]);
  for(const road of roads){
   assert.ok(road.points.length>=4,'routes use curved, seeded control points');
   for(const [x,z] of road.points)assert.ok(canalCanWalk(x,z),`route point ${x},${z} in ${index} is not walkable`);
   assert.ok(road.surfaces.every(s=>s.kind==='achterstraat'));
  }
  assert.ok(roads[1].points.at(0)[0]>roads[1].points.at(-1)[0]);
  assert.deepEqual(roads[1].points[0],canalGetChunk(index-1).network[1].points.at(-1),'through lane joins previous neighborhood');
  assert.deepEqual(roads[1].points.at(-1),canalGetChunk(index+1).network[1].points[0],'through lane joins next neighborhood');
  const touches=(point,path)=>Math.min(...path.points.map(p=>Math.hypot(p[0]-point[0],p[1]-point[1])))<1e-8;
  assert.ok(touches(roads[3].points[0],roads[1]),'first cut-through meets the main street');
  assert.ok(touches(roads[3].points.at(-1),roads[4]),'first cut-through meets the quieter residential lane');
  assert.ok(touches(roads[5].points[0],roads[1]),'second cut-through returns to the main street');
  assert.ok(touches(roads[5].points.at(-1),roads[4]),'second cut-through completes the block loop');
  if(index>3)assert.deepEqual(roads[4].points[0],canalGetChunk(index-1).network[4].points.at(-1),'residential lane joins previous block');
  assert.deepEqual(roads[4].points.at(-1),canalGetChunk(index+1).network[4].points[0],'residential lane joins next block');
 }
});

test('the first hand-built districts join the procedural street network at their shared edge',()=>{
 const last=canalGetChunk(2),next=canalGetChunk(3);
 assert.deepEqual(last.network[1].points.at(-1),next.network[1].points[0]);
 assert.ok(canalCanWalk(...last.network[1].points.at(-1)));
});

test('the map follows a later neighborhood and labels its visible loop',()=>{
 const area=canalGetChunk(18);
 const p={x:area.quarter.x,z:area.quarter.z};
 const map=cityMapData(p,{open:true});
 const svg=cityMapMarkup(p,{open:true});
 assert.equal(map.here,18);
 assert.ok(map.landmarks.some(m=>m.label===area.quarter.name+' · wijk 19'));
 assert.match(svg,/Doorsteken verbinden de woonstraat met de Lindelaan/);
 assert.doesNotMatch(svg,/Boekenmarkt|Kaartenhuis/);
});

test('the residential lane has seeded frontages facing the street, never on a walkable surface',()=>{
 for(const index of [3,4,8,27,81,999]){
  const area=canalGetChunk(index);
  const houses=area.parcels.filter(h=>h.street==='woonstraat');
  assert.equal(houses.length,3);
  assert.ok(houses.every(h=>h.facing===1&&h.floors>=1&&h.floors<=2));
  for(const h of houses)for(const [dx,dz] of [[0,0],[-1.42,1.8],[1.42,1.8]]){
   assert.ok(!canalCanWalk(h.x+dx,h.z+dz));
  }
 }
});

test('side streets add seeded loops and buildings without moving established routes',()=>{
 const flavors=new Set(),ids=new Set();
 for(const index of [0,1,2,3,4,8,27,75,81,999,9999,10000]){
  const area=canalGetChunk(index),loop=area.network.find(r=>r.kind==='zijhof');
  const main=area.network.find(r=>r.kind==='woonstraat')??area.network.find(r=>r.kind==='laan');
  flavors.add(loop.name);
  assert.notDeepEqual(loop.joins[0],loop.joins[1]);
  assert.ok(loop.joins.every(ends=>main.points.some(p=>p===ends)));
  loop.points.forEach(([x,z])=>assert.ok(canalCanWalk(x,z),`wijk ${index}: ${x},${z}`));
  assert.ok(loop.points.some(([x,z])=>main.points.every(([a,b])=>Math.hypot(x-a,z-b)>4)));
  const homes=area.parcels.filter(h=>h.street==='zijhof');
  assert.ok(homes.length>=1&&homes.length<=4,`wijk ${index}`);
  for(const h of homes){
   assert.ok(!ids.has(h.id)); ids.add(h.id);
   for(const dx of [-1.4,0,1.4])for(const dz of [-1.65,0,1.65])
    assert.ok(!canalCanWalk(h.x+dx,h.z+dz),`huis ${h.id} verspert de weg`);
  }
 }
 assert.equal(flavors.size,4);
});
test('side street geometry and houses are unchanged after chunk cache eviction',()=>{
 const first=canalGetChunk(18);
 for(let i=40;i<54;i++)canalGetChunk(i);
 assert.deepEqual(canalGetChunk(18),first);
 const loop=first.network.find(r=>r.kind==='zijhof');
 assert.match(cityMapMarkup({x:loop.points[5][0],z:loop.points[5][1]},{open:true}),new RegExp(loop.name));
});
