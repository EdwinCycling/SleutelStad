import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {COMO_SHORE_PLANTS,COMO_DUCKS,duckPose} from './dist/como-nature-data.js';
import {comoAllows,comoFerryPose,COMO_LAKE_Y} from './dist/como-layout.js';
import {parts} from './dist/groen-kit.js';
import {pose} from './dist/stadsnatuur.js';
test('shoreline has distinct habitats and real wind-responsive reed blades',()=>{
 assert.equal(new Set(COMO_SHORE_PLANTS.map(p=>p.id)).size>=6,true);
 assert(COMO_SHORE_PLANTS.filter(p=>p.id==='riet').length>=8);
 assert(COMO_SHORE_PLANTS.filter(p=>['linde','wilg','cipres'].includes(p.id)).every(p=>!comoAllows(p.x,p.z)));
 for(const p of COMO_SHORE_PLANTS.filter(p=>p.id==='riet')){
  const blades=parts('riet',p.seed);assert(blades.some(b=>b.mode==='blade'&&b.b[1]>.8&&b.flex>.11));
  assert.notEqual(pose(p,2)[5],pose(p,5)[5]);
 }
});
test('mallards swim and turn, staying in water clear of the ferry and jetty',()=>{
 for(const a of COMO_DUCKS){
  const first=duckPose(a,0),later=duckPose(a,5);
  assert.notEqual(first.x,later.x);assert.notEqual(first.yaw,later.yaw);
  for(let t=0;t<=100;t+=.4){
   const p=duckPose(a,t),f=comoFerryPose(t);
   assert(p.x>-10&&p.x<6&&p.z>=64.7&&p.z<71);
   assert(p.y>COMO_LAKE_Y&&p.y<COMO_LAKE_Y+.12);
   assert(!comoAllows(p.x,p.z)&&Math.hypot(p.x-f.x,p.z-f.z)>3.8);
  }
 }
});
