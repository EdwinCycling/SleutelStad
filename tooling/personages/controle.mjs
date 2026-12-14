import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const vendor=pathToFileURL(process.argv[2]||'dist/vendor').href
const T=await import(vendor+'/three.module.min.js')
const {GLTFLoader}=await import(vendor+'/addons/loaders/GLTFLoader.js')
const loader=new GLTFLoader(),round=x=>+x.toFixed(6),vec=v=>v.toArray().map(round)
const items=[],results=[],cache={}
let boneNames
function bounds(b){return {size:vec(b.getSize(new T.Vector3())),min:vec(b.min),max:vec(b.max)}}
const buurt=process.argv.includes('buurt'), ids=buurt?['wijkagent','buurtbewoner']:['leraar','zakkenroller']
for(const id of ids){
 const teacher=id===ids[0], seated=id==='buurtbewoner'
 const record={id,name:teacher?'Leraar':'Zakkenroller',category:'Personages',family:'personages',version:'1.0.0',source:'Personages.blend',script:'tooling/personages/bouw.py',origin:'Eigen procedurele Blender-geometrie, huidgewichten en beweging, zonder externe modellen of foto’s.',preview:'catalogus/personages/'+id+'.webp',pivot:[0,0,0],units:'m',up:'+Y',front:'+Z',sockets:{root:{position:[0,0,0]}},collision:{type:'capsule',radius:.27,proposed:true},variants:{},bundle:'Sleutelstad-Personages.zip',qa:'Cycles en Three.js in Node gecontroleerd. Plaatsing in het spel en browsercontrole staan open.'}
 if(buurt)Object.assign(record,{name:teacher?'Wijkagent':'Buurtbewoner',source:'Buurt.blend',script:'tooling/personages/buurt.py',bundle:'Sleutelstad-Buurtfiguren.zip'})
 if(seated){
 record.sockets.bank={position:[0,0,0],yaw:0,seatY:.487,floorY:0,asset:'models/bouwdoos/bank.glb'}
 record.collision={type:'bank',proposed:true}
 }
 for(const level of ['full','lite']){
 let bank
 if(seated){
 const b=read(new URL('../../dist/models/bouwdoos/bank'+(level==='full'?'':'-Lite')+'.glb',import.meta.url))
 bank=(await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene;bank.updateMatrixWorld(true)
 }
 const file=id+(level==='full'?'':'-Lite')+'.glb',bytes=read('web/'+file),g=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const root=g.scene,mix=new T.AnimationMixer(root),mats={},slots=new Set(),feet=[],hands=[],meshes=[]
 let triangles=0,skel
 root.traverse(o=>{
 if(!o.isMesh)return
 assert(o.isSkinnedMesh);skel=o.skeleton
 const p=o.geometry.attributes.skinWeight
 for(let j=0;j<p.count;j++)assert(Math.abs(p.getX(j)+p.getY(j)+p.getZ(j)+p.getW(j)-1)<.001)
 triangles+=o.geometry.index.count/3
 mats[o.material.name]='#'+o.material.color.getHexString()
 meshes.push(o)
 const slot=['Broek','Huid','Kapsel','Bovenstuk','Schoenen'].find(k=>o.name.startsWith(k)||o.parent.name.startsWith(k));assert(slot,o.name);slots.add(slot)
 if(slot==='Schoenen')feet.push(o)
 })
 assert.equal(slots.size,5)
 const names=skel.bones.map(o=>o.name)
 if(!boneNames)boneNames=names
 assert.deepEqual(names,boneNames);cache[id+level]={g,skel}
 const clips=g.animations.map(a=>a.name).sort()
 assert.deepEqual(clips,seated?['SitGreet','SitIdle']:['Greet','Idle','Walk'])
 let test={id,level,triangles,clips:[]}
 for(const clip of g.animations){
 let closure=0,maxAir=-10,min=10,high=0,shoeLift=0,jump=0,last
 for(const t of clip.tracks){
 assert.equal(t.times[0],0)
 const n=t.getValueSize()
 for(let i=0;i<n;i++)closure=Math.max(closure,Math.abs(t.values[i]-t.values.at(i-n)))
 }
 assert(closure<.0001,clip.name+' closure '+closure)
 mix.stopAllAction();const action=mix.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const N=Math.round(clip.duration*30)
 for(let i=0;i<=N;i++){
 mix.setTime(i/30);root.updateMatrixWorld(true)
 if(i===0&&clip.name.endsWith('Idle')){
 const box=bounds(new T.Box3().setFromObject(root,true))
 record.variants[level]={path:'models/personages/'+file,bytes:bytes.length,triangles,sha256:createHash('sha256').update(bytes).digest('hex'),bounds:box,original:'web/'+file}
 if(level==='lite')record.bounds=box
 }
 const hand=skel.getBoneByName('HandR').getWorldPosition(new T.Vector3())
 high=Math.max(high,hand.y);if(last)jump=Math.max(jump,last.distanceTo(hand));last=hand
 const floor=[5,5],v=new T.Vector3()
 for(const m of feet){
 for(let j=0;j<m.geometry.attributes.position.count;j++){
 m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld)
 const k=v.x>0?0:1;floor[k]=Math.min(floor[k],v.y)
 }}
 maxAir=Math.max(maxAir,Math.min(...floor));min=Math.min(min,...floor);shoeLift=Math.max(shoeLift,...floor)
 if(seated){
 assert(floor.every(y=>Math.abs(y)<.0001))
 let low=1,support=false
 for(const m of meshes)for(let j=0;j<m.geometry.attributes.position.count;j++){
 m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld)
 if(v.z<-.175&&v.y>.487&&v.y<.99)assert.fail('rugleuning '+v.z)
 if(v.z<-.24||v.z>.259)continue
 low=Math.min(low,v.y)
 if(i===0&&!support&&v.y<.48705&&v.z<.13){
 const hit=new T.Raycaster(new T.Vector3(v.x,.55,v.z),new T.Vector3(0,-1,0)).intersectObject(bank)[0]
 if(hit&&Math.abs(hit.point.y-v.y)<.0001)support=true
 }
 }
 assert(Math.abs(low-.487)<.00005,low)
 if(i===0)assert(support,'bank')
 test.contact={floor:0,seat:.487,tolerance:.0001}
 }
 const hip=skel.getBoneByName('Heup').getWorldPosition(v);assert(Math.abs(hip.z-(seated?.055:0))<.00001)
 }
 const report={name:clip.name,duration:round(clip.duration),frames:N+1,closure:round(closure),min:round(min),supportGap:round(maxAir),lift:round(shoeLift),hand:round(high),handDelta:round(jump)}
 console.log(id,level,JSON.stringify(report));test.clips.push(report)
 assert(min>-.001&&maxAir<.001)
 assert(jump<.09);if(clip.name==="Walk")assert(shoeLift>.05)
 if(clip.name==='SitGreet')assert(high>1.12)
 if(clip.name==='Greet')assert(high>1.52)
 }
 results.push(test)
 record.rig={id:'sleutelstad-mens-1',bones:names,slots:[...slots],clips:test.clips.map(({name,duration})=>({name,duration,loop:!name.endsWith('Greet'),...(name==='Walk'?{stride:teacher?1.096:1.108,inPlace:true,metresPerSecond:round((teacher?1.096:1.108)/duration)}:{})}))}
 record.materials=mats
 record.palettes={standaard:mats,alternatief:{[id+'.Jas']:buurt?(teacher?'#132443':'#21605d'):teacher?'#315e86':'#b74855',[id+'.Broek']:'#3d4040',[id+'.Haar']:'#372127',[id+'.Huid']:'#a4694b',[id+'.Schoen']:'#563b2d'}}
 }
 items.push(record)
}
for(const level of ['full','lite']){
 const a=cache[ids[0]+level],b=cache[ids[1]+level]
 for(let i=0;i<a.skel.bones.length;i++)assert.deepEqual(a.skel.boneInverses[i].elements,b.skel.boneInverses[i].elements)
}
write('qa.json',JSON.stringify(results,null,2))
write('manifest.json',JSON.stringify({schema:1,category:'Personages',units:'m',up:'+Y',front:'+Z',items},null,2))
console.log('PASS',T.REVISION)
