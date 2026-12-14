import {wissel} from './tooling/personages/wissel.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
import {GLTFLoader} from './dist/vendor/addons/loaders/GLTFLoader.js'
import {filter} from './dist/catalogus-data.js'
import {AnimationMixer,Box3} from './dist/vendor/three.module.min.js'
const records=filter(JSON.parse(read(new URL('./dist/catalogus/index.json',import.meta.url))).items,'','personages')
test('Alle vier personages zijn vindbaar en delen per detailniveau hetzelfde skelet',async()=>{
 assert.equal(records.length,4)
 assert.deepEqual(filter(records,'leraar','personages').map(r=>r.id),['leraar'])
 for(const level of ['full','lite']){
 const figures=[]
 for(const rec of records){
 const v=rec.variants[level],b=read(new URL('./dist/'+v.path,import.meta.url))
 assert.equal(createHash('sha256').update(b).digest('hex'),v.sha256)
 const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 assert.deepEqual(g.animations.map(c=>c.name).sort(),rec.id==='buurtbewoner'?['SitGreet','SitIdle']:['Greet','Idle','Walk'])
 let skeleton
 g.scene.traverse(o=>{if(o.isSkinnedMesh)skeleton=o.skeleton})
 assert.deepEqual(skeleton.bones.map(b=>b.name),rec.rig.bones)
 figures.push({id:rec.id,g,skeleton,buffer:b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)})
 }
 for(const dst of figures)for(const src of figures){
 if(src===dst)continue
 const seated=dst.id==="buurtbewoner"
 const mixer=new AnimationMixer(dst.g.scene)
 mixer.clipAction(dst.g.animations.find(c=>c.name===(seated?'SitIdle':'Walk'))).play();mixer.update(.27)
 const donor=await new GLTFLoader().parseAsync(src.buffer.slice(0),'')
 for(const slot of ['Bovenstuk','Kapsel','Broek','Schoenen']){
 const swapped=wissel(dst.g.scene,donor.scene,slot)
 assert(swapped.every(o=>o.skeleton===dst.skeleton))
 }
 mixer.update(.14)
 dst.g.scene.updateMatrixWorld(true)
 const bounds=new Box3().setFromObject(dst.g.scene,true)
 assert(Math.abs(bounds.min.y)<.005&&bounds.max.y>(seated?1.3:1.7)&&bounds.max.y<(seated?1.65:2))
 }
 }
})
