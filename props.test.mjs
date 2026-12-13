import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {models} from './dist/props-manifest.js';
import {GLTFLoader} from './dist/vendor/addons/loaders/GLTFLoader.js';
import {Box3,Vector3} from './dist/vendor/three.module.min.js';
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{const bytes=Buffer.from(await blob.arrayBuffer());assert.equal(bytes.toString('ascii',1,4),'PNG');return {width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)};};
const limits={abri:[8000,2700],fontein:[18000,18000],hoekpand:[28500,12200],portiek:[16200,8200],fietsenrek:[12400,6600]};
for(const [id,m] of Object.entries(models))test(id+' Blender export: correct volumes and usable lightweight geometry',async()=>{
 const sizes=[];
 for(const file of [m.main,m.lite]){
  const bytes=await readFile(new URL('./dist/models/'+file,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(8),bytes.length);
  const a=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'');
  const box=new Box3().setFromObject(a.scene);
  sizes.push(box.getSize(new Vector3()).toArray());
  let triangles=0;a.scene.traverse(x=>{if(x.isMesh)triangles+=(x.geometry.index?.count??x.geometry.getAttribute('position').count)/3;});
  assert.ok(triangles>=1200&&triangles<limits[id][file===m.main?0:1]);
  assert.ok(Math.abs(box.min.y)<.045);assert.ok(sizes.at(-1).every(x=>x>1&&x<10));
 }
 assert.ok(sizes[0].every((x,i)=>Math.abs(x-sizes[1][i])<.09));
});
