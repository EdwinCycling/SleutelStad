import {bouwdoos} from './bouwdoos-manifest.js';
import {plantPatches} from './stadsnatuur.js';

export function mountParklus(p,{T,group,owned,box,sign,loadModel,gl,obstacles}){
 const b=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,false,group);
 plantPatches(group,p.plants,gl);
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
   const wall=b(x,1.43,z+2.50,4.76,2.86,2.85,id==='school'?'#af8f72':'#a3745f');
   b(x,2.91,z+2.50,4.91,.16,2.96,'#526864');
   const kit=bouwdoos.modules.pui;
   for(const lane of [-1,1])loadModel('bouwdoos/'+kit.lite).then(model=>{
    if(!group.parent)return;
    model.scale.y=.886;model.position.set(x+lane*1.19,.02,z+1.08);model.rotation.y=Math.PI;group.add(model);wall.receiveShadow=true;
   }).catch(()=>{});
  }
 }
}
