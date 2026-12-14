import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from '../../dist/vendor/three.module.min.js'
import {GLTFLoader} from '../../dist/vendor/addons/loaders/GLTFLoader.js'
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{
 const bytes=Buffer.from(await blob.arrayBuffer())
 const raw=execFileSync('python',['-c','import sys,struct;from PIL import Image;i=Image.open(sys.stdin.buffer).convert("RGBA");sys.stdout.buffer.write(struct.pack("<II",*i.size)+i.tobytes())'],{input:bytes,maxBuffer:8000000})
 return {width:raw.readUInt32LE(),height:raw.readUInt32LE(4),data:new Uint8Array(raw.subarray(8))}
}
const loader=new GLTFLoader(),assets={},report={},vec=v=>v.toArray().map(x=>+x.toFixed(6))
const all=[
 ['koe-zwartbont','Fries-Hollands zwartbont','Onregelmatige platen, witte bles, roze neus en lichte onderbenen',1.14,'Graze'],
 ['koe-lakenvelder','Zwarte Lakenvelder','Wit laken om de middenhand, donkere klauwen, uier en zwarte hoornpunten',1.07,'Graze'],
 ['koe-jersey','Jersey','Smallere romp, fijnere pijpen, reebruin, lichte snuitring en donkere neus',.98,'Graze'],
 ['varken-roze','Roze varken','Roze huid, brede wroetschijf, krulstaart en gespleten hoeven',.65,'Root'],
 ['hen-bruin','Bruine leghen','Warme dekveren, donkere staart, kam, lellen en gele tenen',.25,'Peck']]
for(const [index,[id,name,details,stride,food]] of all.entries()){
 const rec=assets[id]={id:'erf.'+id,name,details,category:'Kinderboerderij',family:'kinderboerderij',version:'1.1.0',source:'Weide.blend',bundle:'Sleutelstad-Weidedieren.zip',origin:'Sleutelstad, eigen geometrie en procedurele kleurdata',preview:index===0?'Kop.jpg':id+'.jpg',previewVersion:index===1||index===2?'1.0.0':'1.1.0',units:'m',up:'+Y',front:'+Z',pivot:[0,0,0],sockets:[],character:null,minimumEnclosure:null,minimumEnclosureStatus:'onbevestigd',characterStatus:'nog niet gekozen',variants:{},startPhase:[.05,.39,.63,.24,.83][index]}
 for(const level of ['full','lite']){
 const path='web/'+id+(level==='lite'?'-Lite':'')+'.glb',buf=read(path)
 const {scene,animations}=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
 assert.deepEqual(animations.map(c=>c.name).sort(),['Idle','Walk',food].sort())
 const mix=new T.AnimationMixer(scene),meshes=[],feet={},materials=[]
 let triangles=0,sk
 scene.traverse(m=>{
 if(!m.isMesh)return
 assert(m.isSkinnedMesh);meshes.push(m);sk=m.skeleton;triangles+=m.geometry.index.count/3
 assert(m.geometry.attributes.color||m.material.map)
 materials.push({name:m.material.name,vertexColors:!!m.geometry.attributes.color,texture:m.material.map?.image.width||null,normalMap:m.material.normalMap?.image.width||null})
 const {position:p,skinIndex:j,skinWeight:w}=m.geometry.attributes
 for(let i=0;i<p.count;i++)if(p.getY(i)<.0001){
 const key=sk.bones[j.getX(i)].name
 assert(key.startsWith('Foot')&&w.getX(i)>.999,key)
 ;(feet[key]??=[]).push([m,i])
 }
 })
 assert(materials.some(m=>m.normalMap>=96),path)
 if(index<4)assert(materials.some(m=>m.name.startsWith('Neus')&&m.normalMap),path)
 assert.equal(Object.keys(feet).length,index===4?2:4)
 const data=report[path]={},v=new T.Vector3()
 let bounds
 for(const clip of animations){
 for(const track of clip.tracks){
 const n=track.getValueSize()
 for(let j=0;j<n;j++)assert(Math.abs(track.values[j]-track.values.at(j-n))<.0001,clip.name+track.name)
 }
 const walk=clip.name==='Walk'
 mix.stopAllAction();let action=mix.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const N=Math.round(24*clip.duration)
 let min=1,gap=0,drift=0,lift=0,tip=5;const last={}
 for(let j=0;j<=N;j++){
 mix.setTime(j/24);scene.updateMatrixWorld(true)
 if(j===0&&clip.name==='Idle'){
 const b=new T.Box3().setFromObject(scene,true)
 bounds={min:vec(b.min),max:vec(b.max),size:vec(b.getSize(v))}
 }
 let low=1
 for(const [key,vs] of Object.entries(feet)){
 let floor=2
 for(const [m,i] of vs)floor=Math.min(floor,m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).y)
 const pos=v.z+(walk?stride*j/N:0)
 if(floor<.00005&&last[key]!=null)drift=Math.max(drift,Math.abs(pos-last[key]))
 last[key]=floor<.00005?pos:null
 low=Math.min(low,floor);lift=Math.max(lift,floor)
 }
 gap=Math.max(gap,low)
 for(const m of meshes){
 const {position:p,skinIndex:skin}=m.geometry.attributes
 for(let i=0;i<p.count;i++){
 m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld)
 min=Math.min(min,v.y)
 if(sk.bones[skin.getX(i)].name==='Head')tip=Math.min(tip,v.y)
 }
 }
 }
 data[clip.name]={frames:N+1,min,gap,drift,lift,tip}
 console.log(path,clip.name,...[min,gap,drift,lift,tip].map(x=>x.toFixed(6)))
 assert(min>-.0001&&gap<.0001&&drift<.0001)
 assert(walk?lift>.03:lift<.0001)
 if(clip.name===food)assert(tip<.028)
 }
 rec.variants[level]={path,bytes:buf.length,sha256:createHash('sha256').update(buf).digest('hex'),triangles,bounds,materials}
 if(level==='full'){
 Object.assign(rec,rec.variants.full)
 rec.rig=sk.bones.map(b=>b.name)
 rec.clips=animations.map(c=>({name:c.name,duration:c.duration,loop:true,...(c.name==='Walk'?{inPlace:true,stride,metresPerSecond:stride/c.duration}:{})}))
 rec.collision={type:'box',center:bounds.min.map((a,j)=>(a+bounds.max[j])/2),size:bounds.size,proposed:true,pose:'Idle'}
 rec.qa='Three.js r180 GLTFLoader + AnimationMixer, 24 Hz, voeten en lus gecontroleerd. Geen speltest.'
 }else assert.deepEqual(sk.bones.map(b=>b.name),rec.rig)
 }
 write('contact.json',JSON.stringify(report,null,2))
 write('manifest.json',JSON.stringify({version:'1.1.0',family:'kinderboerderij',source:'Weide.blend',units:'m',front:'+Z',up:'+Y',three:T.REVISION,assets},null,2))
}
