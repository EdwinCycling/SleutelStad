import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {walker,bookmark} from './dist/kromme-erf/loop.mjs';

const root=new URL('./dist/kromme-erf/',import.meta.url);
const bytes=await readFile(new URL('erf.json',root));
const recipe=JSON.parse(bytes);
test('het compacte recept gebruikt de twintig gebundelde modellen op een kavel van 500 meter',async()=>{
  assert.equal(recipe.size,500);
  assert.ok(bytes.length<6000);
  assert.equal(Object.keys(recipe.models).length,20);
  for(const path of Object.values(recipe.models)){
    const b=await readFile(new URL(path,root));
    assert.equal(b.toString('ascii',0,4),'glTF',path);
  }
});
test('een speler kan bij de poort vertrekken, de brug en moestuin bezoeken en terugkeren',()=>{
  const w=walker(recipe);
  const route=[[0,12],[1.24,9],[.22,6.2],[.75,3],[1.3,1.5],[5,1.6],[10,1.6],[13,1.6],[16,1.6],[8,1.6],[1.1,1.4],[1.1,-2.3],[-.48,-4.35],[-.68,-8.2],[-.56,-11.2],[-.5,-14],[-.68,-8],[-.46,-4.3],[1.1,-2.3],[1.1,2],[.25,5.9],[1.24,9],[0,12],[0,15.7]];
  const visited=new Set();
  for(const [x,z] of route){
    const dx=x-w.state.x,dz=z-w.state.z,t=Math.hypot(dx,dz)/2.8,n=Math.ceil(t*30);
    w.state.yaw=Math.atan2(dx,-dz);
    for(let i=0;i<n;i++)w.input(new Set(['KeyW']),t/n);
    assert.ok(Math.hypot(w.state.x-x,w.state.z-z)<.01,JSON.stringify(w.state));
    visited.add(w.place());
  }
  for(const stop of ['Fonteinplein','De brug','Het open veld','De verborgen moestuin','De poort'])assert.ok(visited.has(stop), stop);
  assert.ok(!w.free(13,3)&&!w.free(-1,0)&&!w.free(250,0));
  for(const [k,x,z] of recipe.placements)if(['winkel','woning','atelier','schuur'].includes(k))assert.ok(!w.free(x,z),k);
});
test('een opgeslagen wandelplek overschrijft de bouwwerkgegevens niet',()=>{
  const m=new Map([['sleutelstad:steenwerf:v1','behoud']]);
  const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
  const original=walker(recipe);
  assert.equal(bookmark(storage,recipe,original,false),false);
  original.move(0,-4);
  assert.equal(bookmark(storage,recipe,original,true),true);
  const restored=walker(recipe);
  assert.equal(bookmark(storage,recipe,restored,false),true);
  assert.deepEqual(restored.state,original.state);
  assert.equal(m.get('sleutelstad:steenwerf:v1'),'behoud');
});
