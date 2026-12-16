import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk} from './dist/canal-layout.js';
import {woonSurface,woonRelief} from './dist/woonkwaliteit.js';

test('Vormentaal voor beide woonwijken gebruikt andere materialen voor water, straat en gras',()=>{
 const modern=canalChunk(0).waterlint.surfaces;
 assert.ok(modern.every(s=>s.waterlint));
 assert.ok(modern.some(s=>s.kind==='klinker'&&woonSurface(s,0)==='straatsteen'));
 assert.ok(modern.some(s=>s.kind==='gracht'&&woonSurface(s,0)===null));
 const historical=canalChunk(2).parklus.surfaces;
 assert.ok(historical.some(s=>s.kind==='parkgras'&&woonSurface(s,2)==='ground'));
 assert.ok(historical.some(s=>s.kind==='achterstraat'&&s.layer===18&&woonSurface(s,2)==='straatsteen'));
 assert.equal(woonSurface({kind:'klinker',layer:3},5),null,'laat de rest van de stadsdelen ongemoeid');
});
test('Reliëf van oude baksteen, perssteen en straatsteen is herhaalbaar en heeft duidelijke voegen',()=>{
 for(const kind of ['baksteen','perssteen','straatsteen']){
  assert.ok(woonRelief(kind,.125,.043)>woonRelief(kind,0,0)+.17);
  for(const [u,v] of [[.265,.121],[.9,.76],[.01,.01]]){
   const h=woonRelief(kind,u,v);
   assert.ok(h>=0&&h<=1);assert.ok(Math.abs(h-woonRelief(kind,u+1,v+1))<1e-8);
  }
 }
 assert.notEqual(woonRelief('baksteen',.31,.098),woonRelief('perssteen',.31,.098));
});
