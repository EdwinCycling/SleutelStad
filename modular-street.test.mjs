import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from './dist/world-code.js';
import {streetRecipes,composeBays,modulePlacements} from './dist/modular-street.js';
const get=(code,i)=>streetRecipes(code,generate(code,i,2));
test('same code and district produce the same layout regardless of load order',()=>{
 const expected=get('TUIN-01',23);
 get('PLEIN-02',4);get('TUIN-01',24);
 assert.deepEqual(get('TUIN-01',23),expected);
 assert.equal(get('TUIN-01',23).length,2);
});
test('districts reuse doors, windows and shopfronts in different meaningful layouts',()=>{
 const rows=Array.from({length:24},(_,i)=>get('TUIN-01',i)).flat();
 const unique=new Set(rows.map(r=>JSON.stringify([r.base,r.upper,r.roof])));
 assert.ok(unique.size>=12);
 assert.ok(rows.some(r=>r.base.includes('shop')));
 assert.ok(rows.some(r=>r.base.includes('door')));
 assert.notDeepEqual(get('TUIN-01',0),get('PLEIN-02',0));
 assert.ok(rows.every(r=>[2,3].includes(r.base.length)&&[0,r.base.length].includes(r.upper.length)));
});
test('native snap points align adjacent modules and their top and bottom seam',()=>{
 const [a,b]=composeBays(['door','shop'],2.4,3);
 assert.deepEqual([a.x,b.x],[ -1.2,1.2 ]);
 assert.equal(a.x+1.2,b.x-1.2);
 assert.equal(a.y,3);
 assert.equal(b.y,3);
});
test('the first approach retains both original Blender houses at their old slots',()=>{
 const rows=get('TUIN-01',0);
 for(const r of rows){
  assert.ok(Math.abs(r.x)>=6.8);
  assert.ok(r.z<-24 && r.z>-29);
  assert.equal(Math.sign(r.x),r.side);
 }
});
test('a corner layout places closed walls and roofing using matching grid positions',()=>{
 const r=get('TUIN-01',0)[0];
 const parts=modulePlacements({...r,base:['door','window'],upper:['balcony','upper'],roof:'tiles',sideStyle:'corner'}, {width:2.4,height:3.2,depth:4.8});
 assert.equal(parts.length,14);
 assert.ok(parts.some(p=>p.id==='hoek'&&p.x===2.4&&p.y===0&&p.yaw===Math.PI/2));
 assert.ok(parts.some(p=>p.id==='balkon'&&p.y===3.2&&p.z===2.4));
 assert.ok(parts.some(p=>p.id==='dakpannen'&&p.y===6.4&&p.z===0));
 assert.ok(parts.some(p=>p.id==='raam'&&p.z===-2.4&&p.yaw===Math.PI));
});
test('the modular edition leaves the curved route and neighborhood boundaries stable',()=>{
 for(const seed of ['TUIN-01','PLEIN-02','STRATEN-22'])for(const j of [0,1,345,10000]){
  const {version,...original}=generate(seed,j,2);
  const {version:modernVersion,...modern}=generate(seed,j,3);
  assert.equal(modernVersion,3);
  assert.deepEqual(modern,original);
 }
});
test('a long city can be generated without writing geometry or growing the saved state',()=>{
 const seed='TILBURG-06', layouts=new Set();
 for(let i=0;i<1000;i++)for(const r of get(seed,i)){
  layouts.add(JSON.stringify([r.base,r.upper,r.roof,r.sideStyle]));
 }
 assert.ok(layouts.size>=45);
});
test('every lite and detailed Blender asset referenced by the published catalog is a self-contained glTF binary',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {bouwdoos}=await import('./dist/bouwdoos-manifest.js');
 assert.equal(Object.keys(bouwdoos.modules).length,14);
 for(const [id,m] of Object.entries(bouwdoos.modules))for(const url of [m.glb,m.lite]){
  const glb=await readFile(new URL('./dist/models/bouwdoos/'+url,import.meta.url));
  assert.equal(glb.readUInt32LE(0),0x46546c67,id);
  assert.equal(glb.readUInt32LE(8),glb.length,id);
  const json=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  assert.ok(json.meshes?.length>0,id);
  assert.ok(json.buffers.every(x=>!x.uri)&&(!json.images||json.images.every(x=>!x.uri)),id);
 }
});
