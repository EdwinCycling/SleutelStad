import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,restoreState,canPlace} from './dist/steenwerf-core.js';

test('approved extension preserves existing placements and restores new absolute coordinates',async()=>{
 const {yardZones,expandYard}=await import('./dist/steenwerf-zones.js');
 const item={key:'oud-vak',partId:'vloer-vlonder',version:'1.0.0',ix:3,iz:-5,turn:0};
 const newItem={...item,key:'nieuw-vak',ix:21,iz:7};
 const state=restoreState({...initialState(),pieces:[item]});
 assert.equal(canPlace(newItem,state.pieces,new Map(),state.parcel),false);
 const parcel=expandYard(state.parcel);
 assert.equal(state.parcel.zones,undefined);
 assert.ok(canPlace(newItem,state.pieces,new Map(),parcel));
 assert.equal(canPlace({...newItem,ix:15,iz:-2},state.pieces,new Map(),parcel),false,'the approach path stays clear');
 const after=restoreState({...state,parcel,pieces:[...state.pieces,newItem]});
 assert.deepEqual(after.pieces[0],state.pieces[0]);
 assert.equal(after.pieces[1].ix,21);
 assert.equal(yardZones(after.parcel).length,3);
 assert.deepEqual(restoreState(after),after);
});
test('both seams can be walked, but the missing north-east corner stays outside',async()=>{
 const {yardContains,expandYard,zoneSnap,yardZones}=await import('./dist/steenwerf-zones.js');
 const parcel=expandYard(initialState().parcel);
 for(const args of [[12,-2.4,.24],[0,-12,.24],[25,-2.4,.24],[0,-24,.24]])assert.ok(yardContains(parcel,...args));
 assert.equal(yardContains(parcel,12,-12,.24),false);
 assert.equal(yardContains(parcel,24,-24,.24),false);
 assert.equal(yardContains(parcel,36,0,.24),false);
 assert.equal(yardZones(parcel).length,3);
 const east=zoneSnap(parcel,12.25,-2.4);
 assert.deepEqual([east.ix,east.iz],[11,-2]);
 const north=zoneSnap(parcel,.3,-24.4);
 assert.deepEqual([north.ix,north.iz],[0,-20]);
});
test('unrecognized expansion markers and outside records are ignored',async()=>{
 const {yardZones}=await import('./dist/steenwerf-zones.js');
 const state=initialState();
 const a=restoreState({...state,parcel:{...state.parcel,zones:'invented'},pieces:[{partId:'vloer-vlonder',version:'1.0.0',ix:500,iz:-2,turn:0}]});
 assert.equal(a.pieces.length,0);
 assert.equal(yardZones(a.parcel).length,1);
});

test('near scenery remains below the open building grounds',async()=>{
 const {farmLandscape}=await import('./dist/steenwerf-erfleven.js');
 const rim=farmLandscape().filter(f=>f.kind==='outskirts').flatMap(f=>f.points);
 assert.ok(rim.filter(p=>Math.hypot(p[0],p[2])<57.001).every(p=>p[1]<0));
});
