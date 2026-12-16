import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SPRING_COURSE} from './dist/steenwerf-paarden-proef.js';

const dir=new URL('./dist/models/springparcours/',import.meta.url);
const records=JSON.parse(readFileSync(new URL('manifest.json',dir)));
test('Paardenweide heeft zes vastgepinde modellen en passende hindernishoogtes',()=>{
 assert.equal(records.length,6);
 assert.equal(new Set(records.map(r=>r.id)).size,6);
 for (const r of records) {
  const b=readFileSync(new URL(r.bestand,dir));
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);
  assert.equal(r.bytes,b.length);
  assert.equal(r.sha256,createHash('sha256').update(b).digest('hex'));
  assert.ok(r.driehoeken>0);
  const model=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  if(r.clips)assert.deepEqual(model.animations.map(a=>a.name).sort(),[...r.clips].sort());
 }
 const rails=records.filter(r=>r.hartBalkM!=null).sort((a,b)=>a.hartBalkM-b.hartBalkM);
 assert.deepEqual(rails.map(r=>r.hartBalkM),SPRING_COURSE.map(r=>r.height));
 assert.deepEqual(rails.map(r=>r.staanderAfstandM),SPRING_COURSE.map(r=>r.width));
});
