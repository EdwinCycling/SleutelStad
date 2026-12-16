import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PARTS,CELL,initialState,buyPart,placementIssue,walkCollisionShapes,isWalkBlocked} from './dist/steenwerf-core.js';
const root=new URL('./dist/',import.meta.url);
const items=JSON.parse(await readFile(new URL('catalogus/index.json',root))).items;
const catalog=new Map(items.map(item=>[item.id,item]));
const part=(id,ix=0,iz=0,turn=0)=>({key:id+ix+iz,partId:'klein.'+id,ix,iz,turn,version:'1.0.0'});

test('alle kleine-dierenmodellen hebben winkelkaart, GLB-hash en gedragen clips',async()=>{
 const kit=PARTS.filter(p=>p.id.startsWith('klein.'));
 assert.equal(kit.length,13);
 assert.equal(kit.filter(p=>p.smallAnimal).length,6);
 for(const p of kit){
  const card=catalog.get(p.id);
  assert(card?.preview);const thumbnail=await readFile(new URL(card.preview,root));
  assert.equal(thumbnail.toString('ascii',8,12),'WEBP');
  const glb=await readFile(new URL('models/'+p.modelPath,root));
  assert.equal(createHash('sha256').update(glb).digest('hex'),p.sha256);
  const j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))),names=j.animations?.map(c=>c.name)??[];
  assert.deepEqual(names,card.clips);
  if(p.activity)assert(names.includes(p.activity));
  const state=initialState();assert(buyPart(state,p.id));assert.equal(state.stock[p.id],1);
  assert.equal(placementIssue(part(p.id.slice(6)),[],catalog),null);
 }
});

test('gaas sluit aan op het 1.2 m raster en de poort laat je alleen open door',()=>{
 const gate=part('poort'),fence=part('ren',1);
 assert.equal(placementIssue(fence,[gate],catalog),null);
 assert(placementIssue(part('ren'),[gate],catalog));
 assert(isWalkBlocked(CELL/2,0,.19,walkCollisionShapes([gate,fence],catalog)));
 assert(!isWalkBlocked(CELL/2,0,.19,walkCollisionShapes([gate,fence],catalog,new Set([gate.key]))));
 assert(isWalkBlocked(CELL*1.5,0,.19,walkCollisionShapes([gate,fence],catalog,new Set([gate.key]))));
 assert.equal(placementIssue(part('muis'),[part('loopwiel')],catalog),null);
});

test('De Kleine Weide gebruikt alle 13 bouwstenen als echte plaatsingen',async()=>{
 const {makeSmallFarmShowcase}=await import('./dist/steenwerf-kleine-proef.js');
 const state=makeSmallFarmShowcase(),used=new Set(state.pieces.map(p=>p.partId));
 assert(PARTS.filter(p=>p.id.startsWith('klein.')).every(p=>used.has(p.id)));
 assert(state.parcel.entryGateId);
});

test('De Kleine Weide is vanaf de startpagina bereikbaar en de 3D-bouwpagina importeert haar recept',async()=>{
 const landing=await readFile(new URL('index.html',root),'utf8');
 const scene=await readFile(new URL('steenwerf.js',root),'utf8');
 assert.match(landing,/href="\.\/steenwerf\.html\?dieren=1"/);
 assert.match(scene,/import \{makeSmallFarmShowcase\} from '\.\/steenwerf-kleine-proef\.js'/);
 assert.match(scene,/showcase\?makeSmallFarmShowcase\(\)/);
});
