import test from 'node:test';
import assert from 'node:assert/strict';
import * as horizon from './dist/world.js';

test('the distant landscape keeps the same geography in overlapping stream windows',async()=>{
 const {landscapeAnchor,landscapeFaces}=await import('./dist/city-horizon.js').catch(()=>({}));
 assert.equal(typeof landscapeFaces,'function','the city needs a shared landscape recipe');
 assert.equal(typeof horizon.makeWorld,'function');
 assert.equal(landscapeAnchor(-54),-108);
 assert.equal(landscapeAnchor(-100),-108);
 const a=landscapeFaces(-108), b=landscapeFaces(-216);
 for(const id of ['mountains','hills','lake','meadow','cattle']){
   assert.ok(a.some(f=>f.kind===id),id);
 }
 assert.ok(a.some(f=>f.kind==='meadow'&&f.points.every(([,y,z])=>z<-60&&y<0)),'later districts have landscape beyond their backstreets');
 const overlap=faces=>faces.filter(f=>f.points.every(([x])=>x>=-210&&x<=-120));
 assert.ok(overlap(a).length>20);
 assert.deepEqual(overlap(a),overlap(b));
 assert.ok(a.length<6900);
 assert.ok(a.every(f=>f.points.length===3&&f.points.every(p=>p.every(Number.isFinite))));
});
