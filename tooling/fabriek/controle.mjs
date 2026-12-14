import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from '../../dist/vendor/three.module.min.js'
import {GLTFLoader} from '../../dist/vendor/addons/loaders/GLTFLoader.js'
globalThis.self=globalThis
globalThis.createImageBitmap=async blob=>{
 const raw=execFileSync('python',['-c','import sys,struct;from PIL import Image;i=Image.open(sys.stdin.buffer).convert("RGBA");sys.stdout.buffer.write(struct.pack("<II",*i.size)+i.tobytes())'],{input:Buffer.from(await blob.arrayBuffer()),maxBuffer:8000000})
 return {width:raw.readUInt32LE(),height:raw.readUInt32LE(4),data:new Uint8Array(raw.subarray(8))}
}
const loader=new GLTFLoader(),assets={},report={},vec=v=>v.toArray().map(x=>+x.toFixed(5)),V=T.Vector3,box=b=>({min:vec(b.min),max:vec(b.max),size:vec(b.getSize(new V()))})
const recipes=JSON.parse(read('recepten.json'))
const walls=['wand','glas','entree','laadpoort']
const ids=[...walls,'hoek','zaagtand','kop-links','kop-rechts','dakrand','dakhoek','schoorsteen','naamplaat']
function components(scene){
 const parent=[],points=[],keys=new Map()
 function root(i){while(i!==parent[i])i=parent[i];return i}
 scene.traverse(m=>{
 if(!m.isMesh)return
 let last
 const p=m.geometry.attributes.position
 for(let k=0;k<m.geometry.index.count;k++){
 const v=new V().fromBufferAttribute(p,m.geometry.index.getX(k)).applyMatrix4(m.matrixWorld)
 const key=vec(v).join()
 if(!keys.has(key)){keys.set(key,points.length);parent.push(points.length);points.push(v)}
 const j=keys.get(key)
 if(k%3)parent[root(j)]=root(last)
 last=j
 }
 })
 const boxes={}
 points.forEach((p,i)=>(boxes[root(i)]??=new T.Box3()).expandByPoint(p))
 const parts=Object.values(boxes).sort((a,b)=>b.getSize(new V()).length()-a.getSize(new V()).length())
 let pending=[parts.shift()]
 while(pending.length){
 const b=pending.pop().clone().expandByScalar(.0001)
 for(let j=parts.length-1;j>=0;j--)if(b.intersectsBox(parts[j]))pending.push(parts.splice(j,1)[0])
 }
 return parts
}
for(const level of ['full','lite']){
 const library={}
 for(const id of ids){
 const path='web/'+id+(level==='lite'?'-Lite':'')+'.glb',buf=read(path)
 const {scene}=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
 scene.updateMatrixWorld(true);library[id]=scene
 const bounds=box(new T.Box3().setFromObject(scene,true)),materials=[]
 let triangles=0
 scene.traverse(m=>{
 if(!m.isMesh)return
 triangles+=m.geometry.index.count/3
 const a=m.material
 materials.push({name:a.name,color:'#'+a.color.getHexString(),map:a.map?.image.width||null,normal:a.normalMap?.image.width||null})
 if(a.name==='Waalformaat')assert(a.map?.image.width===(level==='lite'?384:768))
 })
 const loose=components(scene)
 if(loose.length)console.log('LOOSE',level,id,loose.length,loose.slice(0,3).map(b=>box(b).min))
 const rec=assets[id]??={id:'fabriek.'+id,version:'1.0.0',category:'Gebouwen en interieur',units:'m',up:'+Y',front:'+Z',pivot:[0,0,0],source:'Sleutelfabriek.blend',bundle:'Sleutelstad-Fabriek.zip',variants:{}}
 rec.variants[level]={path,bytes:buf.length,triangles,sha256:createHash('sha256').update(buf).digest('hex'),bounds,materials}
 if(walls.includes(id))assert(bounds.min[0]===-1.2&&bounds.max[0]===1.2&&bounds.min[1]===0&&bounds.max[1]===3.2,id)
 const w=walls.includes(id)
 const isRoof=id==='zaagtand',corner=id==='hoek'||id==='dakhoek',end=id.startsWith('kop-')
 rec.preview=id==='naamplaat'||id==='entree'?'Ingang.jpg':id==='hoek'||id==='zaagtand'||id==='kop-rechts'?'Atelier.jpg':'Werkhal.jpg'
 rec.sockets=w?{left:[-1.2,0,0],right:[1.2,0,0],base:[0,0,0],top:[0,3.2,0],...(id==='entree'?{sign:[0,2.991,.3]}:{})}:corner?{insideCorner:[0,0,0],front:[0,0,.15],side:[.15,0,0],top:[0,bounds.max[1],0]}:isRoof?{left:[-1.2,.18,0],right:[1.2,.18,0],front:[0,0,1.2],back:[0,0,-1.2],ridge:[-.69,1.26,0]}:end?{left:[-1.2,.188,0],right:[1.2,.188,0],base:[0,.188,0],ridge:[id==='kop-links'?-.69:.69,1.26,0]}:id==='dakrand'?{left:[-1.2,0,0],right:[1.2,0,0],base:[0,0,0],top:[0,.188,0]}:id==='naamplaat'?{back:[0,0,0]}:{base:[0,0,0]}
 rec.bounds=rec.variants.full.bounds
 rec.collision=w?{type:'box',center:[0,1.6,.15],size:[2.4,3.2,.3],state:'closed'}:id==='hoek'?{type:'box',center:[.15,1.6,.15],size:[.3,3.2,.3]}:id==='schoorsteen'?{type:'box',center:[0,4.951,0],size:[1.46,9.902,1.46]}:{type:'none',reason:'Boven loophoogte'}
 if(['entree','laadpoort'].includes(id))rec.opening=id==='entree'?{width:1.304,height:2.07,threshold:.05}:{width:1.888,height:2.60,threshold:.036}
 assert.equal(loose.length,0,id)
 if(w){
 for(const x of [-1.196,-.74,0,.74,1.196])for(const y of [.13,.9,1.6,2.36,2.92,3.19]){
 const caster=new T.Raycaster(new V(x,y,1),new V(0,0,-1))
 assert(caster.intersectObject(scene,true).length,id+' opening '+x+','+y)
 }
 }
 }
 for(const recipe of recipes){
 const [W,H,D]=recipe.clear
 const parts=recipe.blocks.map(({id,position,yaw})=>{
 const o=library[id].clone();o.position.fromArray(position);o.rotation.y=yaw*Math.PI/180;o.updateMatrixWorld(true)
 return {id,o,b:new T.Box3().setFromObject(o,true),position}
 })
 const env=new T.Box3(new V(-W/2+.0001,.001,-D/2+.0001),new V(W/2-.0001,H-.0001,D/2-.0001))
 const graph=parts.map(()=>[]),ground=new Set()
 for(const [i,{b,id}] of parts.entries()){
 assert(!b.intersectsBox(env),id+' occupies interior')
 assert(b.min.y>=-.0001)
 if(b.min.y<.0001)ground.add(i)
 for(let j=0;j<i;j++){
 const other=parts[j]
 if(!b.clone().expandByScalar(.0001).intersectsBox(other.b))continue
 const v=b.clone().intersect(other.b).getSize(new V())
 assert(Math.min(v.x,v.y,v.z)<.0001||[id,other.id].sort().join('/')==='entree/naamplaat',id+' overlaps '+other.id)
 graph[i].push(j);graph[j].push(i)
 }
 }
 for(const i of ground)for(const j of graph[i])ground.add(j)
 assert.equal(ground.size,parts.length)
 const side=parts.filter(p=>walls.includes(p.id))
 const top=parts.filter(p=>p.id==='zaagtand')
 assert.equal(side.length,Math.round(2*(W+D)/2.4)*recipe.levels)
 assert.equal(top.length,Math.round(W*D/5.76))
 const shells=side.map(p=>p.o),roofs=top.map(p=>p.o)
 let hits=0
 for(let k=0;k<recipe.levels;k++)for(const a of [-1,1])for(const axis of [0,2]){
 const n=(axis===0?D:W)/2.4
 for(let j=0;j<=n;j++)for(const d of [-.001,.001]){
 const t=2.4*(j-n/2)+d;if(Math.abs(t)>n*1.2)continue
 const ray=new T.Raycaster(new V(axis===0?a*(W/2+1):t,k*3.2+1.6,axis===2?a*(D/2+1):t),new V(axis===0?-a:0,0,axis===2?-a:0),0,1.01)
 assert(ray.intersectObjects(shells,true).length,'open wall seam');hits++
 }}
 for(let x=-W/2+.001;x<W/2;x+=.2)for(let z=-D/2+.001;z<D/2;z+=.2){
 const ray=new T.Raycaster(new V(x,H+2,z),new V(0,-1,0),0,2)
 assert(ray.intersectObjects(roofs,true).length,'roof '+x+','+z);hits++
 }
 report[level+recipe.name]={hits,modules:parts.length,triangles:parts.reduce((n,p)=>n+assets[p.id].variants[level].triangles,0)}
 }
}
write('metingen.json',JSON.stringify(report,null,2))
console.log(report)
write('manifest.json',JSON.stringify({family:'fabriek',version:'1.0.0',grid:[2.4,3.2,2.4],units:'m',up:'+Y',front:'+Z',yaw:'degrees',origin:'Eigen Blender-geometrie, zelfgemaakte metselwerkkaarten en naar mesh geconverteerde DejaVu Serif Bold-letters.',recipes:'recepten.json',assets},null,2))
