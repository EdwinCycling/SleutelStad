import test from 'node:test';
import assert from 'node:assert/strict';
import * as guide from './dist/route-guidance.js';
import {PARIS_SHOPS} from './dist/paris-districts.js';

test('bestaande filialen hebben één merk en herkenbaar verschillende leden van dezelfde familie',()=>{
 const ids=['werf','como-werf',...PARIS_SHOPS.map(s=>s.id)];
 const hosts=ids.map(id=>guide.shopkeeperFor?.(id));
 assert.ok(hosts.every(h=>h?.name.endsWith(' Bouwer')));
 assert.equal(new Set(hosts.map(h=>h.name)).size,ids.length);
 assert.equal(guide.shopkeeperFor('werf').name,'Fien Bouwer');
 assert.equal(guide.shopkeeperFor('unknown'),null);
});

import {CANAL,canalGetChunk,canalCanWalk} from './dist/canal-layout.js';
import {districtBranches,TRAM_BRANCH,quarterKeeper} from './dist/bouwdoos-wijken.js';
import {cityAllowsPoint} from './dist/neighborhood-transition.js';
test('elke gegenereerde wijk krijgt een bereikbaar filiaal en twee woonwijken een eigen filiaal',()=>{
 const indexes=[...Array.from({length:41},(_,i)=>i),100,991,1495,4700,8001,CANAL.last];
 const branches=indexes.flatMap(i=>districtBranches(canalGetChunk(i)));
 assert.equal(new Set(branches.map(s=>s.id)).size,indexes.length+2);
 for(const branch of branches){
  assert.ok(canalCanWalk(branch.x,branch.z),branch.id);
  assert.ok((guide.shopkeeperFor(branch.id)??quarterKeeper(branch.id))?.name,branch.id);
 }
 assert.ok(cityAllowsPoint(TRAM_BRANCH.x,TRAM_BRANCH.z,true));
 assert.ok(!cityAllowsPoint(TRAM_BRANCH.x,TRAM_BRANCH.z,false));
});
