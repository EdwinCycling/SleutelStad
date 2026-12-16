import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';
import {factoryBlocks,CITY_FACTORIES} from './dist/city-factories.js';
import {canalIndustrialDetails,factoryFurnishing,factoryMachines,factoryDetailVariant,isDutchCanalWater} from './dist/kanaal-industrie.js';

test('Nederlandse hoofdkanaal is gescheiden van Waterlint, Parklus, Parijs en beloopbare bruggen',()=>{
 const area=canalChunk(0);
 assert.equal(area.surfaces.filter(isDutchCanalWater).length,area.spine.length-1);
 assert.ok(area.waterlint.surfaces.every(s=>!isDutchCanalWater(s)));
 assert.ok(canalChunk(6).surfaces.filter(s=>s.paris||s.park||s.kind==='brug').every(s=>!isDutchCanalWater(s)));
});

test('De kadeaccenten en bootjes volgen water en mijden alle brugpijlers',()=>{
 for(const index of [0,1,3,7,15,39,41,9999]){
  const area=canalChunk(index),d=canalIndustrialDetails(area),same=canalIndustrialDetails(area);
  assert.deepEqual(d,same);
  assert.equal(d.walls.length,(area.spine.length-1)*2);
  assert.ok(d.moorings.length<=1);
  for(const p of d.moorings){
   assert.ok(area.bridges.every(b=>Math.abs(p.x-b.x)>b.half+2.35));
   assert.ok(!canalCanWalk(p.x,p.z));
  }
  for(const s of d.posts){
   assert.ok(area.bridges.every(b=>Math.abs(s.x-b.x)>b.half+.40));
   assert.ok(!canalCanWalk(s.x,s.z));
  }
 }
});

test('Tien werkplaatsen krijgen eigen inrichting buiten de loopstrook; zware GLB alleen bij de speler',()=>{
 const seen=new Set();
 for(const {index} of CITY_FACTORIES){
  const f=canalChunk(index).factory;
  const items=factoryFurnishing(f);
  assert.ok(items.length>=4);
  seen.add(items[0].theme);
  for(const p of items){
   assert.ok(p.x>f.left&&p.x<f.right&&p.z>=f.front+.75&&p.z<f.back-.27);
   assert.ok(Math.abs(p.x-f.doorX)>1.20);
   assert.ok(factoryBlocks(f,p.x,p.z,{}));
   assert.ok(Math.abs(p.x-f.station.x)>1.1||Math.abs(p.z-f.station.z)>.80);
  }
  for(let z=f.waterZ+3.45;z<f.front+.45;z+=.10)assert.equal(factoryBlocks(f,f.doorX,z,{}),false);
  const machines=factoryMachines(f);
  assert.equal(machines.length,1);
  for(const a of machines){
   assert.equal(a.theme,items[0].theme);
   assert.ok(factoryBlocks(f,a.x,a.z,{letterpers:'open'}));
   assert.ok(Math.abs(a.x-f.doorX)>a.width*.5+.62||f.route);
   assert.ok([f.station,...(f.route?.stations??[])].every(t=>!((Math.abs(a.x-t.x)<a.width*.5+.39)&&(Math.abs(a.z-t.z)<a.depth*.5+.25))));
  }
 }
 assert.equal(seen.size,10);
 assert.equal(factoryDetailVariant('glas',4,true),'glas.glb');
 assert.equal(factoryDetailVariant('glas',40,true),'glas-Lite.glb');
 assert.equal(factoryDetailVariant('glas',4,false),'glas-Lite.glb');
});
