import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Box3,Vector3} from './dist/vendor/three.module.min.js'
import {GLTFLoader} from './dist/vendor/addons/loaders/GLTFLoader.js'
import {ids,layout,pens,animals,mountAnimals,barn} from './dist/kromme-erf/boerderij.mjs'
import {walker,bookmark} from './dist/kromme-erf/loop.mjs'
const json=async path=>JSON.parse(await readFile(new URL(path,import.meta.url)))
const d=await json('./dist/kromme-erf/erf.json')
const meta=await json('./dist/models/dierenwerf/manifest.json')
test('Erfrit via de brug, om beide verblijven, terug. Alle wanden en beide poorten houden de bezoeker tegen',()=>{
 const w=walker(d)
 for(const [x,z] of [[0,12],[1.24,9],[.35,6.85],[.75,3],[1.3,1.5],[5,1.6],[13,1.6],[16,1.6],[22.85,1.6],[22.85,.48],[22.41,2.84],[22.4,1.6],[26.93,1.6],[26.93,-4.45],[19.4,-4.45],[19.4,6.34],[26.93,6.34],[26.93,1.6],[16,1.6],[8,1.6]]){
 const dx=x-w.state.x,dz=z-w.state.z
 w.state.yaw=Math.atan2(dx,-dz)
 w.input(new Set(['KeyW']),Math.hypot(dx,dz)/2.8)
 assert(Math.hypot(w.state.x-x,w.state.z-z)<.001,JSON.stringify(w.state))
 }
 for(const {x,z,nx,nz} of pens){
 for(let t=0;t<=100;t++)for(const s of [0,1]){
 assert(!w.free(x+nx*1.2*t/100,z+nz*1.2*s))
 assert(!w.free(x+nx*1.2*s,z+nz*1.2*t/100))
 }
 }
 assert(!w.free(barn[1],barn[2]))
 const check=walker({...d,start:[22.4,1.6]});check.move(0,-9);assert(check.state.z>.31)
 check.move(0,9);assert(check.state.z<2.89)
})
test('Eerdere veldpositie krijgt een vrije plek zonder de oude opslag te herschrijven',()=>{
 const w=walker(d)
 for(const [x,z] of [[22,4],[23,-1],[30,1.6],[16,1.6],[0,12]]){
 const raw=JSON.stringify([d.schema,d.seed,x,z,.45,-.4])
 assert(bookmark({getItem:()=>raw},d,w,false))
 assert(w.free(w.state.x,w.state.z))
 assert(Math.hypot(w.state.x-x,w.state.z-z)<2.3)
 if(x<17)assert.equal(w.state.x,x)
 }
})
test('Unieke palen en exacte eindpunten voor alle vierentwintig hekken en poorten',()=>{
 const parts=layout(),key=(x,z)=>[x.toFixed(3),Math.abs(z)<.0001?0:z.toFixed(3)].join(',')
 const posts=new Set(parts.filter(([id])=>id.startsWith('paal')).map(([,x,z])=>key(x,z)))
 assert.equal(posts.size,24)
 const edges=parts.filter(([id])=>meta.assets[id].sockets.length===2)
 assert.equal(edges.length,24)
 for(const [id,x,z,r] of edges)for(const [u,,v] of meta.assets[id].sockets){
 assert(posts.has(key(x+Math.cos(r)*u+Math.sin(r)*v,z-Math.sin(r)*u+Math.cos(r)*v)),id)
 }
 assert.equal(parts.length+animals.length+d.recipes.schuur.length,77)
})
test('GLB-skeletten bewegen binnen de hekken. Geen raakvlak met schuilplek, bak of ander dier',async()=>{
 const assets={},loader=new GLTFLoader()
 for(const id of ids){
 const buf=await readFile(new URL('./dist/models/dierenwerf/web/'+id+'.glb',import.meta.url))
 assets[id]=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
 }
 const fixtures=layout().filter(([k])=>k.startsWith('schuil')||k==='voederbak').map(([k,x,z,yaw])=>{
 const obj=assets[k].scene.clone();obj.position.set(x,0,z);obj.rotation.y=yaw
 return new Box3().setFromObject(obj,true)
 })
 const {actors,sample}=mountAnimals(new Group(),assets)
 const prev=[],moved=new Set(),v=new Vector3()
 for(let i=0;i<=120;i++){
 sample(i/6)
 const boxes=[]
 for(const [j,{root}] of actors.entries()){
 const {x,z,nx,nz}=pens[j===0?0:1],box=new Box3().setFromObject(root,true)
 assert(box.min.x>x+.10&&box.max.x<x+1.2*nx-.10&&box.min.z>z+.10&&box.max.z<z+1.2*nz-.10)
 assert(box.min.y>-.004&&box.min.y<.015,String(box.min.y))
 for(const other of [...fixtures,...boxes])assert(!box.intersectsBox(other),root.name)
 boxes.push(box)
 const ear=root.getObjectByName('Oor1')
 ear.getWorldPosition(v)
 if(i===0)prev[j]=ear.matrixWorld.clone()
 else if(!ear.matrixWorld.equals(prev[j]))moved.add(root.name)
 }
 }
 assert.equal(moved.size,3)
})
