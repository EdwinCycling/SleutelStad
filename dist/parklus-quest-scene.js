import {addFindModel} from './city-find-models.js';
import {parkProgress,parkVisible} from './parklus-quest.js';

export function mountParkQuest(objects,{T,group,owned,box,mat,sign,obstacles}){
 const mounts=new Map();
 for(const object of objects){
  const root=new T.Group();root.name=object.label;root.position.set(object.x,.065,object.z);
  root.rotation.y=Math.atan2(object.dx,object.dz);group.add(root);
  const piece=(x,y,z,w,h,d,c,host=root)=>box(x,y,z,w,h,d,c,false,host);
  const board=(label,x,y,z,w,h,c)=>{
   const panel=sign(label,x,y,z,w,h,c);panel.rotation.y=Math.PI;root.add(panel);owned.push(panel.geometry,panel.material,panel.material.map);
  };
  if(object.kind==='gate'){
   const half=object.half;
   for(const s of [-1,1]){
    piece(s*half,.53,0,.13,1.04,.15,'#505a51');
    piece(s*half,1.08,0,.17,.10,.175,'#c7af84');
    piece(s*half,.075,0,.27,.15,.28,'#a69b83');
   }
   const leaf=new T.Group();leaf.position.x=-half+.11;root.add(leaf);
   const length=half*2-.22,x=length/2;
   for(const y of [.48,.84])piece(x,y,0,length,.143,.09,object.color,leaf);
   for(const dx of [.16,length-.15])piece(dx,.67,0,.081,.60,.079,'#647267',leaf);
   for(let i=0;i<5;i++){
    const d=.27+i*(length-.54)/4;
    const mark=piece(d,.84,-.055,.16,.141,.02,i%2?'#e7d8b8':'#c78354',leaf);mark.rotation.z=.31;
   }
   piece(length-.12,.66,-.074,.12,.17,.070,'#514c40',leaf);
   mounts.set(object,{leaf});
  }else if(object.kind==='mailbox'){
   piece(0,.14,0,.55,.26,.45,'#6a7764');
   piece(0,.655,0,.47,.77,.39,'#527159');
   piece(0,1.06,0,.54,.10,.44,'#839876');
   piece(0,.86,-.205,.34,.085,.025,'#2d473c');
   piece(0,.57,-.207,.38,.42,.030,'#4e6954');
   piece(.114,.68,-.237,.044,.086,.036,'#c0a376');
   board('POST',0,.982,-.23,.29,.12,'#40564c');
   obstacles.push({x:object.x,z:object.z,radius:.22});
   mounts.set(object,{});
  }else{
   const y=object.kind==='keys'?.33:object.kind==='camera'?.69:.58;
   piece(0,y*.5,0,.37,y,.37,object.kind==='camera'?'#77755f':'#a48c6e');
   piece(0,y-.023,0,.43,.045,.41,'#968570');
   const found=new T.Group();found.position.y=y;found.rotation.y=.26;root.add(found);
   if(object.kind==='camera'){
    // The same small-object geometry convention as the alley kit.
    const geo=new T.CylinderGeometry(.13,.13,.042,24);owned.push(geo);
    const dial=new T.Mesh(geo,mat('#cea777'));found.add(dial);dial.position.y=.024;
    piece(0,.049,0,.072,.020,.183,'#4c635b',found).rotation.y=.53;
    piece(0,.056,-.055,.048,.023,.085,'#bf634d',found).rotation.y=.53;
   }else addFindModel(object.kind,{T,parent:found,box,mat,owned});
   obstacles.push({x:object.x,z:object.z,radius:.17});
   mounts.set(object,{found});
  }
 }
 return {
  sync(progress,school){
   const have=parkProgress(progress);
   for(const [object,{leaf,found}] of mounts){
    if(leaf)leaf.rotation.y=have.includes(object.id)?1.49:0;
    if(found)found.visible=parkVisible(object,progress,school);
   }
  }
 };
}
