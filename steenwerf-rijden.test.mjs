import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {PARTS,canPlace,placementIssue,restoreState,initialState,walkCollisionShapes,isWalkBlocked,fenceJoints} from './dist/steenwerf-core.js';
import {advanceHorseRide,horseGearAt,horseEnclosureStatus,horseRideEligibility,ridingBoundary,safeDismountPoint} from './dist/steenwerf-rijden.js';

const parts=new Map(PARTS.map(p=>[p.id,p]));
function square(n=9,gate=true){
 const p=[];
 const add=(ix,iz,turn)=>p.push({key:'f'+p.length,partId:'erf-lattenhek',ix,iz,turn});
 for(let x=0;x<n;x++)add(x,0,0);
 for(let z=0;z<n;z++)add(n,z,3);
 for(let x=n;x>0;x--)add(x,n,2);
 for(let z=n;z>0;z--)add(0,z,1);
 if(gate)p[0].partId='erf-draaipoort';
 return p;
}
const point={x:4.8,z:4.8};
test('Hekverbindingen en echte draaipoort vormen een bruikbare gesloten weide',()=>{
 const pieces=square();
 assert.equal(fenceJoints(pieces).length,36);
 const result=horseEnclosureStatus(pieces,point);
 assert.equal(result.allowed,true);
 assert.ok(Math.abs(result.areaM2-116.64)<1e-8);
 assert.equal(ridingBoundary({x:-.25,z:4.8},result.polygon).inside,false);
 assert.equal(horseEnclosureStatus(pieces,point,new Set(['f0'])).reason,'not-enclosed');
 assert.equal(horseEnclosureStatus(pieces.slice(1),point).reason,'not-enclosed');
 assert.equal(horseEnclosureStatus(square(8),point).reason,'too-small');
 assert.equal(horseEnclosureStatus(pieces,{x:.1,z:4.8}).reason,'too-close-to-fence');
});
test('Een dek, los of verkeerd zadel en een bezoeker laten niet opstappen',()=>{
 const horse={key:'h',partId:'paard-fries',ix:4,iz:4};
 const gear={key:'s',partId:'zadel-paard',horseKey:'h'};
 const base={horse,gear,horsePart:parts.get(horse.partId),gearPart:parts.get(gear.partId),pieces:square()};
 const reasons=[ [{gear:null},'saddle-required'],[{gearPart:parts.get('dekje-paard')},'saddle-required'],
  [{gearPart:parts.get('zadel-pony')},'wrong-saddle-size'],[{gear:{...gear,horseKey:'ander'}},'saddle-not-fitted'],
  [{visitor:true},'visitor'],[{openGateKeys:new Set(['f0'])},'not-enclosed']];
 for(const [delta,reason] of reasons)assert.equal(horseRideEligibility({...base,...delta}).reason,reason);
 assert.equal(horseRideEligibility(base).allowed,true);
});
test('Staptempo, stuurinput, blokkade en veilig afstappen',()=>{
 const state={x:0,z:0,yaw:0};
 const left=advanceHorseRide(state,{forward:1,turn:1},.016);
 assert.ok(left.x>0&&left.z>0&&left.z<.03);
 assert.deepEqual(advanceHorseRide(state,{forward:1},1,{canMove:()=>false}),{...state,moving:false});
 assert.ok(advanceHorseRide(state,{forward:1},1).z<=.06);
 assert.deepEqual(safeDismountPoint(state,x=>x>0),{x:1.35,z:0,yaw:0});
 assert.equal(safeDismountPoint(state,()=>false),null);
});
test('Acht onderdelen staan in de gewone bouwcatalogus met gepinde GLB en WebP',()=>{
 const assets=PARTS.filter(p=>p.horseRide||p.horseGear);
 assert.equal(assets.length,8);
 for(const p of assets){
  const glb=readFileSync(new URL('./dist/models/'+p.modelPath,import.meta.url));
  assert.equal(createHash('sha256').update(glb).digest('hex'),p.sha256);
  assert.equal(glb.subarray(0,4).toString(),'glTF');
  assert.equal(readFileSync(new URL('./dist/'+p.thumbnail,import.meta.url)).subarray(8,12).toString(),'WEBP');
 }
});

test('BouwUI past een apart zadel alleen op het vak van het dier en herkent de combinatie na heropenen',()=>{
 const state=initialState(),piece=(partId,key,ix,iz)=>({partId,key,ix,iz,version:parts.get(partId).version,turn:0});
 const horse=piece('paard-fries','fries',3,2),saddle=piece('zadel-paard','zadel',3,2);
 const ponySaddle=piece('zadel-pony','ponyzadel',3,2),catalog=new Map();
 assert.equal(canPlace(saddle,[horse],catalog),true);
 assert.equal(placementIssue(ponySaddle,[horse],catalog),'Kies voor dit dier een zadel of dekje in de juiste maat.');
 assert.equal(canPlace({...saddle,ix:0},[horse],catalog),true);
 assert.equal(horseGearAt(horse,[{...saddle,ix:0}],parts),null);
 assert.equal(horseGearAt(horse,[ponySaddle],parts),null);
 const restored=restoreState(JSON.parse(JSON.stringify({...state,pieces:[horse,saddle]})));
 assert.equal(restored.pieces.length,2);
 assert.equal(horseGearAt(restored.pieces[0],restored.pieces,parts)?.key,saddle.key);
});
test('Een weidepoort blokkeert lopen als hij dicht is; open behoudt de staanders',()=>{
 const gate={partId:'erf-draaipoort',key:'gate',version:'1.0.0',ix:0,iz:4,turn:0};
 const closed=walkCollisionShapes([gate],new Map());
 const open=walkCollisionShapes([gate],new Map(),new Set(['gate']));
 assert.equal(isWalkBlocked(.60,4.8,.26,closed),true);
 assert.equal(isWalkBlocked(.60,4.8,.26,open),false);
 assert.equal(isWalkBlocked(.05,4.8,.26,open),true);
});
