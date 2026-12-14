import test from 'node:test';
import assert from 'node:assert/strict';
import {advancePatrol,advanceShortChase,boxAtNPC,makePatrol,makeShortChase,npcGroundHeight,SHORT_CHASE} from './dist/npc-navigation.js';

test('a patrol checks the swept route and reverses instead of entering solid objects',()=>{
 const patrol=makePatrol([[0,0],[4,0],[4,2]],1.3);
 const clear=(x,z)=>!boxAtNPC(x,z,{x:1.55,z:0,a:.38,c:.4},.26);
 let reversed=false;
 let max=0;
 for(let i=0;i<100;i++){
  const sample=advancePatrol(patrol,.05,clear);
  max=Math.max(max,sample.x);
  assert.ok(clear(sample.x,sample.z));
  reversed||=sample.dx<0;
 }
 assert.ok(max>.85&&max<1.17);
 assert.ok(reversed);
});
test('patrol support height is the visible top of the pavement, not the low terrain below',()=>{
 const slab=(y,x0,x1)=>({y,points:[[x0,-1],[x0,1],[x1,1],[x1,-1]]});
 assert.equal(npcGroundHeight(0,0,[slab(.015,-2,2),slab(.055,-.5,.5)]),.055);
 assert.equal(npcGroundHeight(1,0,[slab(.015,-2,2),slab(.055,-.5,.5)]),.015);
 assert.equal(npcGroundHeight(3,0,[]),0);
});

test('a thief follows briefly, returns without a teleport and rearms outside the chase radius',()=>{
 const patrol=makePatrol([[0,0],[0,9]],1.25),chase=makeShortChase();
 const obs={x:2.55,z:0};
 let first=advanceShortChase(chase,patrol,.05,obs,()=>true);
 assert.equal(first.chasing,true);assert.ok(first.x>.1&&first.z===0);
 let phases=new Set([chase.phase]),length=first.x;
 for(let i=0;i<100;i++){
  const next=advanceShortChase(chase,patrol,.05,obs,()=>true);
  assert.ok(Math.hypot(next.x-first.x,next.z-first.z)<.13);
  phases.add(chase.phase);length=Math.max(length,next.x);first=next;
 }
 assert.deepEqual(phases,new Set(['pursue','return','patrol']));
 assert.ok(length>1&&length<SHORT_CHASE.leash);
 for(let i=0;i<70;i++)assert.equal(advanceShortChase(chase,patrol,.05,{x:2.55,z:first.z},()=>true).chasing,false);
 advanceShortChase(chase,patrol,.05,{x:99,z:99},()=>true);
 assert.equal(advanceShortChase(chase,patrol,.05,{x:2,z:Math.min(9,patrol.distance)},()=>true).chasing,true);
});
test('a wall prevents detection and movement; successful theft ends a chase',()=>{
 const patrol=makePatrol([[0,0],[0,9]],1.25),chase=makeShortChase(),obs={x:2.5,z:0};
 const clear=(x,z)=>!boxAtNPC(x,z,{x:1.2,z:0,a:.22,c:1.4});
 for(let i=0;i<10;i++){
  const p=advanceShortChase(chase,patrol,.05,obs,clear);
  assert.equal(p.chasing,false);assert.equal(p.x,0);
 }
 assert.equal(advanceShortChase(chase,patrol,.05,obs,()=>true).chasing,true);
 const result=advanceShortChase(chase,patrol,.05,obs,()=>true,false);
 assert.equal(result.chasing,false);
 assert.notEqual(chase.phase,'pursue');
});
