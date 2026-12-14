import test from 'node:test';
import assert from 'node:assert/strict';
import {PARIS_ATELIERS,atelierPoint,atelierContains,parisBlocks,planParisSlice} from './dist/paris-layout.js';
import {canalCanWalk} from './dist/canal-layout.js';
import {schoolPlaceLabel,cityPlaceWaiting,recordCityVisit} from './dist/school/city-places.js';
import {cityMapData} from './dist/city-world-map.js';

test('three distinct atelier interiors connect to public footpaths and block walls and furniture',()=>{
 assert.equal(PARIS_ATELIERS.length,3);
 assert.equal(new Set(PARIS_ATELIERS.map(b=>b.station.device)).size,3);
 for(const b of PARIS_ATELIERS){
  const blocks=({x,z})=>parisBlocks(planParisSlice(x-6,x+6),x,z);
  for(let offset=-2.6;offset<=2.7;offset+=.1){
   const p=atelierPoint(b,0,b.depth/2-offset);
   assert.ok(canalCanWalk(p.x,p.z)&&!blocks(p),b.name+' '+offset);
  }
  for(const p of [atelierPoint(b,b.width/2-.05,0),atelierPoint(b,.9,b.depth/2),atelierPoint(b,0,-b.depth/2+.05),b.station]){
   assert.ok(blocks(p),b.name);
  }
  const stand=atelierPoint(b,0,.30);
  assert.ok(atelierContains(b,stand.x,stand.z));
  const out=atelierPoint(b,0,b.depth/2+.40);
  assert.ok(!atelierContains(b,out.x,out.z));
  assert.ok(cityMapData(out,{open:true}).landmarks.some(l=>l.id===b.id));
 }
});

test('each atelier is approved for the shared school question selection and revisit rules',()=>{
 for(const b of PARIS_ATELIERS){
  assert.equal(schoolPlaceLabel(b.station.id),b.station.screen);
  assert.ok(cityPlaceWaiting(recordCityVisit([],b.station.id),b.station.id));
 }
});
