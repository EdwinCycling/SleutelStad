import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const file=readFileSync(new URL('./dist/models/stad/klokgevel-Lite.glb',import.meta.url));
const end=20+file.readUInt32LE(12);
const doc=JSON.parse(file.subarray(20,end).toString());
function points(material){
 const primitive=doc.meshes[0].primitives.find(p=>doc.materials[p.material].name===material);
 const acc=doc.accessors[primitive.attributes.POSITION],view=doc.bufferViews[acc.bufferView];
 assert.equal(acc.componentType,5126);
 const offset=end+8+(view.byteOffset||0)+(acc.byteOffset||0);
 return Array.from({length:acc.count},(_,i)=>[0,4,8].map(d=>file.readFloatLE(offset+i*(view.byteStride||12)+d)));
}
const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' versus '+b);
test('clock has 12 separated hour marks around an unobstructed dial',()=>{
 const sectors=new Set();
 for(const [x,y] of points('Antraciet')){
  const a=Math.atan2(x,y-1.289)*6/Math.PI;
  assert(Math.abs(a-Math.round(a))<.14);
  sectors.add((Math.round(a)+12)%12);
 }
 assert.equal(sectors.size,12);
 const front=m=>Math.max(...points(m).map(v=>v[2]));
 const layers=['Koper','Zandsteen','Lak','Ivoor','Antraciet','Uurwijzer','Minuutwijzer','Messing'].map(front);
 assert.deepEqual(layers,[...layers].sort((a,b)=>a-b));
});
test('exported geometry shows 10:10 viewed from positive Z',()=>{
 for(const [name,degrees,length] of [['Uurwijzer',-55,.36],['Minuutwijzer',60,.497]]){
  const p=points(name),mean=i=>p.reduce((s,v)=>s+v[i],0)/p.length;
  const x=mean(0),y=mean(1)-1.289;
  near(Math.atan2(x,y)*180/Math.PI,degrees);
  near(Math.hypot(x,y)*2,length);
 }
});
