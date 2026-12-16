import {modernHouseDesign} from './modern-house-kit.js';
import {mountWoonNature,woonFinish} from './woonkwaliteit.js';
import {addFindModel} from './city-find-models.js';
import {WATERLINT_FINDS,WATERLINT_CHEST,waterlintTargets} from './waterlint-hunt.js';
import {bouwdoos} from './bouwdoos-manifest.js';
import {plantPatches} from './stadsnatuur.js';

export function mountWaterlint(p,{T,group,owned,box,sign,loadModel,gl,obstacles,mat,reduced}){
 const b=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,false,group);
 const board=(label,x,y,z,w,h,yaw=0,c='#355e56')=>{
  const plaque=sign(label,x,y,z,w,h,c);plaque.rotation.y=yaw;group.add(plaque);owned.push(plaque.geometry,plaque.material,plaque.material.map);
 };
 const post=(x,z)=>{b(x,.64,z,.075,1.28,.075,'#455953');obstacles.push({x,z,radius:.09});};
 for(const [j,bridge] of p.bridges.entries()){
  const {x,z,half,length}=bridge,rail=j?'#3b5055':'#785a42',width=half*2;
  for(const s of [-1,1]){
   const edge=x+s*(half-.04);
   for(const dz of [-1.36,-.71,0,.71,1.36])b(edge,.39,z+dz,.078,.66,.095,rail);
   b(edge,.72,z,.086,.07,2.88,rail);
   b(edge,.37,z,.056,.055,2.83,rail);
   // Solid abutments and the slightly projecting coping are visible from the quay.
   b(x,.056,z+s*1.72,width+.16,.094,.30,'#9b8c76');
  }
  for(let dz=-1.52;dz<1.6;dz+=.20)b(x,.079,z+dz,width-.13,.014,.028,j?'#8f9289':'#6e563f').castShadow=false;
 }
 const [a,c]=p.joins;
 for(const [x,z] of [[a[0]+1.04,a[1]+1.8],[c[0]-1.12,c[1]+1.8]]){
  post(x,z);board('WATERLINT',x,1.43,z-.04,1.34,.26,Math.PI);
 }
 const {x,z}=p.station;
 for(const s of [-1,1])post(x+s*.50,z+.70);
 b(x,1.145,z+.70,1.23,.58,.13,'#685742');
 board('WATERLINT · WIJKBORD',x,1.24,z+.616,1.10,.32,Math.PI,'#375f57');
 b(x,1.49,z+.69,1.44,.105,.34,'#564a3f');
 // One bench faces the water. Three lamps give the bridge approaches vertical landmarks.
 for(const [id,u,v,yaw,radius] of [['bank',-31,10.05,Math.PI,.75],['lantaarn',-20.95,3.38,0,.17],
   ['lantaarn',-34.42,12.52,0,.17],['plantenbak',-24.65,13.07,0,.50]]){
  const m=bouwdoos.modules[id];
  loadModel('bouwdoos/'+(gl?m.glb:m.lite)).then(model=>{
   if(!group.parent)return;
   model.position.set(u,.06,v);model.rotation.y=yaw;group.add(model);obstacles.push({x:u,z:v,radius});
  }).catch(()=>{});
 }
 if(gl){
  // Instance the two quays and the woonstraat in one batch; the mesh is only a surface finish.
  const stamps=[];
  for(const r of p.roads.slice(2)){
   let count=0,carry=.13;
   for(let i=1;i<r.points.length;i++){
    const [x0,z0]=r.points[i-1],[x1,z1]=r.points[i],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
    if(len<.0001)continue;
    for(;carry<len;carry+=.233){
     const x=x0+dx*carry/len,z=z0+dz*carry/len;
     for(let c=-2;c<=2;c++){
      const n=c*.292+(count%2?.089:-.049);
      stamps.push({x:x-n*dz/len,z:z+n*dx/len,yaw:Math.atan2(-dz,dx),shade:(count*7+c*3+12)%5});
     }
     count++;
    }
    carry-=len;
   }
  }
  const clay=new T.BoxGeometry(.278,.008,.221),finish=new T.MeshStandardMaterial({roughness:.89}),tiles=new T.InstancedMesh(clay,finish,stamps.length);
  const object=new T.Object3D(),color=new T.Color(),tones=['#b0927b','#b3967d','#af8d76','#b99b80','#a98974'];
  for(const [i,tile] of stamps.entries()){
   object.position.set(tile.x,.064,tile.z);object.rotation.y=tile.yaw+Math.PI/2;object.updateMatrix();tiles.setMatrixAt(i,object.matrix);
   tiles.setColorAt(i,color.set(tones[tile.shade]));
  }
  tiles.computeBoundingSphere();tiles.receiveShadow=true;group.add(tiles);owned.push(clay,finish,tiles);
 }
 const plantBase=group.userData.garden?.length??0;
 const plants=p.greens.flatMap(({x,z,kind},i)=>kind==='riet'?
  Array.from({length:3},(_,j)=>({id:'gras',x:x+j*.22,y:.047,z:z+(j%2)*.14,s:1.75-(j%2)*.49,angle:i*.3,seed:i*71+j*21})):
  [{id:'linde',x,z,y:.036,s:kind==='wilg'?1.09:.78,angle:0,seed:i*7919}]);
 for(const h of p.parcels)for(const d of [-1,1])for(let n=0;n<3;n++)plants.push({id:n%2?'salie':'margriet',x:h.x+d*.67+n*.11,z:h.z+h.facing*(2.18+n*.22),y:.047,s:.91,angle:n,seed:n*81+h.facade*19});
 plantPatches(group,plants,gl);
 const nature=[];
 const getTree=green=>plants.findIndex(n=>n.id==='linde'&&n.x===green.x&&n.z===green.z);
 for(const [i,g] of p.greens.entries()){
  if(g.kind==='riet'){
   if(i%2===0){
    nature.push({x:g.x+.28,z:g.z,y:.04,scale:.90,angle:i*.75,asset:'berm'});
    plantPatches(group,[{id:i%4===0?'mus':'atalanta',x:g.x+.12,z:g.z-.28,y:.055,s:.95,angle:i*.45,seed:i*189}],gl);
   }
  }else nature.push({x:g.x,z:g.z,y:.045,scale:g.kind==='wilg'?.70:.58,angle:i*1.1,asset:i===2?'plataan-herfst':'plataan',proxy:group.userData.garden?.[plantBase+getTree(g)]});
 }
 for(const [i,house] of p.parcels.entries()){
  const {x,z,facing}=house,style=['#736d59','#7d7462','#8a7966'][i%3],front=z+facing*1.58;
  for(const s of [-1,1]){
   const u=x+s*.75,v=front+facing*1.07;
   if(gl){
    const d=modernHouseDesign(house),doorX=x+facing*d.mirror*d.width*.32;
    if(Math.abs(u-doorX)<.79)continue;
    const bed=b(u,.056,v,.59,.050,1.12,style);bed.castShadow=false;woonFinish(T,mat,bed,style,'ground');
    for(const side of [-1,1])b(u+side*.299,.059,v,.042,.063,1.13,'#938a7a').castShadow=false;
    nature.push({x:u,z:v,y:.076,scale:.86,angle:i*.52+s,asset:(i+s)%3===0?'berm':'lavendel'});
   }
  }
  const model=modernHouseDesign(house),doorX=x+facing*model.mirror*model.width*.32;
  if(gl)for(let k=0;k<4;k++){
   const step=b(doorX,.058,front+facing*(.16+.38*k),.70,.037,.365,k%2?'#b4ae9e':'#c3baaa');
   woonFinish(T,mat,step,k%2?'#b4ae9e':'#c3baaa','flagstone');step.castShadow=false;
  }
 }
 const living=mountWoonNature(group,nature,{T,loadModel,gl,reduced});
 const rippleMaterial=new T.MeshBasicMaterial({color:'#bbd2bd',transparent:true,opacity:gl?.12:.26,depthWrite:false}),geo=new T.PlaneGeometry(1,1);
 owned.push(rippleMaterial,geo);
 const ripples=p.river.filter(([x],i)=>i>0&&i%2===0&&p.bridges.every(d=>Math.abs(x-d.x)>1.65)).flatMap(([x,z],i)=>[0,1].map(j=>{
  const m=new T.Mesh(geo,rippleMaterial);m.rotation.x=-Math.PI/2;group.add(m);return {m,x,z:z+j*.54-.28,i:i*2+j};
 }));
 const objects=new Map();
 for(const [i,f] of WATERLINT_FINDS.entries()){
  const root=new T.Group();root.position.set(f.x,f.y,f.z);root.rotation.y=i*.69+.22;group.add(root);
  addFindModel(f.type,{T,parent:root,box,mat,owned});objects.set(f.id,root);
  b(f.x,f.y*.5,f.z,.35,f.y,.33,i%2?'#917358':'#a39780');
  b(f.x,f.y-.026,f.z,.43,.042,.40,i%2?'#a18060':'#bdad91');
  obstacles.push({x:f.x,z:f.z,radius:.20});
 }
 const casket=WATERLINT_CHEST,coffer=new T.Group(),lid=new T.Group();
 coffer.position.set(casket.x,.06,casket.z);group.add(coffer);
 const part=(x,y,z,w,h,d,c,host=coffer)=>box(x,y,z,w,h,d,c,false,host);
 part(0,.176,0,.70,.34,.45,'#634934');
 for(let i=0;i<4;i++)part(0,.08+i*.073,-.23,.675,.060,.019,i%2?'#997952':'#8c6846');
 for(const x of [-.238,.238]){
  part(x,.176,-.245,.042,.31,.023,'#4b5651');
  for(const y of [.08,.255])part(x,y,-.261,.028,.028,.022,'#b4a176');
 }
 part(0,.22,-.254,.088,.089,.023,'#d0aa60');part(0,.22,-.269,.019,.049,.012,'#42362d');
 lid.position.set(0,.35,.23);coffer.add(lid);
 part(0,.035,-.23,.76,.074,.50,'#ab865c',lid);
 for(const x of [-.23,.23])part(x,.077,-.23,.043,.021,.49,'#55615a',lid);
 obstacles.push({x:casket.x,z:casket.z,radius:.33});
 return {
 sync(state,school,play){
  const shown=waterlintTargets(state,school);
  for(const [id,root] of objects)root.visible=shown.some(f=>f.id===id);
  coffer.visible=true;lid.rotation.x=(school?play?.waterlintChest:state?.waterlint?.includes(casket.id))?1.10:0;
 },
 animate(t,playerX,playerZ){living.animate(playerX,playerZ,t);for(const {m,x,z,i} of ripples){
  m.position.set(x+Math.sin(t*.72+i)*.37,.022,z+Math.cos(t+i)*.12);m.scale.set(.30+(i%3)*.10+Math.sin(t+i)*.14,.026,1);
 }}};
}
