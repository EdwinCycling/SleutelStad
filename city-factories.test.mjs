import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CITY_FACTORIES,factoryBlocks} from './dist/city-factories.js';
import {canalChunk,canalCanWalk} from './dist/canal-layout.js';
import {cityMapData} from './dist/city-world-map.js';
test('ten factory lots and questions are stable and distinct',()=>{
 assert.equal(CITY_FACTORIES.length,10);
 for(const get of [f=>f.index,f=>f.brick,f=>f.frame,f=>f.case.id,f=>f.span+'x'+f.depth+'x'+f.levels])
  assert.equal(new Set(CITY_FACTORIES.map(get)).size,10);
 assert.deepEqual([...new Set(CITY_FACTORIES.map(f=>f.chimneys))].sort(),[0,1,2,3]);
 for(const f of CITY_FACTORIES){
  const a=canalChunk(f.index),p=a.factory;
  assert.ok(p,f.label);
  assert.deepEqual(p,canalChunk(f.index).factory);
  assert.equal(p.stacks.length,f.chimneys);
  assert.ok(f.case.answers[f.case.correct]);assert.ok(f.case.explanation);
  assert.ok(p.blocks.every(b=>existsSync(new URL('./dist/models/fabriek/'+b.name+'-Lite.glb',import.meta.url))));
  assert.ok(cityMapData({x:p.doorX,z:p.front},{open:true}).landmarks.some(l=>l.label===f.label));
 }
});
test('factory roads meet the quay, halls are accessible, and walls and fixtures block crossing',()=>{
 for(const f of CITY_FACTORIES){
  const p=canalChunk(f.index).factory;
  for(let z=p.waterZ+3.45;z<p.front+.65;z+=.10){
   assert.ok(canalCanWalk(p.doorX,z),[p.label,z]);assert.ok(!factoryBlocks(p,p.doorX,z),[p.label,z]);
  }
  const {x,z}=p.station;
  assert.ok(canalCanWalk(x,z),p.label);
  assert.ok(!factoryBlocks(p,x,z),p.label);
  assert.ok(factoryBlocks(p,x,z+.63),p.label);
  assert.ok(factoryBlocks(p,p.left,p.front+1),p.label);
  assert.ok(factoryBlocks(p,p.x,p.back),p.label);
  assert.ok(factoryBlocks(p,p.doorX+1,p.front),p.label);
 }
});

test('De Letterpers has an unlocked walking loop and a persistent, optional archive',async()=>{
 const {factoryRouteActions,useFactoryRoute,LETTERPERS_KEY_CASE}=await import('./dist/factory-route.js');
 const {loadRouteSave,saveRouteGame}=await import('./dist/ui/mijn-stad.js');
 const {streetLesson}=await import('./dist/lessons.js');
 const f=canalChunk(3).factory,{route}=f,{door,key}=route,g={cityCases:[]};
 const can=(x,z)=>canalCanWalk(x,z)&&!factoryBlocks(f,x,z,g);
 const around=[f.left+.91,f.right-.92];
 for(const x of around)for(let z=f.front+.82;z<=f.front+2.99;z+=.10)assert.ok(can(x,z));
 assert.equal(useFactoryRoute(route,g,door.id),'locked');
 assert.equal(useFactoryRoute(route,g,key.id),null);
 assert.ok(!can(door.x,door.z));
 g.cityCases.push(LETTERPERS_KEY_CASE);
 assert.deepEqual(factoryRouteActions(route,g),[door,key]);
 assert.equal(useFactoryRoute(route,g,key.id),'key');
 assert.ok(!can(door.x,door.z));
 assert.equal(useFactoryRoute(route,g,door.id),'open');
 for(let z=door.z-.58;z<=door.z+.59;z+=.10)assert.ok(can(door.x,z));
 assert.deepEqual(factoryRouteActions(route,g),[]);
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 assert.ok(saveRouteGame(storage,streetLesson,new Set(),g,0,{x:door.x,z:door.z+.59,yaw:0,pitch:0}));
 assert.equal(loadRouteSave(storage,streetLesson).game.letterpers,'open');
 assert.equal(loadRouteSave({getItem:()=>null},streetLesson).game,null);
 for(const other of CITY_FACTORIES.filter(f=>f.id!=='drukkerij'))assert.equal(canalChunk(other.index).factory.route,null);
});

test('all industrial courtyards have different identities and a playable optional question without blocking the entrance',async()=>{
 const {schoolPlaceLabel}=await import('./dist/school/city-places.js');
 const layouts=CITY_FACTORIES.map(f=>canalChunk(f.index).factory);
 assert.equal(new Set(layouts.map(p=>p.yard.name)).size,10);
 for(const p of layouts){
  const s=p.yard.station;
  assert.ok(canalCanWalk(s.x,s.z),p.label);
  assert.ok(!factoryBlocks(p,s.x,s.z),p.label);
  assert.ok(s.case.answers[s.case.correct]>0);
  assert.ok(schoolPlaceLabel(s.id));
 }
});
