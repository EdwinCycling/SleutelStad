import test from 'node:test';
import assert from 'node:assert/strict';
import {PARKSPOOR_MANIFEST as base} from './dist/parkspoor-data.js';
import {SPRINTER_MODELS} from './dist/parkspoor-sprinter-data.js';
import {buildTrackGraph,portsForPiece,snapToSocket} from './dist/parkspoor-engine.js';
import {PARK_COACH,parkCoachIsRideable,parkTrainStopped,parkConsist,parkRouteAt,parkStepAt,parkCarPoses,parkFootprint,parkFits,parkHasFreeFootprint,reverseParkConsist,locateParkSpawn,advanceParkConsist} from './dist/parkspoor-train.js';
import {restoreParkspoor} from './dist/steenwerf-core.js';

const manifest={...base,models:{...base.models,...SPRINTER_MODELS}};
const straight='spoor-recht';
function path(parts){
 return parts.reduce((out,partId,i)=>{
  const part={id:'r'+i,partId,x:0,z:0,y:.0565,yaw:0};
  const socket=out.length&&portsForPiece(out.at(-1),manifest)[1];
  out.push(socket?snapToSocket(part,socket,manifest.models[partId]).piece:part);
  return out;
 },[]);
}
const consist={id:'steam',partId:'parkspoor-loc',coachId:PARK_COACH,direction:1,speed:0,targetSpeed:0};
function normalize(train,graph,edgeId,distance,dir=1){
 const route=parkRouteAt(graph,edgeId,dir,distance);
 return {...train,route,distance:route.distance};
}
const close=(a,b,tol=1e-8)=>Math.abs(a-b)<tol;
function run(train,others,settings={},seconds=25){
 let frame=0;
 const snapshots=[];
 for(;frame<seconds*50;frame++){
  Object.assign(train,advanceParkConsist(train,others,manifest,.02,settings));
  snapshots.push({speed:train.speed,distance:train.distance,blocks:parkFootprint(train,manifest)});
  if(parkTrainStopped(train))break;
 }
 return snapshots;
}
test('coupled wagon and Sprinter retain actual individual positions and orientation through a bend and during reverse',()=>{
 const tracks=path([straight,straight,'spoor-boog-rechts','spoor-boog-rechts',straight,straight,straight]);
 const graph=buildTrackGraph(tracks,manifest);
 for(const draft of [consist,{...consist,partId:'parkspoor-sprinter',coachId:undefined}]){
  const train=normalize(draft,graph,'r3:0',.30);
  const a=parkCarPoses(train,train.route,train.distance,tracks,manifest);
  assert.ok(a.tail&&a.lead&&!close(a.tail.x,a.lead.x));
  assert.ok(Math.hypot(a.tail.x-a.lead.x,a.tail.z-a.lead.z)>.99);
  const changed=reverseParkConsist(train,graph,manifest);
  assert.ok(changed&&changed.direction===-1);
  assert.equal(parkConsist(changed,manifest).tail.offset,0);
  const b=parkCarPoses(changed,changed.route,changed.distance,tracks,manifest);
  for(const name of ['lead','tail'])for(const axis of ['x','y','z','yaw'])assert.ok(close(a[name][axis],b[name][axis]),[name,axis,a[name][axis],b[name][axis]].join(' '));
  assert.deepEqual(parkFootprint(train,manifest),parkFootprint(changed,manifest));
  assert.equal(reverseParkConsist({...train,targetSpeed:.65},graph,manifest),null);
  const reverseStart=changed.distance;changed.targetSpeed=.65;run(changed,[],{},1);
  assert.ok(changed.distance>reverseStart);
  const m=parkCarPoses(changed,changed.route,changed.distance,tracks,manifest);
  assert.ok(Math.hypot(m.tail.x-b.tail.x,m.tail.z-b.tail.z)>.13);
 }
 assert.equal(parkCoachIsRideable(consist),true);
 assert.equal(parkCoachIsRideable({...consist,partId:'parkspoor-sprinter'}),false);
 assert.equal(parkCoachIsRideable({...consist,partId:PARK_COACH}),false);
});
test('needs full clear footprint to place/attach; train stops short of an occupied block, without crossing it',()=>{
 const tracks=path(Array(8).fill(straight)),graph=buildTrackGraph(tracks,manifest);
 const tiny=buildTrackGraph(path([straight]),manifest);
 assert.equal(locateParkSpawn(consist,tiny,[],manifest),null);
 const train=locateParkSpawn(consist,graph,[],manifest);
 assert.ok(train);assert.ok(parkFits(train,train.route,train.distance,manifest));
 const parked=normalize({id:'parked',partId:'parkspoor-accu',direction:1},graph,'r5:0',.70);
 assert.ok(!parkHasFreeFootprint(normalize(consist,graph,'r5:0',.65),[parked],manifest));
 train.targetSpeed=.65;
 const samples=run(train,[parked]);
 assert.equal(train.stopReason,'occupied');
 assert.equal(train.speed,0);
 const standing=parkFootprint(parked,manifest);
 assert.ok(samples.every(f=>[...f.blocks].every(b=>!standing.has(b))));
 assert.ok(samples.every((s,i)=>i===0||s.distance>=samples[i-1].distance));
});
test('tail holds a turnout until it clears, and red signals and open ends stop the full front clearance',()=>{
 const tracks=path([straight,straight,'spoor-wissel-rechts',straight,straight,straight,straight,straight]);
 const graph=buildTrackGraph(tracks,manifest),train=normalize(consist,graph,'r3:0',.20);
 assert.ok(parkFootprint(train,manifest).has('r2'));
 train.targetSpeed=.65;const frames=run(train,[],{redEdges:new Set(['r6:0'])});
 assert.ok(frames.every(f=>!f.blocks.has('r6')));
 assert.ok(!parkFootprint(train,manifest).has('r2'));
 assert.equal(train.stopReason,'signal');
 train.targetSpeed=.65;run(train,[]);
 assert.equal(train.stopReason,'openEnd');assert.ok(parkFits(train,train.route,train.distance,manifest));
 const end=parkCarPoses(train,train.route,train.distance,tracks,manifest).lead;
 assert.ok(end.z+parkConsist(train,manifest).front<=portEnd(tracks)-.07999);
 function portEnd(list){return portsForPiece(list.at(-1),manifest)[1].point.z;}
});
test('locomotive reversed with coach leading can be round-tripped through the save and keeps both actual poses',()=>{
 const tracks=path([straight,straight,'spoor-wissel-links',straight,straight,straight]),graph=buildTrackGraph(tracks,manifest);
 const original=normalize(consist,graph,'r2:0',2.05),a=parkStepAt(original.route,original.distance);
 const pos=parkCarPoses(original,original.route,original.distance,tracks,manifest).lead;
 const raw={...original,edgeId:a.edge.id,railDirection:a.railDirection,distance:a.distance,x:pos.x,z:pos.z,yaw:pos.yaw};
 const stash=restoreParkspoor({tracks,trains:[raw,{...raw,id:'sprinter',partId:'parkspoor-sprinter'}]});
 assert.equal(stash.trains[0].coachId,PARK_COACH);
 assert.ok(close(stash.trains[0].distance,2.05));
 assert.equal(stash.trains[1].coachId,undefined);
 const restored=normalize(stash.trains[0],graph,a.edge.id,a.distance,a.railDirection);
 const reversed=reverseParkConsist(restored,graph,manifest),second=reverseParkConsist(reversed,graph,manifest);
 const again=parkStepAt(second.route,second.distance);assert.equal(again.edge.id,a.edge.id);assert.equal(again.railDirection,a.railDirection);assert.ok(close(again.distance,a.distance));
});

test('De Bouwstad is an isolated guest route: existing 3,000 pieces stay intact, at station and back past the curves',async()=>{
 const fs=await import('node:fs/promises');
 const {bouwstadParkspoor,BOUWSTAD_STATION,BOUWSTAD_STATION_ID}=await import('./dist/steenwerf-bouwstad-parkspoor.js');
 const {PARTS,walkCollisionShapes,isWalkBlocked}=await import('./dist/steenwerf-core.js');
 const read=async s=>JSON.parse(await fs.readFile(new URL(s,import.meta.url)));
 const state=await read('./dist/voorbeeld-bouwstad.json'),original=JSON.stringify(state);
 const index=await read('./dist/catalogus/index.json'),catalog=new Map(index.items.map(p=>[p.id,p]));
 for(const part of PARTS)if(part.modelPath||part.builtin)catalog.set(part.id,part);
 const example=bouwstadParkspoor(state,catalog);
 assert.ok(example);assert.equal(example.tracks.length,14);assert.deepEqual(state.railway,undefined);
 assert.equal(JSON.stringify(state),original);
 assert.equal(bouwstadParkspoor({...state,parcel:{...state.parcel,name:'Mijn erf'}},catalog),null);
 const graph=buildTrackGraph(example.tracks,manifest);
 assert.equal(graph.openEnds.length,0);
 const draft=example.trains[0],train=normalize(draft,graph,draft.edgeId,draft.distance,draft.railDirection);
 const initial=parkCarPoses(train,train.route,train.distance,example.tracks,manifest);
 assert.ok(Math.hypot(initial.tail.x-BOUWSTAD_STATION.x,initial.tail.z-BOUWSTAD_STATION.z)<.9);
 const shapes=walkCollisionShapes(state.pieces,catalog);
 assert.ok(!isWalkBlocked(BOUWSTAD_STATION.x,BOUWSTAD_STATION.z,.26,shapes));
 train.targetSpeed=.65;const out=run(train,[],{},32);
 assert.equal(train.stopReason,'openEnd');assert.ok(out.some(f=>f.blocks.has('bouwstad-spoor-6')));
 const back=reverseParkConsist(train,graph,manifest);
 const i=back.route.steps.findIndex(s=>s.edge.id===BOUWSTAD_STATION_ID);
 const station={edgeId:BOUWSTAD_STATION_ID,distance:back.route.offsets[i]+.6};
 back.targetSpeed=.65;run(back,[],{stations:[station]},32);
 assert.equal(back.stopReason,'station');
 const returned=parkCarPoses(back,back.route,back.distance,example.tracks,manifest);
 assert.ok(Math.hypot(initial.tail.x-returned.tail.x,initial.tail.z-returned.tail.z)<.01);
 const solidExample={...state,pieces:[...state.pieces]};
 const exemplar=state.pieces.find(p=>p.partId==='fabriek.schoorsteen');
 solidExample.pieces[0]={...exemplar,partId:'fabriek.schoorsteen',ix:1,iz:1,x:1.2,z:1.2};
 assert.equal(bouwstadParkspoor(solidExample,catalog),null,'No visitor overlay when it would collide with a base piece.');
});

test('if track was laid out behind its first piece, the new steam loco faces away from the stop and keeps the wagon behind',()=>{
 const tracks=path(Array(6).fill(straight)).reverse(),graph=buildTrackGraph(tracks,manifest);
 const train=locateParkSpawn(consist,graph,[],manifest);
 const pos=parkCarPoses(train,train.route,train.distance,tracks,manifest);
 assert.ok(train.route.total-train.distance-parkConsist(train,manifest).front>1.2);
 assert.ok(pos.lead.z<pos.tail.z);
 assert.ok(close(pos.lead.yaw,180));
 assert.equal(train.direction,1);
});
