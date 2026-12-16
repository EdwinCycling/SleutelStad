import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parisFinish,parisScenery,parisWaterSurface,parisBankFaces,parisMoorings} from './dist/paris-quality.js';
import {PARIS_BUILDINGS,PARIS_DISTRICTS,PARIS_SEINE,parisBlocks,planParisSlice} from './dist/paris-layout.js';
test('Paris distinguishes limestone, cobbled lanes, gardens and the water pass',()=>{
 assert.equal(parisFinish('hof'),'flagstone');
 assert.equal(parisFinish('klinker'),'porfier');
 assert.equal(parisFinish('parktuin'),'ground');
 assert.equal(parisFinish('seine'),null);
 const water=planParisSlice(-290,-122).surfaces.filter(parisWaterSurface);
 assert(water.length>30);
 assert(water.some(p=>p.kind==='seine')&&water.some(p=>p.kind==='canal-paris'));
 assert(!planParisSlice(-290,-122).surfaces.filter(s=>s.kind==='brug').some(parisWaterSurface));
});
test('nature and street furniture belong to all six quarters and do not enter buildings',()=>{
 const all=parisScenery();
 assert.deepEqual(all,parisScenery());
 for(const area of PARIS_DISTRICTS)assert(all.some(s=>s.district===area.id),area.id);
 assert(all.some(s=>s.kind==='plane-tree')&&all.some(s=>s.kind==='lantern'));
 assert(all.every(p=>!parisBlocks({buildings:PARIS_BUILDINGS},p.x,p.z)));
 assert.equal(new Set(all.map(({x,z})=>x+','+z)).size,all.length);
});

test('visual embankment and moorings remain in the Seine sector without changing crossing rules',()=>{
 const faces=parisBankFaces(),boats=parisMoorings();
 assert(faces.length>=80);
 assert(faces.flat().every(p=>p.every(Number.isFinite)));
 assert.equal(boats.length,3);
 for(const p of boats)assert(Math.min(...PARIS_SEINE.map(([x,z])=>Math.hypot(x-p.x,z-p.z)))<1.10);
});
