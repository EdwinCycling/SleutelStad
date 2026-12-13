import test from 'node:test';
import assert from 'node:assert/strict';
import {streetFixtures,touchesFootprint} from './dist/street-assets-layout.js';
test('the first generated neighborhood has three reserved asset slots; others keep their prototypes',()=>{
 const first=streetFixtures({index:0,z:-12},[.44,-28.2]);
 assert.deepEqual(Object.keys(first),['hoekpand','portiek','fietsenrek']);
 assert.ok(first.hoekpand.x<0&&first.portiek.x>0&&first.fietsenrek.x<0);
 assert.deepEqual(streetFixtures({index:1,z:-32},[0,-48.2]),{});
});
test('diagonal collision follows the footprint rather than a large axis-aligned box',()=>{
 const b={x:0,z:0,w:4,d:2,yaw:Math.PI/2};
 assert.ok(touchesFootprint(0,1.9,b,.1));assert.ok(!touchesFootprint(1.3,1.25,b,.1));
 assert.ok(touchesFootprint(1.03,0,b,.1));assert.ok(!touchesFootprint(0,2.4,b,.1));
});
