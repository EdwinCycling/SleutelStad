import test from 'node:test';
import assert from 'node:assert/strict';
import {gardens,pose} from './dist/stadsnatuur.js';
import {canalChunk} from './dist/canal-layout.js';

test('settled quay gardens use stable local nature and leave the stone path clear',()=>{
 const make=n=>gardens({kind:'kaai',n,...canalChunk(n).plaza});
 assert.deepEqual(make(1),make(1));
 assert.ok(make(0).some(p=>p.id==='atalanta'));
 assert.ok(make(1).some(p=>p.id==='mus'));
 for(const n of [0,1]){
  const list=make(n),{quay:{props},plaza}=canalChunk(n);
  for(const p of list.filter(x=>x.id==='linde')) {
   assert.ok(p.z>plaza.z+2.55);
   assert.ok(props.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>q.radius+.3));
  }
  for(const p of list.filter(x=>['mus','atalanta'].includes(x.id)))assert.notDeepEqual(pose(p,.8),pose(p,1.9));
 }
});
