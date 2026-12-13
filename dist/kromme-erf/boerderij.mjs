// Reference recipe, metres, +Z front. All art comes from the existing collections.
import {AnimationMixer,Group} from '../vendor/three.module.min.js'
export const ids=['draaipoort','gaashek-laag','lattenhek','paal','paal-laag','poort-laag','scharnier','scharnier-laag','schuilhuis','schuilstal','voederbak','dwerggeit','konijn-bont','konijn-wildkleur']
export const pens=[
 {name:'Geitenweide',x:21.2,z:-3.6,nx:4,nz:3,low:false},
 {name:'Konijnenren',x:21.2,z:3.2,nx:3,nz:2,low:true}
]
export const barn=['schuur',30.2,1.6,-Math.PI/2,0]
const unit=1.2
export const obstacles=[...pens.map(({x,z,nx,nz})=>[x+nx*.6,z+nz*.6,nx*unit+.14,nz*unit+.14]),[barn[1],barn[2],5.2,2.8]]
export function farmLabel(x,z){
 if(x<17.6||x>33.5||z< -6||z>7.2)return ''
 if(x>20&&x<26.7&&z<1.16)return pens[0].name
 if(x>20&&x<25.5&&z>2.04)return pens[1].name
 return 'Boerderijerf'
}
export function layout(){
 const list=[]
 function put(id,x,z,yaw=0){list.push([id,x,z,yaw,0])}
 for(const {x,z,nx,nz,low} of pens){
 const edges=[[0,nz,nx,0],[nx,nz,nz,Math.PI/2],[nx,0,nx,Math.PI],[0,0,nz,-Math.PI/2]]
 for(const [i,j,n,r] of edges){
 const c=Math.cos(r),s=Math.sin(r)
 for(let k=0;k<n;k++){
 const u=x+unit*(i+c*k),v=z+unit*(j-s*k)
 put(low?'paal-laag':'paal',u,v)
 if(r===(low?Math.PI:0)&&k===(low?0:3)){
 // Both sockets use the same hinge offset in the Dierenwerf manifest.
 const a=u+.05*c+.062*s,b=v-.05*s+.062*c
 put(low?'scharnier-laag':'scharnier',a,b,r)
 put(low?'poort-laag':'draaipoort',a,b,r)
 }else put(low?'gaashek-laag':'lattenhek',u,v,r)
 }
 }
 }
 put('schuilstal',24.92,-2.72,-.12)
 put('voederbak',25.14,-.76,-.23)
 put('schuilhuis',23.93,4.94,Math.PI+.22)
 put('voederbak',21.86,4.97,Math.PI)
 return list
}
export const animals=[
 ['dwerggeit',22.86,-1.73,0,'Stap',0],
 ['konijn-bont',22.02,3.76,2.78,'Rust',.24],
 ['konijn-wildkleur',22.74,3.89,-2.48,'Rust',1.21]
]
export function mountAnimals(scene,assets){
 const actors=animals.map(([id,x,z,r,mode,phase])=>{
 const {scene:rig,animations}=assets[id],root=new Group()
 root.name=id;root.add(rig);scene.add(root)
 // Use each original skeleton exactly once. Rigid scene clones share bones.
 const clip=animations.find(c=>c.name.endsWith('.'+mode)).clone()
 const mixer=new AnimationMixer(rig)
 let speed=0
 if(mode==='Stap'){
 const track=clip.tracks.find(t=>t.name==='Loop.position')
 speed=(track.values.at(-1)-track.values[2])/clip.duration
 // Transfer forward root travel to the circular path, keeping vertical motion.
 for(let i=2;i<track.values.length;i+=3)track.values[i]=0
 }
 mixer.clipAction(clip).play()
 root.position.set(x,0,z);root.rotation.y=r
 return {root,mixer,phase,x,z,speed}
 })
 function sample(t){
 for(const {root,mixer,phase,x,z,speed} of actors){
 mixer.setTime(t+phase)
 if(speed){
 const radius=.83,a=Math.PI/2+t*speed/radius
 root.position.set(x+radius*Math.cos(a),0,z+radius*Math.sin(a))
 root.rotation.y=-a
 }
 root.updateMatrixWorld(true)
 }
 }
 sample(0)
 return {sample,actors}
}
export function buildFarm(scene,assets,{place,pave,blooms,leaf}){
 place(barn,scene)
 for(const [id,x,z,r] of layout()){
 const obj=assets[id].scene.clone()
 obj.name=id;obj.position.set(x,0,z);obj.rotation.y=r;scene.add(obj)
 }
 for(let row=0;row<89;row++){
 const x=15.55+.137*row,z=1.6+.32*Math.sin(Math.PI*Math.min(1,row/41))**2
 const half=row%2
 for(let i=-3;i<=3+half;i++){
 const edge=half&&(i===-3||i===4)
 const offset=edge?Math.sign(i)*3.25:i-half*.5
 pave(x,z+.254*offset,Math.PI/2,edge ? .123 : .25,.135,.021,false)
 }
 for(const side of [-1,1])pave(x,z+side*.96,Math.PI/2,.135,.136,.022,true)
 }
 for(const [x,z] of [[18.2,.39],[18.62,.38],[18.92,3.43],[20.46,-.42],[20.45,3.74],[26.48,-.54],[25.35,3.88],[27.73,3.62],[27.74,-.47]])blooms(x,z,0,25)
 for(let i=0;i<32;i++){
 const u=20.1+i*.38
 for(const s of [-1,1]){
 const v=s<0?-5.8:7.52
 leaf(i%2?0x598232:0x628c38,u,.42,v,.54,1.12+.2*Math.sin(i),.56)
 if(i%3===0)blooms(u,v-.4*s,0,10)
 }
 }
 for(let i=0;i<160;i++){
 const a=i*2.4
 leaf(i%2?0x90a54a:0x779239,21.4+4.16*(.5+.5*Math.sin(a)),.029,-3.31+3*(.5+.5*Math.cos(3.3*a)),.036,.085,.041)
 }
 return mountAnimals(scene,assets)
}
