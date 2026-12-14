import {test} from 'node:test';
import assert from 'node:assert/strict';
test('the north horizon surrounds the build zone and has a shoreline beyond the playable yard',async()=>{
 const {farmLandscape}=await import('./dist/steenwerf-erfleven.js');
 const f=farmLandscape();
 for(const kind of ['lake','mountains','hills','meadow'])assert.ok(f.some(p=>p.kind===kind),kind);
 assert.ok(f.filter(p=>p.kind==='lake').every(p=>p.points.every(q=>q[2]<-22)));
 assert.ok(f.every(v=>v.points.every(([x,y,z])=>Math.abs(x)>12||Math.abs(z)>12||y<0)));
});
test('goat and all three cows travel in their own pen at a bounded distance',async()=>{
 const {farmAnimalRoute,farmAnimalPose}=await import('./dist/steenwerf-erfleven.js');
 for(const [partId,ix,iz] of [['erf-dwerggeit',-6,7],['erf.koe-zwartbont',3,5],['erf.koe-lakenvelder',5,6],['erf.koe-jersey',7,7]]){
  const route=farmAnimalRoute({partId,ix,iz});
  assert.ok(route);
  const pts=Array.from({length:220},(_,i)=>farmAnimalPose(route,i*.12));
  assert.ok(pts.some(v=>v.mode==='walk'));
  assert.ok(Math.max(...pts.map(v=>v.z))-Math.min(...pts.map(v=>v.z))>.9);
  assert.ok(pts.every(v=>Math.abs(v.x)>=2.4&&Math.abs(v.x)<=9.6&&v.z>3.6&&v.z<10.8));
  assert.ok(pts.every(v=>Number.isFinite(v.distance)));
  assert.equal(farmAnimalRoute({partId,ix:ix+1,iz}),null);
 }
});
test('fountain streams rise and fall inside the real basin and wind changes the cloth shape',async()=>{
 const {fountainDrop,farmFlagPoint}=await import('./dist/steenwerf-erfleven.js');
 const along=Array.from({length:80},(_,i)=>fountainDrop(0,i/79,0));
 assert.ok(Math.max(...along.map(p=>p[1]))>1.17);
 assert.ok(along.every(([x,y,z])=>Math.hypot(x,z)<1.07&&y>.38));
 assert.deepEqual(farmFlagPoint(0,.5,0),farmFlagPoint(0,.5,3));
 assert.notDeepEqual(farmFlagPoint(1,.5,0),farmFlagPoint(1,.5,3));
});
test('bank and chair provide sit positions with believable eye height',async()=>{
 const {yardSeatPose}=await import('./dist/steenwerf-interactie.js');
 assert.equal(yardSeatPose({partId:'plantenbak',x:0,z:0,turn:0}),null);
 const chair=yardSeatPose({partId:'erf-stoel',x:2,z:5,turn:1});
 const bank=yardSeatPose({partId:'bank',x:0,z:0,turn:0});
 assert.ok(chair.z===5 && chair.x>2);assert.ok(bank.z>0&&bank.eye>1.15&&bank.eye<1.38);
});
