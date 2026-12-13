import test from 'node:test';
import assert from 'node:assert/strict';
import {screens,frameScreen} from './dist/screen-view.js';
for(const id of ['pc','wall','bus'])test('screen '+id+' is aligned, bounded, and readable',()=>{
 const s=screens[id];
 for(const [w,h] of [[1440,900],[1000,620],[568,320],[390,844]]){
  const f=frameScreen(s,w,h,64);
  assert.ok(f.width<=w&&f.height<=h);assert.ok(f.distance>.08);
  if(!f.compact){assert.ok(Math.abs(f.width/f.height-s.w/s.h)<.001);assert.ok(Math.abs(s.w*h/(2*f.distance*Math.tan(64*Math.PI/360))-f.width)<1);}
  else assert.ok(f.height>=250&&f.width>=300);
 }
});
