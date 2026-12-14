import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';
import {canalHouseDesign,GABLE_PROFILES,ROW_STYLE} from './dist/canal-house-kit.js';
import {bouwdoos} from './dist/bouwdoos-manifest.js';
import {pathDistance} from './dist/city-side-streets.js';
test('seeded canal frontages reuse real roof assets with five distinct, symmetrical profiles',()=>{
 const seen=new Set();
 for(let i=0;i<32;i++){
  const p=canalChunk(i).parcels;
  assert.deepEqual(p,canalChunk(i).parcels);
  for(const plot of p.filter(p=>!p.street)){
   const d=canalHouseDesign(plot,i);seen.add(d.kind);
   assert.ok(bouwdoos.modules[d.roof]);assert.ok(d.rise>0);
  }
 }
 assert.deepEqual(seen,new Set(['trapgevel','halsgevel','klokgevel','tuitgevel','lijstgevel']));
 for(const points of Object.values(GABLE_PROFILES)){
  assert.equal(points[0][0],-.5);assert.equal(points.at(-1)[0],.5);
  assert.equal(Math.max(...points.map(p=>p[1])),1);
  assert.deepEqual(points,points.toReversed().map(([x,y])=>[x===0?0:-x,y]));
 }
});
test('terraced houses share walls without overlapping, and stay off walkable street space',()=>{
 let rows=0;
 for(let i=3;i<40;i++){
  const chunk=canalChunk(i),p=chunk.parcels.filter(p=>p.street==='woonstraat');
  if(!p.length)continue;
  rows++;
  assert.equal(p.length,3);
  assert.equal(new Set(p.map(v=>canalHouseDesign(v,i).brick)).size,ROW_STYLE.length);
  for(let n=0;n<p.length;n++){
   const h=p[n];
   assert.ok(!canalCanWalk(h.x,h.z));
   assert.ok(chunk.network.filter(s=>s.kind!=='adventure'&&s.kind!=='steegvondst').every(s=>pathDistance(h.x,h.z,s.points)>2.6));
   if(n)assert.ok(Math.abs((h.x-p[n-1].x)-h.parcelWidth)<1e-8);
  }
 }
 assert.ok(rows>=24, 'real rows appear across most generated neighborhoods');
});
