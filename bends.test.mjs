import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,loadedIndexes,shortSave,loadSave} from './dist/world-code.js';
import {neighborhood,curveSamples} from './dist/bends.js';
const eq=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-8);
test('streets are curved and both distinct walkways reach the same square',()=>{
 const {arrival,branchL,branchR,depart}=neighborhood(generate('TUIN-01',0,2));
 assert.deepEqual(arrival.at(-1),branchL[0]);assert.deepEqual(branchL[0],branchR[0]);
 assert.deepEqual(branchL.at(-1),branchR.at(-1));assert.deepEqual(branchR.at(-1),depart[0]);
 assert.ok(branchL[2][0]<-3);assert.ok(branchR[2][0]>3);
 const line=curveSamples(branchL,10);
 assert.ok(eq(line[0],branchL[0])&&eq(line.at(-1),branchL.at(-1)));
 assert.ok(line.length>35);
 assert.ok(Math.abs((line[4][0]-line[3][0])*(line[3][1]-line[2][1])-(line[3][0]-line[2][0])*(line[4][1]-line[3][1]))>.0001);
});
test('bending has distinct versions and matching street seams',()=>{
 for(const seed of ['TUIN-01','PLEIN-02','DE-DEMO'])for(let i=0;i<60;i++){
  const a=neighborhood(generate(seed,i,2)),b=neighborhood(generate(seed,i+1,2));
  assert.deepEqual(a.depart.at(-1),b.arrival[0]);
 }
 assert.notDeepEqual(neighborhood(generate('TUIN-01',0,2)),neighborhood(generate('PLEIN-02',0,2)));
 assert.deepEqual(loadedIndexes(-49,true,2),[0,1,2,3]);assert.deepEqual(loadedIndexes(0,false,2),[0,1]);assert.deepEqual(loadedIndexes(0,false,1),[0]);
});
test('the first save stays usable only in the first ruleset',()=>{
 const raw=shortSave('PLEIN-02',{x:0,z:-20,floor:0,yaw:0,gate:true},1);
 assert.ok(loadSave(raw,'PLEIN-02',1).gate);
 assert.equal(loadSave(raw,'PLEIN-02',2),null);
});
