import test from 'node:test';
import assert from 'node:assert/strict';
import {PARIS_LINKS,PARIS_ROADS,PARIS_STAIRS,PARIS_STAIR_ROUTE,PARIS_BUILDINGS,PARIS_LANDMARKS,parisBlocks,parisHeight} from './dist/paris-layout.js';
import {canalChunk,canalGetChunk,canalIndex,canalCanWalk,canalQuarterAt} from './dist/canal-layout.js';
import {cityMapData,cityMapMarkup} from './dist/city-world-map.js';

test('Paris connects twice to the city; the staircase rises to a walkable basilica forecourt',()=>{
 assert.ok(PARIS_BUILDINGS.filter(b=>b.kind==='maison').length>=30);
 assert.ok(PARIS_BUILDINGS.filter(b=>b.kind==='atelier').length>=3);
 assert.notDeepEqual(PARIS_LANDMARKS.pantheon,PARIS_LANDMARKS.basilica);
 const areas=[4,5,6,7].map(i=>canalChunk(i).paris);
 const walk=(x,z)=>canalCanWalk(x,z)&&!areas.some(a=>parisBlocks(a,x,z));
 for(const points of [...PARIS_LINKS,PARIS_STAIR_ROUTE,PARIS_ROADS[0]]){
  for(const [x,z] of points)assert.ok(walk(x,z),[x,z]);
 }
 for(let z=PARIS_STAIRS.start;z>PARIS_STAIRS.end;z-=.12){
  assert.ok(walk(PARIS_STAIRS.x,z),z);
  assert.ok(parisHeight(PARIS_STAIRS.x,z-.12)>=parisHeight(PARIS_STAIRS.x,z)-.00001);
 }
 const player={x:PARIS_STAIRS.x,z:-183.5};
 assert.ok(walk(player.x,player.z));
 assert.equal(parisHeight(player.x,player.z),3.75);
 assert.equal(canalQuarterAt(player.x,player.z).name,'Montmartre');
 assert.ok(cityMapData(player,{open:true}).landmarks.some(l=>l.label==='Sacré-Cœur'));
 assert.match(cityMapMarkup(player,{open:true}),/Panthéon/);
 assert.equal(canalIndex(PARIS_LANDMARKS.basilica.x),5);
});

test('Grand Paris adds six connected districts, dense frontage and scattered working ateliers',()=>{
 const areas=Array.from({length:13},(_,i)=>canalChunk(i).paris).filter(Boolean);
 const names=['Montmartre','Les Halles','Le Marais','Canal Saint-Martin','Faubourg des Ateliers','Jardin du Luxembourg'];
 const districts=new Map(areas.flatMap(p=>p.districts??[]).map(d=>[d.name,d]));
 assert.deepEqual([...districts.keys()].sort(),names.sort());
 assert.ok(PARIS_BUILDINGS.filter(b=>b.kind==='maison').length>=125);
 assert.ok(PARIS_BUILDINGS.filter(b=>b.kind==='atelier').length>=10);
 const walk=(x,z)=>canalCanWalk(x,z)&&!areas.some(a=>parisBlocks(a,x,z));
 for(const district of districts.values()){
  assert.ok(district.paths.length>=3,district.name);
  for(const path of district.paths)for(const [x,z] of path)assert.ok(walk(x,z),[district.name,x,z]);
  const {x,z}=district.center;assert.equal(canalQuarterAt(x,z)?.name,district.name);
  assert.ok(cityMapData({x,z},{open:true}).landmarks.some(l=>l.label===district.name));
 }
});

test('Paris neighborhood stations use the existing school registry and ten-place cooldown',async()=>{
 const {PARIS_STATIONS}=await import('./dist/paris-districts.js');
 const {schoolPlaceLabel,recordCityVisit,cityPlaceWaiting}=await import('./dist/school/city-places.js');
 assert.equal(new Set(PARIS_STATIONS.map(s=>s.id)).size,6);
 for(const station of PARIS_STATIONS){
  assert.ok(canalCanWalk(station.x,station.z),station.id);
  assert.ok(schoolPlaceLabel(station.id)?.includes(station.label),station.id);
  assert.ok(cityPlaceWaiting(recordCityVisit([],station.id),station.id));
  assert.equal(new Set(station.case.answers).size,3);
  assert.ok(station.case.answers[station.case.correct]);
 }
});

test('all districts join the same street network and every active facade has its checked Blender file',async()=>{
 const {PARIS_DISTRICTS}=await import('./dist/paris-districts.js');
 const {PARIS_WEB_KIT}=await import('./dist/paris-scene.js');
 const {readFile}=await import('node:fs/promises');
 const {createHash}=await import('node:crypto');
 const lines=[...PARIS_LINKS,...PARIS_ROADS],found=new Set([0,1]),queue=[0,1];
 const touches=(a,b)=>a.some(p=>b.some(q=>(p[0]-q[0])**2+(p[1]-q[1])**2<.88**2));
 while(queue.length){
  const a=lines[queue.shift()];
  for(const [j,b] of lines.entries())if(!found.has(j)&&touches(a,b)){found.add(j);queue.push(j);}
 }
 for(const d of PARIS_DISTRICTS)for(const path of d.paths)assert.ok(found.has(lines.indexOf(path)),d.name);
 const manifest=JSON.parse(await readFile(new URL('./dist/models/paris/manifest.json',import.meta.url)));
 for(const key of PARIS_WEB_KIT){
  const asset=manifest.assets[key],buffer=await readFile(new URL('./dist/'+asset.path,import.meta.url));
  assert.equal(buffer.toString('ascii',0,4),'glTF');
  assert.equal(createHash('sha256').update(buffer).digest('hex'),asset.sha256);
 }
});

test('Groot Parijs has a continuous visible base under every house and street',async()=>{
 const {PARIS_EXTENT,planParisSlice}=await import('./dist/paris-layout.js');
 const contains=({west,east,north,south},x,z)=>x>=west&&x<=east&&z>=north&&z<=south;
 for(const {x,z} of [...PARIS_BUILDINGS,...PARIS_ROADS.flatMap(line=>line.map(([x,z])=>({x,z})))]) {
  const section=canalGetChunk(canalIndex(x)).paris;
  assert.ok(section?.ground&&contains(section.ground,x,z),[x,z]);
 }
 const midpoint=(PARIS_EXTENT.west+PARIS_EXTENT.east)/2;
 const a=planParisSlice(PARIS_EXTENT.west-20,midpoint).ground;
 const b=planParisSlice(midpoint,PARIS_EXTENT.east+20).ground;
 assert.equal(a.east,b.west);
});
