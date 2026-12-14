import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,earn,unlock} from './dist/rules.js';
const source=readFileSync(new URL('./dist/game.js',import.meta.url),'utf8');

test('Tramremise is bereikbaar en omkeerbaar zodra dezelfde wijksleutel is gebruikt',async()=>{
 const {cityAllowsPoint,cityDistrict,TRAMREMISE}=await import('./dist/neighborhood-transition.js');
 const s=fresh();
 assert.equal(cityAllowsPoint(0,-18.5,s.open),true);
 assert.equal(cityAllowsPoint(0,-19.2,s.open),false);
 assert.equal(cityAllowsPoint(0,TRAMREMISE.entryZ-1,s.open),false);
 s.step=3;s.score=30;assert.ok(earn(s));assert.ok(unlock(s));
 const snapshot={...s};
 const roundTrip=[-18.5,-19.2,-23.8,-28.4,TRAMREMISE.limitZ+1,-28.4,-23.8,-19.2,-18.5];
 assert.ok(roundTrip.every(z=>cityAllowsPoint(0,z,s.open)));
 assert.equal(cityDistrict(roundTrip[4]),'tramremise');
 assert.equal(cityDistrict(roundTrip.at(-1)),'bibliotheekstraat');
 assert.equal(cityAllowsPoint(0,TRAMREMISE.limitZ-1,s.open),false);
 assert.deepEqual(s,snapshot);
 assert.match(source,/if\(!cityAllowsPoint\(x,z,gate\)\)/);
 assert.doesNotMatch(source,/player\.z\s*<\s*-23\.7[^}]*finish\(\)/);
});
