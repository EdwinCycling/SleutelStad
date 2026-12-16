import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,PARCEL,PARTS,placementLimit,restoreState,cityShopParts,walkCollisionShapes} from './dist/steenwerf-core.js';
import {expandYard,expandLargeYard,yardZones,zoneSnap} from './dist/steenwerf-zones.js';
import {applyYard,storedYard} from './school/yard.mjs';

test('Uitbreiding behoudt alle bestaande vakken, opent 25 vakken en bewaart exact 3.000 onderdelen',()=>{
 const old=expandYard(PARCEL), big=expandLargeYard(old);
 assert.deepEqual(yardZones(big).slice(0,3),yardZones(old));
 assert.equal(yardZones(big).length,25);
 assert.equal(placementLimit(big),3000);
 assert.equal(placementLimit(old),3000);
 assert.equal(new Set(yardZones(big).map(z=>z.ix+':'+z.iz)).size,25);
 assert.equal(zoneSnap(big,48,48).zone,'wijk-2-2');
 const s=initialState();s.parcel=big;
 s.pieces=Array.from({length:3001},(_,i)=>({key:'p-'+i,partId:'vloer-beton',version:'1.0.0',ix:0,iz:0,turn:0}));
 assert.equal(restoreState(s).pieces.length,3000);
});

test('Werkelijke gedeelde flora en fabrieksmodules zijn ook in de stadswinkel te koop',()=>{
 const s=initialState(), ids=cityShopParts(s).map(o=>o.part.id);
 for(const id of ['natuur.plataan','natuur.berm','natuur.lavendel','fabriek.wand','fabriek.glas','fabriek.zaagtand','fabriek.open-poort'])
  assert.ok(ids.includes(id)&&Object.hasOwn(s.stock,id),id);
 const gate=PARTS.find(p=>p.id==='fabriek.open-poort'),shape=walkCollisionShapes([{key:'p-a',partId:gate.id,version:gate.version,ix:0,iz:0,turn:0}],new Map());
 assert.equal(shape.length,2);
 assert.ok(shape.every(o=>o.maxX<=-.72||o.minX>=.72));
});

test('School kan niet per ongeluk de experimentele 25-vakkenkavel openen',()=>{
 const r=storedYard(null);
 assert.throws(()=>applyYard(r,{type:'extend-large'},0),/bouwactie/);
});

test('Alle gedeelde 3D-winkelbestanden bestaan en horen bij hun vaste bronpin',async()=>{
 const fs=await import('node:fs/promises'),{createHash}=await import('node:crypto');
 const {SHARED_YARD_PARTS}=await import('./dist/steenwerf-gedeelde-delen.js');
 for(const p of SHARED_YARD_PARTS.filter(a=>a.modelPath)){
  for(const [path,digest] of [[p.modelPath,p.sha256],[p.fullPath,p.fullSha256]].filter(([path])=>path)){
   const a=await fs.readFile(new URL('./dist/models/'+path,import.meta.url));
   assert.equal(createHash('sha256').update(a).digest('hex'),digest,path);
  }
 }
 assert.equal(SHARED_YARD_PARTS.filter(p=>p.builtin==='factory-machine').length,10);
});
