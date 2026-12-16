import {printWorkshopMachine} from './factory-machine-model.js';
import {factoryFurnishing,factoryMachines} from './kanaal-industrie.js';
import {woonFinish,woonWindows} from './woonkwaliteit.js';

// Old workshops share structurally useful beams and lamps, not the contents of their shelves.
export function mountFactoryDress(p,{T,group,owned,box,mat,gl}){
 const b=(...a)=>box(...a,false,group);
 if(!gl){
  for(const a of factoryFurnishing(p))b(a.x,.47,a.z,a.width,.88,a.depth,a.main);
  for(const a of factoryMachines(p)){b(a.x,.56,a.z,a.width,1.08,a.depth,a.main);b(a.x,1.11,a.z,a.width*.93,.12,a.depth*.95,a.accent);}
  return;
 }
 const cast=(...a)=>{const o=b(...a);o.castShadow=false;return o;};
 const root=new T.Group();root.name=p.label+' · afwerking';group.add(root);
 const beam='#3e514d',dark='#4c5751',plate='#737d73',brass='#a58c64';
 const pale='#bcaf91',metal=mat(beam);
 const shadowTint=mat('#d7c19a').clone();shadowTint.emissive=new T.Color('#ffdfa2');shadowTint.emissiveIntensity=.20;owned.push(shadowTint);
 const rod=new T.CylinderGeometry(1,1,1,12),ring=new T.TorusGeometry(1,.13,7,18),end=new T.SphereGeometry(1,9,7);
 owned.push(rod,ring,end);
 function along(from,to,r1,c,geometry=rod){
  const A=new T.Vector3(...from),B=new T.Vector3(...to);const d=B.clone().sub(A);
  const m=new T.Mesh(geometry,typeof c==='string'?mat(c):c);m.position.copy(A).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());m.scale.set(r1,d.length(),r1);
  m.receiveShadow=true;root.add(m);return m;
 }
 const orb=(x,y,z,sx,sy,sz,c,g=end)=>{
  const o=new T.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;root.add(o);return o;
 };
 const floor=cast(p.x,.069,p.z,p.width-.34,.004,p.depth-.34,'#afaa99');
 woonFinish(T,mat,floor,'#aaa492','cement');
 // Fine stencilled edge stripes are not used as collision or puzzle markers.
 for(const side of [-1,1]){
  const x=side<0?p.left+.93:p.right-.93;
  const cols=['#9d8760','#a08f6b'];
  for(let i=0;i<Math.floor(p.depth/.54);i++){
   const z=p.front+.50+i*.53;
   if(p.route?.walls.some(w=>Math.abs(w.z-z)<.31))continue;
   cast(x,.078,z,.041,.002,.21,cols[i%2]);
  }
 }
 const ceiling=p.h-.35,leg=p.left+.27,other=p.right-.27;
 for(let z=p.front+1.4;z<p.back-.42;z+=2.30){
  const rafter=cast(p.x,ceiling,z,p.width-.50,.13,.115,beam);
  const base=cast(p.x,ceiling-.46,z,p.width-.49,.09,.095,dark);
  rafter.receiveShadow=base.receiveShadow=true;
  const n=Math.max(4,Math.floor(p.width/1.76)),w=(other-leg)/n;
  for(let i=0;i<n;i++){
   const x=leg+i*w, x2=x+w;
   along([x,ceiling-(i%2?.46:0),z],[x2,ceiling-(i%2?0:.46),z],.024,metal);
  }
  for(const x of [leg,other]){
   cast(x,ceiling-.40,z,.24,.255,.173,plate);
   cast(x,1.66,z,.073,3.18,.107,dark);
   for(const y of [.23,2.50])cast(x,y,z,.117,.091,.156,plate);
  }
 }
 for(const side of [-1,1]){
  const x=side<0?p.left+.30:p.right-.30;
  along([x,2.55,p.front+.35],[x,2.55,p.back-.34],.041,side===1?'#8c765d':beam);
  for(let i=0;i<Math.floor(p.depth/1.35);i++){
   const z=p.front+.65+i*1.35;
   cast(x,2.55,z,.105,.112,.046,plate);
  }
 }
 // The exported panes are opaque from the rear; a matching inner sash takes the black out.
 const sashes=woonWindows(T,group,owned,mat);
 for(const a of p.blocks){
  if(a.name!=='glas')continue;
  const outwardX=Math.sin(a.yaw),outwardZ=Math.cos(a.yaw);
  sashes.windowAt(a.x-outwardX*.012,a.y+1.625,a.z-outwardZ*.012,a.yaw+Math.PI,1.60,1.79,
   {trim:'#b5ad95',frame:p.frame,glass:a.y>0?'#99b1ad':'#829c96',linen:a.y>0?'#b0c1b6':'#9daf9f'});
 }
 sashes.mount();
 // Two local pools of warm light illuminate the book, machinery and brickwork without shadow maps.
 const lights=[];
 for(const z of [p.front+p.depth*.27,p.front+p.depth*.72]){
  const l=new T.PointLight('#ffdeb0',0,7.3,1.6);l.position.set(p.x,2.7,z);root.add(l);lights.push(l);
 }
 const shade=new T.CylinderGeometry(.13,.25,.16,18,1,true);owned.push(shade);
 for(const z of [p.front+p.depth*.27,p.front+p.depth*.72]){
  along([p.x,2.50,z],[p.x,ceiling-.03,z],.017,beam);
  const o=new T.Mesh(shade,mat('#586d65'));o.position.set(p.x,2.47,z);root.add(o);
  orb(p.x,2.394,z,.164,.028,.164,shadowTint);
 }
 for(const d of factoryFurnishing(p)){
  const {x,z,side,theme,main,accent,phase}=d;
  for(const v of [-.224,.224])for(const y of [.12,.87])cast(x,y,z+v,.255,.043,.041,beam);
  for(const v of [-.229,.229])cast(x,.50,z+v,.048,.96,.048,beam);
  cast(x,.475,z,.251,.052,.494,'#966f55');cast(x,.923,z,.251,.061,.49,'#9b795e');
  cast(x,.094,z,.250,.058,.49,'#7c5f47');
  if(['drukinkt','blikken','lamphuizen','aardewerk','garen','papierrollen'].includes(theme)){
   for(const level of [.52,.97])for(let i=0;i<3;i++){
    const zz=z+(i-1)*.142,r=.057+((phase+i)%3)*.008;
    const c=i%2?main:accent;
    if(theme==='papierrollen'||theme==='garen'){
     along([x-side*.094,level+.095,zz],[x+side*.094,level+.095,zz],r,c);
     along([x-side*.105,level+.095,zz],[x+side*.105,level+.095,zz],r*.40,'#85735a');
    }else{
     along([x,level,zz],[x,level+.11+(i%2)*.059,zz],r,c);
     if(theme!=='aardewerk')along([x,level+.114+(i%2)*.059,zz],[x,level+.136+(i%2)*.059,zz],r*.96,brass);
     if(theme==='lamphuizen')orb(x,level+.173,zz,r*.7,.056,r*.7,shadowTint);
    }
   }
  }else if(['velgen','wijzerplaten'].includes(theme)){
   for(const y of [.66,1.07])for(const dz of [-.105,.105]){
    const object=orb(x,y,z+dz,.09,.09,.066,theme==='velgen'?plate:accent,ring);object.rotation.y=Math.PI/2;
    if(theme==='wijzerplaten'){
     const inX=x-side*.029;
     along([inX,y,z+dz],[inX,y+.057,z+dz-.027],.008,beam);
    }else for(let j=0;j<4;j++)along([x,y,z+dz],[x,y+Math.sin(j*Math.PI/2)*.077,z+dz+Math.cos(j*Math.PI/2)*.077],.008,plate);
   }
  }else if(theme==='radiokasten'){
   for(const y of [.586,1.04]){
    cast(x,y,z,.185,.126,.42,main);
    cast(x-side*.103,y+.013,z-.043,.014,.052,.17,'#d4c68e');
    for(let i=0;i<4;i++)orb(x-side*.105,y-.022,z+i*.049-.036,.018,.02,.02,i%2?brass:plate);
   }
  }else{
   for(let i=0;i<6;i++)cast(x,.53+i*.036,z,.194,.028,.44-(i%3)*.048,i%2?main:accent);
  }
 }
 for(const side of [-1,1]){
  const j=p.doorX+side*.875,at=p.front-.23;
  const pilaster=cast(j,1.24,at,.13,2.36,.118,p.frame);
  woonFinish(T,mat,pilaster,p.frame,'cement');
  for(const y of [.26,1.72,2.31])orb(j,y,at-.063,.022,.021,.022,brass);
  const shade=cast(j+side*.21,2.47,at-.05,.157,.15,.18,beam);
  shade.receiveShadow=true;cast(j+side*.21,2.39,at-.066,.12,.021,.13,shadowTint);
 }
 for(const a of factoryMachines(p))printWorkshopMachine(a,{cast,orb,along,ring,shadowTint,finish:(o,c,k)=>woonFinish(T,mat,o,c,k)});
 // Zinc rainwater goods and large arched entry braces distinguish the hall at street level.
 const entryZ=p.front-.42;
 for(const side of [-1,1]){
  const x=p.doorX+side*.96,lip=mat(p.frame);
  along([x,2.25,entryZ],[x+side*.12,2.53,entryZ-.35],.029,beam);
  along([x+side*.12,2.53,entryZ-.35],[x+side*.12,2.55,entryZ-.38],.032,brass);
  const lampHousing=new T.Mesh(shade,lip);lampHousing.position.set(x+side*.12,2.49,entryZ-.38);root.add(lampHousing);
  orb(x+side*.12,2.407,entryZ-.38,.130,.018,.130,shadowTint);
  const pipeX=(side===1?p.right:p.left)-side*.18;
  along([pipeX,.19,entryZ],[pipeX,p.h+.01,entryZ],.057,'#75817c');
  for(let y=.41;y<p.h;y+=1.02)cast(pipeX,y,entryZ,.142,.046,.128,dark);
  along([pipeX,.19,entryZ],[pipeX-side*.102,.083,entryZ-.11],.059,beam);
 }
 along([p.left+.14,p.h-.022,entryZ],[p.right-.14,p.h-.022,entryZ],.051,'#6f7a73');
 for(let i=1;i<Math.floor(p.width/.70);i++){
  const x=p.left+i*.70;
  cast(x,p.h-.07,entryZ,.032,.114,.130,beam);
 }
 const sillZ=p.front-.35;
 for(let i=0;i<11;i++)cast(p.doorX+(i-5)*.136,.069,sillZ,.077,.008,.38,i%2?'#55554c':'#6d6a5a');
 const y=p.yard;
 if(y){
  const x=y.x+y.side*.79,z=y.z+.34;
  for(const s of [-1,1]){
   cast(x+s*.29,.051,z,.071,.085,.418,'#725844');
   cast(x,.09,z+s*.181,.716,.044,.048,'#aa8b65');
  }
  for(const s of [-1,1])orb(x+s*.287,.124,z+.192,.015,.013,.017,brass);
  if(y.prop==='pot'||y.prop==='spool'||y.prop==='rol'){
   for(let i=0;i<3;i++)cast(x+(i-1)*.201,.13,z-.184,.094,.035,.012,pale);
  }
 }
 const lintel=cast(p.doorX,2.445,p.front-.31,2.09,.122,.18,'#ae9b7f');
 woonFinish(T,mat,lintel,'#ae9b7f','flagstone');
 return {animate(x,z){const inside=x>p.left-.8&&x<p.right+.8&&z>p.front-1.6&&z<p.back+.8;
  lights.forEach((l,i)=>{l.intensity=inside?(i?8:9.5):0;l.visible=inside;});
 }};
}
