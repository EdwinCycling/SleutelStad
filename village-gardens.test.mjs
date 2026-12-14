import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';
import {GARDEN_STYLES,villageGardenPlants} from './dist/village-gardens.js';
import {parts} from './dist/groen-kit.js';

test('seeded villages mix small gardens and shared green without planting over houses or routes',()=>{
 const styles=new Set(), ranges=new Set();let planted=0,fronts=0,shared=0;
 for(let i=3;i<48;i++){
  const c=canalChunk(i);
  if(i<10)assert.deepEqual(c.gardens,canalChunk(i).gardens);
  if(c.gardens.length)planted++;
  for(const g of c.gardens){
   styles.add(g.style);ranges.add(g.kind);
   if(g.kind==='voortuin')fronts++;else shared++;
   assert.ok(GARDEN_STYLES[g.style]);
   for(const p of villageGardenPlants(g)){
    assert.ok(parts(p.id,p.seed).length>0);
    assert.ok(Math.abs(g.x-p.x)<g.width/2);
    assert.ok(Math.abs(g.z-p.z)<g.depth/2);
   }
   for(const f of [-.49,-.25,0,.25,.49])for(const q of [-.49,-.25,0,.25,.49]){
    const x=g.x+g.width*f,z=g.z+g.depth*q;
    assert.equal(canalCanWalk(x,z),false,`garden ${i} must stay off walking areas at ${x},${z}`);
    assert.ok(c.parcels.every(h=>Math.abs(x-h.x)>(h.parcelWidth??2.78)/2||Math.abs(z-h.z)>(h.parcelDepth??3.14)/2));
   }
  }
  for(const street of c.network.filter(s=>s.kind==='woonstraat'||s.kind==='doorsteek')){
   assert.ok(street.points.filter(([x])=>x<c.spine[0][0]-.01&&x>c.spine.at(-1)[0]+.01)
    .every(([x,z])=>canalCanWalk(x,z)),`same connected sidewalks in chunk ${i}`);
  }
 }
 assert.ok(planted>=40&&fronts>=50&&shared>=30);
 assert.equal(styles.size,3);assert.equal(ranges.size,2);
});
