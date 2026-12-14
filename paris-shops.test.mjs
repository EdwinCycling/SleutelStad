import test from 'node:test';
import assert from 'node:assert/strict';
import {PARIS_DISTRICTS,PARIS_SHOPS,PARIS_STATIONS} from './dist/paris-districts.js';
import {parisBlocks} from './dist/paris-layout.js';
import {canalGetChunk,canalIndex,canalCanWalk} from './dist/canal-layout.js';
import {cityMapData,cityMapMarkup} from './dist/city-world-map.js';

test('each Paris district has exactly one reachable Steenwerf with a unique ID',()=>{
 assert.equal(new Set(PARIS_SHOPS.map(s=>s.id)).size,PARIS_DISTRICTS.length);
 for(const d of PARIS_DISTRICTS){
  const [s,...extras]=PARIS_SHOPS.filter(s=>s.district===d.id);
  assert.ok(s,d.name);assert.equal(extras.length,0);
  const a=canalGetChunk(canalIndex(s.x)).paris;
  assert.ok(a.shops.includes(s));
  assert.ok(canalCanWalk(s.x,s.z)&&!parisBlocks(a,s.x,s.z),s.id);
  assert.ok(PARIS_STATIONS.every(q=>Math.hypot(s.x-q.x,s.z-q.z)>2.4),s.id);
  assert.ok(cityMapData(s,{open:true}).landmarks.some(l=>l.id===s.id&&l.kind==='shop'));
  assert.match(cityMapMarkup(s,{open:true}),/Steenwerf-filiaal/);
 }
});
