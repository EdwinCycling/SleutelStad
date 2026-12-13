import {buildFarm} from './boerderij.mjs'
import * as T from '../vendor/three.module.min.js'
import {parts} from '../groen-kit.js'
import {arch} from './loop.mjs'
const {sin,cos,PI}=Math,V=(...a)=>new T.Vector3(...a)
export function wereld(d,models,farm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.045,175),batch={},up=V(0,1,0)
 let seed=d.seed
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)]
 scene.background=new T.Color(0xb9dcee);scene.fog=new T.FogExp2(0xdde6d8,.018)
 function add(g,c,x,y,z,w,h,l,q=0){
 const rot=typeof q==='number'?new T.Quaternion().setFromAxisAngle(up,q):q
 ;(batch[g]??=[]).push([new T.Matrix4().compose(V(x,y,z),rot,V(w,h,l)),new T.Color(c)])
 }
 const box=(...a)=>add('box',...a),leaf=(...a)=>add(a[4]<.07?'spriet':'leaf',...a)
 function rod(a,b,r,c,shape='rod'){
 const v=V(...b).sub(V(...a)),p=V(...a).lerp(V(...b),.5)
 add(shape,c,...p.toArray(),r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function tree(x,z){
 const scale=1.25+rnd()*.38
 for(const {a,b,r,color,mode,range} of parts('linde',seed)){
 if(range<15&&mode==='leaf'&&rnd()<.86)continue
 const pos=([u,v,w])=>[x+u*scale,v*scale,z+w*scale]
 rod(pos(a),pos(b),r*scale,color,mode==='leaf'?'leaf':'rod')
 if(mode==='leaf'&&r>.25)for(let k=0;k<3;k++){
 const t=2.4*k+z,u=pos(a);leaf(pick([0x96ad4a,0x709537,0x466e2d,0x5a8c3b]),u[0]+cos(t)*r*scale,u[1]+r*scale*(.3+rnd()),u[2]+sin(t)*r*scale,r*.58,r*1.27,r*.56)
 }
 }}
 function blooms(x,z,y=0,n=23){
 for(let j=0;j<n;j++){
 const a=x+.78*rnd()-.39,b=z+.68*rnd()-.34,h=.18+rnd()*.41
 leaf(pick([0x5b8035,0x88a744,0x40682c]),a,y+h*.35,b,.115,h*.83,.115)
 if(j%2){rod([a,y,b],[a,y+h,b],.009,0x55783b);leaf(pick([0xffd469,0xffebc6,0xff998d,0xdc5272,0xaa83cd]),a,y+h,b,.076,.121,.076)}
 }}
 const brick=[0xa55536,0xb96848,0xb0765b,0x904b3a,0xce8562,0xac6041,0xa95f42]
 function pave(x,z,r,w,l,y=.021,edge=false){add('stone',edge?0x936149:pick(brick),x,y-.037,z,w,.074,l,r)}
 for(const [k,path] of d.paths.entries()){
 const curve=new T.CatmullRomCurve3(path.map(([x,z])=>V(x,0,z))),num=Math.ceil(curve.getLength()/.137),n=[5,4,3][k]
 for(let i=0;i<num;i++){
 const u=i/num,p=curve.getPointAt(u),v=curve.getTangentAt(u),r=Math.atan2(v.x,v.z)
 for(let j=-n;j<=n;j++){
 const a=.259*(j+(i%2)*.46)
 const x=p.x+cos(r)*a,z=p.z-sin(r)*a
 if(Math.hypot(x,z)<4.92||x>10.98)continue
 pave(x,z,r,.254,.136,.019+rnd()*.003,Math.abs(j)===n)
 }
 if(i%4===0&&k===0&&p.z>5.4&&p.z<12)for(let s of [-1,1])blooms(p.x+s*2.18,p.z,0,14)
 }}
 const brown=0x805133
 function bridge(x,z){
 for(let i=-13;i<=13;i++){
 const u=x+i*.185
 box(i%3?0xb98858:0x986941,u,arch(u)-.053,z,.18,.106,2.42,new T.Quaternion().setFromAxisAngle(V(0,0,1),Math.atan(-.1152*(u-x))))
 }
 for(let s of [-1,1])for(let i=-2;i<=2;i++){
 const a=x+i*1.195,b=z+s*1.15,h=arch(a)
 box(brown,a,h+.33,b,.139,1.43,.139);box(0x564437,a,h+1.06,b,.165,.06,.165)
 if(i<2)for(let j of [-.17,.45,.94])rod([a,h+j,b],[a+1.195,arch(a+1.195)+j,b],j<0?.19:.105,j<0?brown:0xbb8d61,'box')
 }}
 function garden(x,z){
 for(let j=0;j<7;j++)box(j%2?0xb69b75:0xb9a078,x,.015,z+1.48-.49*j,.76,.03,.431,j*.063-.15)
 for(let u=-3;u<=3;u+=.6)blooms(x+u,z-3.38,0,18)
 for(let s of [-1,1]){
 const a=x+1.77*s
 box(0x5a3823,a,.1,z,1.89,.23,3.18)
 for(let t of [-1,1]){
 box(brown,a+.94*t,.145,z,.075,.29,3.28)
 box(0xb98655,a,.145,z+1.59*t,1.94,.29,.085)}
 for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){
 const u=a+i*.36,v=z+j*.43
 for(let k=0;k<6;k++)leaf(pick([0x57883a,0x90b552,0x6d982f]),u+.083*cos(k),.34,v+.083*sin(k),.086,.23,.089)
 if(s===1&&i%2===0){rod([u,.24,v],[u,1.15,v],.017,0xb69356);for(let k=0;k<6;k++){leaf(0x45782a,u+.061*sin(k),.51+k*.087,v,.114,.165,.095);leaf(k%2?0xde4325:0xf39833,u,.48+.079*k,v+.094,.055,.11,.055)}}
 }
 for(let i=0;i<16;i++)leaf(0x547937,x+s*3.32,.55,z-2.8+i*.35,.56,1.43,.53)
 }}
 function place([id,x,z,r,y],parent){
 if(models[id]||d.recipes[id]){
 const o=models[id]?.clone()||new T.Group();o.name=id;o.position.set(x,y,z);o.rotation.y=r;parent.add(o)
 if(d.recipes[id])for(const a of d.recipes[id])place(a,o)
 if(['winkel','woning','atelier'].includes(id)){
 const X=(u,v)=>x+cos(r)*u+sin(r)*v,Z=(u,v)=>z-sin(r)*u+cos(r)*v
 box(0x7a4938,X(-1.53,-.79),4.95,Z(-1.53,-.79),.48,2,.54,r)
 box(0x5b4538,X(-1.53,-.79),5.96,Z(-1.53,-.79),.6,.16,.66,r)
 for(const a of [-2,2])blooms(X(a,2.87),Z(a,2.87))
 }
 }else if(id==='linde')tree(x,z)
 else if(id==='brug')bridge(x,z)
 else if(id==='tuin')garden(x,z)
 else if(id==='plein'){
 for(let j=0;j<=37;j++){
 const rad=.139*j,n=Math.max(1,Math.round(2*PI*rad/.262))
 for(let i=0;i<n;i++){let a=2*PI*(i+(j%2)*.5)/n;pave(x+rad*sin(a),z+rad*cos(a),a,j?rad*2*PI/n-.004:.19,.137,.026+rnd()*.002,j%12===1)}
 }
 }else throw Error(id)
 }
 for(const a of d.placements)place(a,scene)
 for(let side of [-1,1]){
 const left=side<0?-250:15,right=side<0?11:250
 add("ground",0x849b48,(left+right)/2,-.22,0,right-left,.44,500)
 for(let i=0;i<420;i++){
 const z=rnd()*44-22;if(Math.abs(z-1.6)<1.38)continue
 const x=13+side*(1.85+.47*rnd())
 rod([x,-.19,z],[x+rnd()*.21,.05+rnd()*.73,z+.09],.026,pick([0x819037,0xb0a741,0x596e31]))
 }
 for(let i=0;i<=9;i++){
 const x=side*(1.69+i*.96)
 box(brown,x,.48,12.86,.142,1,.142)
 for(let y of [.32,.77])box(0xb88a5d,x+side*.48,y,12.86,.98,.123,.079)
 }
 }
 add("ground",0x438588,13,-.172,0,4,.056,500)
 for(let i=0;i<460;i++)box(pick([0x70a8a1,0x91b7ac,0x376e7a]),11.24+rnd()*3.5,-.144,22-rnd()*44,.08+rnd()*.25,.008,.04)
 for(let i=0;i<95;i++){
 const z=6+rnd()*7,x=(rnd()<.5?-1:1)*(3.3+rnd()*6)
 blooms(x,z,0,6)
 }
 for(let i=0;i<155;i++){
 const a=rnd()*PI*2,r=32+rnd()*42,z=r*cos(a),x=r*sin(a)+(r*sin(a)>27&&Math.abs(z)<10?9:0)
 if(Math.abs(x-13)<4)continue
 rod([x,0,z],[x,4,z],.23,brown);for(let j=0;j<8;j++)leaf(pick([0x58763a,0x64874c,0x849447]),x+1.6*cos(j),3+rnd()*2,z+1.6*sin(j),1.45+rnd(),3+rnd()*3,1.7)
 }
 for(const [x,z] of [[6,-1],[8,-.4],[9,3.63],[5,4],[3,4.24],[-4,6],[-2,-11],[.7,-11],[3.6,-4.5]])blooms(x,z,0,42)
 for(let i=0;i<5100;i++){
 const x=rnd()*33-13,z=rnd()*30-13
 if(Math.hypot(x,z)<5.47||Math.abs(x-13)<2.03||Math.abs(x)<2.7||Math.abs(z-1.6)<1.45&&x>3)continue
 leaf(pick([0x889a37,0x88a344,0xc2ba5b,0x688d33]),x,.055,z,.031,.12+rnd()*.32,.049)
 }
 const herd=farm?buildFarm(scene,farm,{place,pave,blooms,leaf}):null
 const geos={spriet:new T.OctahedronGeometry(1).scale(1,.5,1),ground:new T.BoxGeometry(),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,7),leaf:new T.IcosahedronGeometry(1,0).scale(1,.5,1),stone:new T.BoxGeometry()}
 for(const [k,list] of Object.entries(batch)){
 const m=new T.InstancedMesh(geos[k],new T.MeshStandardMaterial({roughness:.93}),list.length)
 list.forEach(([p,c],i)=>{m.setMatrixAt(i,p);m.setColorAt(i,c)});m.name=k;scene.add(m)
 }
 scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!o.material.transparent&&o.name!=='stone'}})
 const sun=new T.DirectionalLight(0xffe0ac,2.44)
 sun.position.set(28,21,10);sun.target.position.set(12,0,0);scene.add(sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:.1,far:70});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.023
 scene.add(sun,new T.HemisphereLight(0xfff6ed,0xb5ba9c,1.53))
 function pose({x,z,yaw,pitch}){camera.position.set(x,1.56+(Math.abs(z-1.6)<1.34&&Math.abs(x-13)<=2.5?arch(x):.024),z);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld()}
 scene.updateMatrixWorld(true)
 return {scene,camera,pose,herd}
}
