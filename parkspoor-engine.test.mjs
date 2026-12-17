import test from 'node:test';
import assert from 'node:assert/strict';
import {instantiatePorts,connectPorts,openEnds,routeEdges,canReverse,grantBlock,advanceTrain,advanceRailTrain,poseOnTrack,centeredCarPose,validateTrackPlacement,snapToSocket} from './dist/parkspoor-engine.js';
import manifest from '../miniatuurspoor-astra/models/manifest.json' with {type:'json'};
import {initialState,buyPart,restoreParkspoor,grantLocalTestDukaten} from './dist/steenwerf-core.js';
import {SPRINTER_MODELS,SPRINTER_PARTS} from './dist/parkspoor-sprinter-data.js';
const piece=(id,x,z,yaw=0,state)=>({id:id+'-'+x+'-'+z,partId:id,x,z,yaw,...(state?{state}:{})});
test('straight parts meet at an exact 1.2m socket without rounding to yard grid',()=>{
 const a=piece('spoor-recht',-2.37,8.11,15),b=piece('spoor-recht',-2.37+1.2*Math.sin(Math.PI/12),8.11+1.2*Math.cos(Math.PI/12),15);
 const ports=[...instantiatePorts(a,manifest),...instantiatePorts(b,manifest)];
 assert.equal(connectPorts(ports).connections.length,1);assert.equal(openEnds(ports).length,2);
});
test('two outward-facing ends cannot connect when the rail direction is crossed',()=>{
 const a=piece('spoor-recht',0,0),b=piece('spoor-recht',.1,1.2,90);
 assert.equal(connectPorts([...instantiatePorts(a,manifest),...instantiatePorts(b,manifest)]).connections.length,0);
});
test('a clicked open socket snaps to an exact connector and passes placement validation',()=>{
 const first=piece('spoor-recht',-3.17,4.23,15),port=instantiatePorts(first,manifest).find(p=>p.port==='exit');const snapped=snapToSocket({id:'new',partId:'spoor-recht',x:-3,z:4,yaw:0},port,manifest.models['spoor-recht']);assert(snapped);assert(validateTrackPlacement({...snapped.piece,id:'new'},[first],manifest).ok);
});
test('a curve may not create an unconnected crossing with another track',()=>{
 const first=piece('spoor-recht',0,0),crossing=piece('spoor-recht',-.5,2,90),candidate=piece('spoor-boog-rechts',0,1.2);
 const check=validateTrackPlacement(candidate,[first,crossing],manifest);assert.equal(check.ok,false);assert.match(check.reason,/kruisen/);
});
test('switch exposes its trunk and branch exits and chooses only its selected branch',()=>{
 const sw=piece('spoor-wissel-links',0,0,0,{branch:0});
 assert.equal(routeEdges(sw,manifest).length,1);assert.equal(routeEdges(sw,manifest)[0].exitIndex,0);
 sw.state.branch=1;assert.equal(routeEdges(sw,manifest).length,1);assert.equal(routeEdges(sw,manifest)[0].exitIndex,1);
});
test('reversing is only allowed while stationary',()=>{
 assert.equal(canReverse({speed:0}),true);assert.equal(canReverse({speed:.01}),false);
});
test('occupied block is protected and train stops at route boundary without tunnelling',()=>{
 const trains=[{id:'a',route:['x','y'],segment:0,distance:.8,length:1.2,speed:1,direction:1},{id:'b',route:['y','z'],segment:0,distance:.2,length:1.2,speed:1,direction:1}];
 const reservations=grantBlock(trains[0],trains);
 assert.equal(reservations.ok,false);
 const t={id:'a',route:['x'],segment:0,distance:1.1,length:.7,speed:1,direction:1};
 const moved=advanceTrain(t,.5,1.2);
 assert.equal(moved.speed,0);assert(moved.distance<=1.2);assert.equal(moved.stopReason,'openEnd');
});
test('closed 9.6m-square loop has no open sockets at 184mm model scale',()=>{
 const tracks=[];let current={x:-8.64,z:-8.64,yaw:0};
 const add=(id)=>{const p=piece(id,current.x,current.z,current.yaw);if(tracks.length)assert.equal(validateTrackPlacement(p,tracks,manifest).ok,true);tracks.push(p);const m=manifest.models[id],exit=m.exits[0];const a=current.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);current={x:current.x+exit.position[0]*c+exit.position[2]*s,z:current.z-exit.position[0]*s+exit.position[2]*c,yaw:((current.yaw+exit.yawDeg)%360+360)%360};};
 for(let side=0;side<4;side++){for(let i=0;i<8;i++)add('spoor-recht');for(let i=0;i<6;i++)add('spoor-boog-rechts');}
 const ports=tracks.flatMap(p=>instantiatePorts(p,manifest));assert.equal(connectPorts(ports).unmatched.length,0);
});
test('a blocked train brakes before the occupied block without crossing its boundary',()=>{
 const route={closed:false,steps:[{edge:{id:'a',partId:'spoor-recht',length:1.2}},{edge:{id:'b',partId:'spoor-recht',length:1.2}}]};let train={id:'a',segment:0,distance:.55,speed:.7,length:1.2,frontClearance:.2};
 for(let i=0;i<30;i++)train=advanceRailTrain(train,route,.1,{targetSpeed:0,blocked:true});
 assert(train.distance<=.8+1e-6);assert.equal(train.speed,0);assert.equal(train.stopReason,'blockedBlock');
});
test('reverse travel uses the same rail position with the opposite heading',()=>{
 const track=piece('spoor-recht',2,-3,15),edge=routeEdges(track,manifest)[0],forward=poseOnTrack(track,edge,.24,manifest,1),reverse=poseOnTrack(track,edge,edge.length-.24,manifest,-1);
 assert(Math.hypot(forward.x-reverse.x,forward.z-reverse.z)<1e-6);assert(Math.abs(((forward.yaw-reverse.yaw+360)%360)-180)<1e-6);
});
test('NS Sprinter is a fixed two-car non-rideable consist at the specified 1.10m spacing',()=>{
 const sprinter=SPRINTER_PARTS[0];assert.equal(sprinter.rideable,false);assert.equal(sprinter.trainLength,2.2);assert.equal(sprinter.bounds.size[0],.358);assert.equal(sprinter.assembly.centerSpacing,1.1);assert.deepEqual(sprinter.assembly.wheelSamples,[-.325,.325]);assert.equal(SPRINTER_MODELS['parkspoor-sprinter-staart'].rideable,false);
});
test('Sprinter body centre uses the contract wheelbase samples and follows the R=4.8m curve',()=>{
 const track=piece('spoor-boog-rechts',-4,2,37),edge=routeEdges(track,manifest)[0],route={steps:[{edge,direction:1}],closed:false},distance=edge.length/2,pose=centeredCarPose(route,[track],manifest,distance,.65),railCenter=poseOnTrack(track,edge,distance,manifest);
 assert(Math.abs(Math.hypot(pose.x-railCenter.x,pose.z-railCenter.z)-.010998)<.00001);assert(Math.abs(pose.yaw-railCenter.yaw)<1e-6);
});
test('rail pieces are purchasable through the existing wallet and save safely in the yard schema',()=>{
 const state=initialState();grantLocalTestDukaten(state,'localhost');assert.equal(buyPart(state,'spoor-recht'),true);assert.equal(state.stock['spoor-recht'],1);
 const saved=restoreParkspoor({tracks:[{id:'r1',partId:'spoor-recht',x:1.235,z:-2.1,y:.0565,yaw:15},{id:'sig',partId:'sein-rood',x:2,z:2,yaw:0,edgeId:'r1:0',state:{aspect:'groen'}},{id:'bad',partId:'not-a-track',x:0,z:0,yaw:0}],trains:[{id:'t1',partId:'parkspoor-loc',x:1,z:2,yaw:45,edgeId:'r1:0',distance:.6,direction:-1},{id:'t2',partId:'unknown',x:0,z:0,yaw:0}]});
 assert.equal(saved.tracks.length,2);assert.equal(saved.tracks[0].yaw,15);assert.equal(saved.tracks[1].state.aspect,'groen');assert.equal(saved.trains.length,1);assert.equal(saved.trains[0].partId,'parkspoor-loc');assert.equal(saved.trains[0].direction,-1);
});
test('a train protects its back across a closed-loop seam and short physical blocks',()=>{
 const long={id:'a',route:['first','last'],routeClosed:true,routeStepLengths:[1.2,1.2],segment:0,distance:.1,length:2.2,speed:0};
 assert.equal(grantBlock({id:'b',route:['approach','last'],segment:0,distance:1.05,length:.8,speed:.5},[long]).ok,false);
 const short={id:'a',route:['before','current'],routeStepLengths:[1.2,1.2],segment:1,distance:.7,length:2.0,speed:0};
 assert.equal(grantBlock({id:'b',route:['approach','before'],segment:0,distance:1.05,length:.8,speed:.5},[short]).ok,false);
});
