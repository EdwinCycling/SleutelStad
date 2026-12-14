import test from 'node:test';
import assert from 'node:assert/strict';
import {CANAL,canalChunk,canalCanWalk} from './dist/canal-layout.js';
import {pathDistance} from './dist/city-side-streets.js';
import {ADVENTURE_STREET_COUNT,sideStreetTheft} from './dist/city-adventure-streets.js';
import {advancePatrol,makePatrol} from './dist/npc-navigation.js';
import {assigned,solveAddress} from './dist/city-addresses.js';
import {loadRouteSave,saveRouteGame} from './dist/ui/mijn-stad.js';
import {streetLesson} from './dist/lessons.js';
import {cityMapMarkup} from './dist/city-world-map.js';
const road=index=>canalChunk(index).network.find(r=>r.kind==='avontuurstraat');

test('25 stabiele straatlussen, zonder overlap met de kadehuizen',()=>{
 const streets=Array.from({length:ADVENTURE_STREET_COUNT},(_,i)=>road(i));
 assert.equal(streets.length,25);
 assert.equal(new Set(streets.map(r=>r.name)).size,25);
 assert.equal(new Set(streets.map(r=>r.station.case.id)).size,25);
 assert.equal(new Set(streets.map(r=>r.station.label)).size,5);
 assert.equal(streets.filter(r=>r.patrol).length,9);
 assert.equal(road(25),undefined);
 assert.ok(streets.some(r=>r.shape==='recht'&&r.width>1.55));
 assert.ok(streets.some(r=>r.shape==='bochtig'&&r.width<1));
 assert.ok(road(CANAL.last)===undefined&&canalChunk(CANAL.last).network.length>0);
 for(const [i,r] of streets.entries()){
  assert.deepEqual(road(i),r);
  const xStart=CANAL.entryX-CANAL.span*i;
  for(let n=1;n<r.points.length;n++){
   const [a,b]=r.points[n-1],[x,z]=r.points[n];
   assert.ok(x<xStart&&x>xStart-CANAL.span);
   for(let f=0;f<=1;f+=.125)assert.ok(canalCanWalk(a+(x-a)*f,b+(z-b)*f),r.name);
  }
  for(const [x,z] of r.joins)assert.ok(canalCanWalk(x,z-1)&&canalCanWalk(x,z+1),r.name);
  for(const p of canalChunk(i).parcels.filter(p=>p.facing===-1))assert.ok(pathDistance(p.x,p.z,r.points)>1.62+.23,r.name);
  assert.ok(canalCanWalk(...r.station.approach),r.name);
  assert.ok(canalCanWalk(r.station.x,r.station.z-1.42),r.name);
  assert.equal(new Set(r.station.case.answers).size,r.station.case.answers.length,r.name);
  if(r.patrol){
   const p=makePatrol(r.patrol.waypoints,r.patrol.speed);
   const v=Array.from({length:700},()=>advancePatrol(p,.05,canalCanWalk));
   assert.ok(v.every(t=>canalCanWalk(t.x,t.z))&&v.every(t=>t.speed>0),r.name);
  }
 }
});
test('opgavebeloning en begrensde straatdief blijven bewaard',()=>{
 const r=road(0),q=r.station.case,state={score:14,keys:2,errors:0,open:true};
 assert.equal(solveAddress(state,q,q.correct),'correct');
 assert.ok(assigned(state,q));
 assert.equal(solveAddress(state,q,q.correct),'done');
 assert.equal(sideStreetTheft(state,r.patrol.id),5);
 assert.equal(state.keys,2);
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.ok(saveRouteGame(storage,streetLesson,new Set(),state,0));
 const saved=loadRouteSave(storage,streetLesson).game;
 assert.equal(saved.score,14+q.reward-5);
 assert.equal(sideStreetTheft(saved,r.patrol.id),null);
 assert.ok(assigned(saved,q));
 assert.equal(sideStreetTheft({score:2},r.patrol.id),2);
 assert.match(cityMapMarkup({x:r.station.x,z:r.station.z},saved),/Fietsenmakersstraat.*opgelost/);
});
