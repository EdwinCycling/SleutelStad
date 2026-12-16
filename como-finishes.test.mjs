import test from 'node:test';
import assert from 'node:assert/strict';
import {surfaceProfile,finishRelief,comoVerge} from './dist/como-finishes.js';
import {COMO_HILL,COMO_GATE_IDS,comoAllows,comoHeight,comoHillGround} from './dist/como-layout.js';
test('town, mountain and ruin use different weathered material profiles',()=>{
 assert.equal(surfaceProfile('steeg'),'porfier');
 assert.equal(surfaceProfile('bergpad'),'grind');
 assert.equal(surfaceProfile('ruine'),'masonry');
 assert.equal(surfaceProfile('como-water'),null);
 for(const type of ['porfier','grind','masonry','plaster','wood']){
  const values=Array.from({length:67},(_,i)=>finishRelief(type,(i/67),.39));
  assert(values.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
  assert(new Set(values.map(v=>v.toFixed(2))).size>6);
  assert(Math.abs(finishRelief(type,.118,.91)-finishRelief(type,1.118,1.91))<1e-8);
 }
});
test('rock and meadow details are deterministic and outside the navigable mountain route',()=>{
 const all=Object.fromEntries(COMO_GATE_IDS.map(id=>[id,true]));
 const sites=comoVerge(COMO_HILL,all);
 assert.deepEqual(sites,comoVerge(COMO_HILL,all));
 assert(sites.length>65);
 assert(sites.every(({x,z})=>!comoAllows(x,z,all)));
 assert(sites.some(s=>s.kind==='fern')&&sites.some(s=>s.kind==='rock'));
});
test('hill apron does not cover the climb and continues beyond the old hard edge',()=>{
 for(let i=1;i<COMO_HILL.length;i++){
  const [a,b]=COMO_HILL[i-1],[x,z]=COMO_HILL[i];
  for(let j=0;j<=10;j++){
   const h=a+(x-a)*j/10,v=b+(z-b)*j/10;
   assert(comoHeight(h,v)-comoHillGround(h,v)>=.35);
  }
 }
 assert(comoHillGround(48,59)>1);
 assert(Math.abs(comoHillGround(43,58)-comoHillGround(43.1,58))<.2);
});
