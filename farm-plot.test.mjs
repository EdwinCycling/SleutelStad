import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { canPlace, restoreState, walkCollisionShapes, isWalkBlocked, STORAGE_KEY } from './dist/steenwerf-core.js';
import * as plan from './dist/steenwerf-boerderij.js';

const catalog=new Map(JSON.parse(readFileSync('dist/catalogus/index.json')).items.map(x=>[x.id,x]));

test('showcase is valid, has two usable doors and a continuous path',()=>{
 const state=plan.makeFarmSave(catalog);
 assert.ok(state.pieces.length>=65);
 assert.deepEqual(restoreState(state).pieces,state.pieces);
 assert.ok(state.pieces.every(p=>canPlace(p,state.pieces,catalog)));
 const doors=state.pieces.filter(p=>p.partId==='kb-deur');
 const walls=walkCollisionShapes(state.pieces,catalog);
 assert.equal(doors.length,2);
 for(const d of doors){
  assert.ok(isWalkBlocked(d.x,d.z,.24,walls));
  const open=walkCollisionShapes(state.pieces,catalog,new Set([d.key]));
  assert.ok(!isWalkBlocked(d.x,d.z,.24,open));
 }
 const path=state.pieces.filter(p=>p.partId==='erf-klinkers');
 const cells=new Set(path.map(p=>p.ix+':'+p.iz));
 const flood=(x,z)=>{if(!cells.delete(x+':'+z))return; flood(x-2,z);flood(x+2,z);flood(x,z-2);flood(x,z+2);};
 flood(path[0].ix,path[0].iz);
 assert.equal(cells.size,0);
});
test('only the chosen local farm profile is initialized, once',()=>{
 const a=new Map(),storage={getItem:k=>a.get(k)??null,setItem:(k,v)=>a.set(k,v)}, profile={enabled:true,current:{name:plan.FARM_PLAYER,id:'p-626f6572646572696a70726f6566'},storage};
 const other={...profile,current:{name:'Noor',id:'p-6e6f6f72'}};
 assert.equal(plan.seedFarmProfile(other,catalog),false);
 assert.equal(plan.seedFarmProfile({...profile,enabled:false},catalog),false);
 assert.ok(plan.seedFarmProfile(profile,catalog));
 a.set(STORAGE_KEY,'kept');
 assert.equal(plan.seedFarmProfile(profile,catalog),false);
 assert.equal(a.get(STORAGE_KEY),'kept');
});

test('the barn doorway is usable from the front path, not through its side wall',async()=>{
 const {yardDoorInReach}=await import('./dist/steenwerf-interactie.js');
 const door={x:4.8,z:-3.6,turn:0};
 assert.ok(yardDoorInReach(3.50,-1.62,door));
 assert.ok(yardDoorInReach(4.8,-5.7,door));
 assert.ok(!yardDoorInReach(7.5,-3.6,door));
 assert.ok(!yardDoorInReach(4.8,0,door));
});
test('animal motion respects reduced motion by default but can be enabled in-game',async()=>{
 const {yardMotionAllowed}=await import('./dist/steenwerf-interactie.js');
 assert.equal(yardMotionAllowed(null,true),false);
 assert.equal(yardMotionAllowed(null,false),true);
 assert.equal(yardMotionAllowed('on',true),true);
 assert.equal(yardMotionAllowed('off',false),false);
});
