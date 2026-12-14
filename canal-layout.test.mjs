import test from 'node:test';
import assert from 'node:assert/strict';
import {CANAL,canalChunk,canalCanWalk,canalActiveIndexes} from './dist/canal-layout.js';

test('adjacent generated quarters meet exactly without loading the complete city',()=>{
 const ids=[0,1,2,49,999,9998];
 for(const index of ids){
  const a=canalChunk(index),b=canalChunk(index+1);
  assert.deepEqual(a.spine.at(-1),b.spine[0]);
  const [jointX,jointZ]=b.spine[0];
  assert.ok(canalCanWalk(jointX,jointZ+CANAL.pathOffset),'exacte naad is loopbaar');
  assert.deepEqual(a,canalChunk(index));
  assert.ok(canalActiveIndexes(a.spine[3][0]).length<=3);
 }
 assert.notDeepEqual(canalChunk(0).spine.map(p=>p[1]),canalChunk(1).spine.map(p=>p[1]));
 assert.ok(canalChunk(0).bridges.length>=2);
});
test('a gracht is not walkable except over the bridge, with a continuous route back to the plaza',()=>{
 const a=canalChunk(0);
 assert.equal(a.spine[0][0],CANAL.entryX);
 assert.equal(a.spine[0][1]+CANAL.pathOffset,CANAL.entryZ);
 for (const [x,z] of a.spine.slice(1,-1))assert.equal(canalCanWalk(x,z+CANAL.pathOffset),true);
 assert.equal(canalCanWalk(...a.spine[Math.floor(a.spine.length/2)]),false);
 for(const b of a.bridges){
  assert.equal(canalCanWalk(b.x,b.z),true);
  assert.equal(canalCanWalk(b.x,b.z+2.6),true);
  assert.equal(canalCanWalk(b.x,b.z-2.6),true);
 }
});
