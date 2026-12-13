import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group} from './dist/vendor/three.module.min.js';
import {parts,breeze} from './dist/groen-kit.js';
import {gardens,pose,plant,animate,prune} from './dist/stadsnatuur.js';
import {restore,guide,stops,windowAt,encode} from './dist/stad-plan.js';

test('fixed roots, changing wind, deterministic planting and wildlife',()=>{
 const home=restore('TUIN-01',7).city.get(0,0);
 assert.deepEqual(gardens(home),gardens(restore('TUIN-01',7).city.get(0,0)));
 assert.notDeepEqual(gardens(home),gardens(restore('PLEIN-02',7).city.get(0,0)));
 assert.equal(parts('linde',1)[0].flex,0);
 assert.notEqual(breeze(0,2,1),breeze(0,2,3));
 assert(Math.abs(breeze(1,0,2.23)-breeze(0,0,2))<1e-6);
 for(const id of ['mus','atalanta']){
  const animal={id,x:0,z:0,seed:2,angle:1};
  assert.notDeepEqual(pose(animal,0),pose(animal,1));
  assert.deepEqual(pose(animal,0),pose(animal,0));
 }
});
test('animated instance matrices, stationary trunk and Canvas geometry',()=>{
 for(const gl of [false,true]){
  const g=new Group();plant(g,restore('TUIN-01',7).city.get(0,0),gl);
  const {bins}=g.userData.garden[0];
  function snapshot(t){
   animate(g,-8,-2,t,gl);
   return bins.map(({mesh})=>gl?Array.from(mesh.instanceMatrix.array.slice(0,mesh.count*16)):mesh.userData.botany.flatMap(q=>[...q.v,...q.w]));
  }
  const a=snapshot(0),b=snapshot(1);
  assert(a.flat().every(Number.isFinite)&&b.flat().every(Number.isFinite));
  assert.notDeepEqual(a[0],b[0]);
  const n=gl?16:6;
  assert.deepEqual(a[1].slice(0,n),b[1].slice(0,n));
  assert.deepEqual(snapshot(0),a);prune(g);
 }
});
test('guided walking clears tree trunks and retains compact V5 saves',()=>{
 for(const seed of ['TUIN-01','PLEIN-02','LEIDEN-5']){
  const game=restore(seed,7),trees=windowAt(0,0).flatMap(k=>gardens(game.city.get(...k))).filter(p=>p.id==='linde');
  for(const id of ['pc','bus','plein','wall','bieb']){
   const path=guide(game.city.free,game.pos,stops[id].at);
   assert(path.length);
   for(const [x,z] of path){
    const [X,Z]=game.pos;
    for(let i=0;i<=120;i++)for(const p of trees)
     assert(Math.hypot(X+(x-X)*i/120-p.x,Z+(z-Z)*i/120-p.z)>.45,seed+id+p.x);
    game.pos=[x,z];
   }
  }
  assert.equal(JSON.parse(encode(game)).v,5);assert(encode(game).length<220);
 }
});
