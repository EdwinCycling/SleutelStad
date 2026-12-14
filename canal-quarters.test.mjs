import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';

test('seeded blocks add three different loops that meet the old quay at both ends',()=>{
 const quarters=Array.from({length:9},(_,i)=>canalChunk(i));
 assert.equal(new Set(quarters.map(q=>q.quarter.kind)).size,3);
 const sequence=Array.from({length:40},(_,i)=>canalChunk(i).quarter.kind);
 assert.ok(sequence.some((s,i)=>i>4&&s!==sequence[i-3]),'geen vaste ronde van drie');
 for(const [i,chunk] of quarters.entries()){
  assert.deepEqual(chunk,canalChunk(i));
  if(i)assert.notEqual(chunk.quarter.kind,quarters[i-1].quarter.kind);
  assert.equal(chunk.quarter.routes.length,2);
  assert.notDeepEqual(chunk.quarter.routes[0][0],chunk.quarter.routes[1][0]);
  for(const route of chunk.quarter.routes)for(const [x,z] of route)
   assert.ok(canalCanWalk(x,z),`ongeldige route in ${i} bij ${x},${z}`);
 }
});
test('district props use existing models and stay clear of both passage lines',()=>{
 const types=new Set();
 for(let i=0;i<100;i++){
  const {quarter:{objects,routes}}=canalChunk(i);
  for(const p of objects){
   types.add(p.id);
   for(const path of [p.main,p.lite])assert.ok(existsSync(new URL('./dist/models/'+path,import.meta.url)),path);
   for(const route of routes)for(const [x,z] of route)
    assert.ok(Math.hypot(x-p.x,z-p.z)>p.radius+.52,`object op hoofdroute: ${i}/${p.id}`);
  }
 }
 assert.ok(types.size>=7);
});
