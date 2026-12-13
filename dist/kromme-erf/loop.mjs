import {obstacles,farmLabel} from './boerderij.mjs'
export function walker(data){
 const blocks=[],state={x:data.start[0],z:data.start[1],yaw:0,pitch:-.065}
 function box(x,z,w,d,r=0){blocks.push([x,z,w/2+.245,d/2+.245,Math.cos(r),Math.sin(r)])}
 for(const [k,x,z,r] of data.placements){
 if(k==='poort'){for(const i of [-1,1]){box(x+1.55*i,z-.12,1,.56);box(x+6.22*i,z-.14,9.16,.15)}}
 else if(k==='tuin'){for(const i of [-1,1]){box(x+i*1.77,z,1.92,3.22);box(x+i*3.32,z-.18,1.01,6)}}
 else if(k==='brug'){for(const i of [-1,1])box(x,z+i*1.15,5.1,.13)}
 else if(k==='fontein'||k==='plein')continue
 else {let wh=({linde:[.49,.49],bank:[1.78,.69],lantaarn:[.32,.32],plantenbak:[1.4,.72],schuur:[2.77,5.19]})[k]||[4.87,5.42];box(x,z,...wh,r)}
 }
 for(const bounds of obstacles)box(...bounds)
 const f=data.placements.find(a=>a[0]==='fontein')
 function free(x,z){
 if(Math.max(Math.abs(x),Math.abs(z))>data.size/2-.25||Math.hypot(x-f[1],z-f[2])<1.79||Math.abs(x-13)<2.28&&Math.abs(z-1.6)>.89)return false
 return !blocks.some(([a,b,w,d,c,s])=>Math.abs((x-a)*c-(z-b)*s)<w&&Math.abs((x-a)*s+(z-b)*c)<d)
 }
 function move(dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075))
 for(let i=0;i<n;i++){if(free(state.x+dx/n,state.z))state.x+=dx/n;if(free(state.x,state.z+dz/n))state.z+=dz/n}
 }
 function input(keys,dt){
 const held=(...ks)=>+ks.some(k=>keys.has(k))
 state.yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*1.8
 const a=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),b=held('KeyD')-held('KeyA'),s=Math.sin(state.yaw),c=Math.cos(state.yaw),v=(held('ShiftLeft','ShiftRight')?6:2.8)*dt/Math.max(1,Math.hypot(a,b))
 move((a*s+b*c)*v,(-a*c+b*s)*v)
 }
 function place(){let {x,z}=state;return farmLabel(x,z)||(Math.abs(x-13)<2.55?'De brug':x>15.5?'Het open veld':z<-10.7&&Math.abs(x)<4?'De verborgen moestuin':z>11?'De poort':x>4&&z<1?'De Korenbloem':Math.hypot(x,z)<5.7?'Fonteinplein':'Het erf')}
 return {state,move,free,input,place}
}
export const arch=x=>.045+.36*Math.max(0,1-((x-13)/2.5)**2)
const key='sleutelstad:kromme-erf:wandelplek:v1'
export function bookmark(storage,data,walker,save){
 const {state,free}=walker
 if(save){
 storage.setItem(key,JSON.stringify([data.schema,data.seed,state.x,state.z,state.yaw,state.pitch]))
 return true
 }
 const a=JSON.parse(storage.getItem(key))
 if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite)||a[0]!==data.schema||a[1]!==data.seed||a[5]<-1.14||a[5]>.95)return false
 let x=a[2],z=a[3]
 // A pre-farm bookmark may now be inside a closed animal pen.
 if(!free(x,z)){
 if(!obstacles.some(([u,v,w,h])=>Math.abs(x-u)<w/2+.245&&Math.abs(z-v)<h/2+.245))return false
 const candidates=[]
 for(let i=0;i<32;i++){
 const angle=i*Math.PI/16
 for(let j=1;j<65;j++){
 const u=x+.05*j*Math.cos(angle),v=z+.05*j*Math.sin(angle)
 if(free(u,v)){candidates.push([j,u,v]);break}
 }
 }
 if(!candidates.length)return false
 ;[,x,z]=candidates.sort((a,b)=>a[0]-b[0])[0]
 }
 Object.assign(state,{x,z,yaw:a[4],pitch:a[5]})
 return true
}
