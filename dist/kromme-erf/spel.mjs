import {ids} from './boerderij.mjs'
import * as T from '../vendor/three.module.min.js'
import {GLTFLoader} from '../vendor/addons/loaders/GLTFLoader.js'
import {walker,bookmark} from './loop.mjs'
import {createLocalTestProfiles} from '../ui/test-profiles.js'
const profiles=createLocalTestProfiles();if(profiles.enabled&&!profiles.current)location.replace('../index.html#spelers');const storage=profiles.storage
import {wereld} from './wereld.mjs'
import {software} from './canvas.mjs'
const canvas=document.querySelector('canvas'),label=document.querySelector('#plek')
export async function main(){
 const d=await (await fetch('./erf.json')).json(),models={},loader=new GLTFLoader()
 await Promise.all(Object.entries(d.models).map(async([k,url])=>models[k]=(await loader.loadAsync(url)).scene))
 const farm=Object.fromEntries(await Promise.all(ids.map(async id=>[id,await loader.loadAsync('../models/dierenwerf/web/'+id+'.glb')])))
 const {scene,camera,pose,herd}=wereld(d,models,farm),walk=walker(d),{state,input,place}=walk,keys=new Set()
 const params=new URLSearchParams(location.search)
 if(params.get('from')==='city') document.querySelector('#naar-werf').href='../steenwerf.html?from=city'
 const gl=!params.has('canvas')&&canvas.getContext('webgl2',{antialias:true})
 let renderer,ctx,frame,dirty=true
 if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 }else{ctx=canvas.getContext('2d');frame=software(scene)}
 function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 let w=Math.min(gl?1920:760,innerWidth),h=Math.round(w/camera.aspect)
 if(gl)renderer.setSize(w,h,false);else{canvas.width=w;canvas.height=h}
 dirty=true
 }
 resize();addEventListener('resize',resize)
 addEventListener('keydown',e=>{
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(e.code==='KeyH'&&!e.repeat)document.querySelectorAll('header,footer,a').forEach(o=>o.hidden=!o.hidden)
 keys.add(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear())
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(e.buttons&1){state.yaw+=e.movementX*.004;state.pitch=Math.max(-1.14,Math.min(.95,state.pitch-e.movementY*.004));dirty=true}}
 for(const id of ['save','load'])document.querySelector('#'+id).onclick=()=>{
 const status=document.querySelector('#info')
 try{
 const ok=bookmark(storage,d,walk,id==='save')
 status.textContent=!ok?'Geen geldige plek bewaard.':id==='save'?'Op dit apparaat bewaard.':'Je bent terug op je plek.'
 dirty=true
 }catch{status.textContent='Lokale opslag niet beschikbaar.'}
 canvas.focus()
 }
 const help=document.querySelector('footer'),normalHelp=help.textContent
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 let last=performance.now(),settle=0,clock=0,paintTime=-Infinity
 function tick(t){
 const dt=Math.min((t-last)/1000,gl ? .09 : .32);last=t
 if(renderer&&!quiet?.matches&&Math.hypot(state.x-23,state.z-1)<15){
 clock+=Math.max(0,dt)
 if(t-paintTime>=1000/30){herd.sample(clock);paintTime=t;dirty=true;renderer.shadowMap.needsUpdate=true}
 }
 if(keys.size){input(keys,dt);dirty=true}
 if(dirty){
 const guide=state.x>=15.5&&state.x<26&&Math.abs(state.z-1.6)<1.6
 const hint=guide?'Loop richting de rode schuur · Sleep om omlaag te kijken · Links geit, rechts konijnen':normalHelp
 if(help.textContent!==hint)help.textContent=hint
 pose(state);label.textContent=place()+(gl?'':' · Canvas')
 if(renderer)renderer.render(scene,camera)
 else{
 clearTimeout(settle)
 const paint=w=>{canvas.width=w;canvas.height=Math.round(w/camera.aspect);ctx.putImageData(new ImageData(frame(camera,w,canvas.height),w,canvas.height),0,0)}
 paint(Math.min(innerWidth,640))
 if(innerWidth>640)settle=setTimeout(()=>paint(Math.min(1440,innerWidth)),280)
 }
 dirty=false
 }
 requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
 return {state,place}
}
export const ready=main().catch(e=>{console.error(e);label.textContent='Laden mislukt. Vernieuw het erf.'})
