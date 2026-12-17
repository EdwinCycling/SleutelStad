import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';

test('De drie hofpaden sluiten aan op de steeg en Lindelaan, ook uit het midden',()=>{
 for(let i=0;i<3;i++){
  const a=canalChunk(i),r=a.network.find(p=>p.kind==='hofpad');
  assert.ok(r);
  assert.deepEqual(r,canalChunk(i).network.find(p=>p.kind==='hofpad'));
  assert.ok(a.network.find(p=>p.kind==='steeg').points.some(([x,z])=>Math.hypot(x-r.points[0][0],z-r.points[0][1])<1e-6));
  assert.ok(a.network.find(p=>p.kind==='laan').points.some(([x,z])=>Math.hypot(x-r.points.at(-1)[0],z-r.points.at(-1)[1])<1e-6));
  for(let j=1;j<r.points.length;j++){
   const [x,z]=r.points[j-1],[u,v]=r.points[j],d=Math.hypot(u-x,v-z),n=Math.ceil(d/.04);
   for(let k=0;k<=n;k++)for(const s of [-.29,0,.29])
    assert.ok(canalCanWalk(x+(u-x)*k/n+(v-z)*s/d,z+(v-z)*k/n-(u-x)*s/d),r.name+' segment '+j);
  }
 }
});
