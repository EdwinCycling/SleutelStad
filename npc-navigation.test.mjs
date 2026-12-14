import test from 'node:test';
import assert from 'node:assert/strict';
import {advancePatrol,boxAtNPC,makePatrol,npcGroundHeight} from './dist/npc-navigation.js';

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
