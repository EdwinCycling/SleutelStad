import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';

test('occupied quay benches share their true base and leave the way to both bridges open',()=>{
 const areas=[canalChunk(0),canalChunk(1)];
 assert.notDeepEqual(areas[0].quay.props.map(p=>p.id),areas[1].quay.props.map(p=>p.id));
 for(const [i,{quay,bridges,spine,quarter}] of areas.entries()){
  assert.deepEqual(quay,canalChunk(i).quay);
  const bench=quay.props.find(p=>p.id==='bank');
  assert.equal(bench.y,quay.y);
  assert.equal(quay.resident.seat,bench);
  assert.ok(canalCanWalk(bench.x,bench.z));
  const ax=bench.x+Math.sin(bench.yaw)*1.21,az=bench.z+Math.cos(bench.yaw)*1.21;
  assert.ok(canalCanWalk(ax,az),'aanspreekbaar vanuit beloopbare grond');
  assert.ok(quay.props.every(p=>Math.hypot(ax-p.x,az-p.z)>p.radius+.22),'aanspreekpunt obstakelvrij');
  for(const p of quay.props){
   assert.ok(bridges.every(b=>Math.abs(p.x-b.x)>b.half+p.radius+.22));
   assert.ok(spine.every(([x,z])=>Math.hypot(p.x-x,p.z-z-3.3)>p.radius+.7));
   assert.ok(quarter.objects.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>p.radius+q.radius+.22));
  }
 }
 assert.notEqual(areas[0].quay.resident.id,areas[1].quay.resident.id);
});
