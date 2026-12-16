import {canalCanWalk} from './canal-layout.js';
import {mountWoonNature,woonFinish,woonWindows} from './woonkwaliteit.js';
import {bouwdoos} from './bouwdoos-manifest.js';
import {plantPatches} from './stadsnatuur.js';

export function mountParklus(p,{T,group,owned,box,sign,loadModel,gl,obstacles,mat,reduced}){
 const b=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,false,group);
 const offset=group.userData.garden?.length??0;
 plantPatches(group,p.plants,gl);
 const nature=[];
 for(const [i,n] of p.plants.entries()){
  const proxy=group.userData.garden?.[offset+i];
  if(n.id==='linde')nature.push({x:n.x,z:n.z,y:n.y,scale:.71+(n.seed%6)*.035,angle:n.angle,asset:n.seed%3===0?'plataan-herfst':'plataan',proxy});
  else if(gl&&((n.id==='margriet'&&i%2===0)||(n.id==='gras'&&i%7===0)))nature.push({x:n.x,z:n.z,y:n.y,scale:.95+(i%3)*.10,angle:n.angle,asset:'berm'});
 }
 const leaves=[],flowers=[],windows=woonWindows(T,group,owned,mat);
 // These are decoration pockets on the estate, never across a walking ribbon.
 // Reuse vegetation markers for scale/orientation, and plant only outside door approaches.
 const nearBuilding=(x,z)=>p.parcels.some(h=>Math.abs(h.x-x)<h.parcelWidth*.50+1.00&&Math.abs(h.z-z)<h.parcelDepth*.50+.94);
 const free=(x,z,r)=>[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.71,r*.71],[-r*.71,r*.71],[r*.71,-r*.71],[-r*.71,-r*.71]].every(([u,v])=>!canalCanWalk(x+u,z+v));
 const inPoly=(x,z,pts)=>{let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[c,d]=pts[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;}return hit;};
 const land=p.surfaces.filter(s=>s.kind==='parkgras');
 const water=p.surfaces.filter(s=>s.kind==='parkwater');
 const onLand=(x,z)=>land.some(s=>inPoly(x,z,s.points))&& !water.some(s=>inPoly(x,z,s.points));
 if(gl){
  const nearPark=p.marks.find(([key])=>key==='park')?.[1];
  if(nearPark)for(const [i,[dx,dz]] of [[-2.7,-2.8],[2.5,-2.5],[3.6,2.4],[-4.7,1.9],[-6.2,-4.3],[6.8,-1.7]].entries()){
   const x=nearPark[0]+dx,z=nearPark[1]+dz;
   if(!onLand(x,z)||nearBuilding(x,z)||!free(x,z,1.36))continue;
   const v={x,z,y:.036,scale:i%3===0?.81:.70,angle:i*.82,asset:i===2?'plataan-herfst':'plataan'};
   nature.push(v);leaves.push(v);
   for(const a of [-1,1])nature.push({x:x+a*.62,z:z-.26*a,y:.04,scale:.98,angle:i+a,asset:'berm'});
  }
  const anchors=p.plants.filter(n=>n.id==='gras'||n.id==='margriet');
  const existingTrees=p.plants.filter(n=>n.id==='linde');
  for(const [i,n] of anchors.entries()){
   if(i%4!==1)continue;
   const x=n.x+.66*Math.cos(i*2.39),z=n.z+.66*Math.sin(i*2.39);
   if(!onLand(x,z)||nearBuilding(x,z)||!free(x,z,1.43)||
    [...existingTrees,...leaves].some(t=>Math.hypot(t.x-x,t.z-z)<4.2))continue;
   const v={x,z,y:.029,scale:.58+(i%6)*.035,angle:i*.72,asset:i%3===0?'plataan-herfst':'plataan'};
   nature.push(v);leaves.push(v);
   flowers.push({id:'margriet',x:x+.6,z:z+.17,y:.045,s:.9,angle:i*.7,seed:i*515});
   if(leaves.length>=8)break;
  }
  for(const [n,h] of p.parcels.entries()){
   if(n%2!==0)continue;
   const x=h.x+h.parcelWidth*.24,z=h.z+h.facing*(h.parcelDepth*.50+.63);
   if(!free(x,z,.55)||!onLand(x,z)||p.parcels.some(q=>q!==h&&Math.abs(q.x-x)<q.parcelWidth*.5+.48&&Math.abs(q.z-z)<q.parcelDepth*.5+.45))continue;
   const bed=b(x,.044,z,.62,.045,.58,'#6d6551');bed.castShadow=false;
   woonFinish(T,mat,bed,'#6d6551','ground');
   for(const a of [-1,1])b(x+a*.343,.060,z,.075,.069,.65,'#a2977b').castShadow=false;
   nature.push({x,z,y:.057,scale:.77,angle:n*1.1,asset:n%4?'berm':'lavendel'});
  }
  plantPatches(group,flowers,gl);
 }
 const living=mountWoonNature(group,nature,{T,loadModel,gl,reduced});
 const plaque=(title,x,z)=>{
  const panel=sign(title,x,1.30,z-.05,1.65,.35,'#406552');panel.rotation.y=Math.PI;
  group.add(panel);owned.push(panel.geometry,panel.material,panel.material.map);
  b(x,.6,z,.062,1.20,.067,'#465844');obstacles.push({x,z,radius:.085});
 };
 for(const [id,[x,z]] of p.marks){
  if(id==='park')continue;
  if(id==='sign'){
   plaque('PARKLUS',x,z+.66);
   const item=bouwdoos.modules.bank;
   loadModel('bouwdoos/'+item.lite).then(model=>{
    if(!group.parent)return;model.position.set(x-1.42,.065,z+1.38);group.add(model);
    obstacles.push({x:x-1.42,z:z+1.38,radius:.78});
   }).catch(()=>{});
  }else if(id==='play'){
   plaque('SPEELTUIN',x,z);
   // The court is a landmark, not a blocking gate across the waterside path.
   b(x-1.6,.035,z+1.0,2.4,.05,1.9,'#b8a57e').castShadow=false;
   for(const dx of [-.65,.65])for(const dz of [-.32,.32]){
    const leg=b(x-1.6+dx,.65,z+1+dz,.086,1.27,.086,'#8e795b');leg.rotation.x=dz*.60;
   }
   b(x-1.6,1.30,z+1,1.49,.082,.08,'#9b7952');
   for(const dx of [-.18,.18])b(x-1.6+dx,.89,z+1,.023,.82,.023,'#4e6258');
   b(x-1.6,.46,z+1,.54,.055,.23,'#896349');obstacles.push({x:x-1.6,z:z+1,radius:.72});
  }else{
   const title=id==='school'?'SCHOOLPLEIN':'PARKHUIS';
   plaque(title,x,z);
   // A compact public building uses the same facade and roof kit as the street.
   const facade=id==='school'?'#af8f72':'#a3745f';
   const wall=b(x,1.43,z+2.50,4.76,2.86,2.85,facade);
   if(gl){
    woonFinish(T,mat,wall,facade,'baksteen');
    const palette={trim:'#c6b59b',frame:id==='school'?'#ddd1b8':'#4c645a',glass:'#788e8b',linen:'#c2b9a2'};
    for(const side of [-1,1])for(const offset of [-.67,.66]){
     windows.windowAt(x+side*2.39,1.52,z+2.50+offset,side*Math.PI/2,.67,1.12,palette);
     windows.windowAt(x+side*(offset+1.00),1.52,z+3.94,0,.68,1.12,palette);
    }
    const skirt=b(x,.18,z+2.50,4.82,.33,2.92,'#87796a');woonFinish(T,mat,skirt,'#87796a','flagstone');
    b(x,2.77,z+2.50,4.85,.115,2.92,'#c6b59b').castShadow=false;
   }
   b(x,2.91,z+2.50,4.91,.16,2.96,'#526864');
   const kit=bouwdoos.modules.pui;
   for(const lane of [-1,1])loadModel('bouwdoos/'+kit.lite).then(model=>{
    if(!group.parent)return;
    model.scale.y=.886;model.position.set(x+lane*1.19,.02,z+1.08);model.rotation.y=Math.PI;group.add(model);wall.receiveShadow=true;
   }).catch(()=>{});
  }
 }
 windows.mount();
 return living;
}
