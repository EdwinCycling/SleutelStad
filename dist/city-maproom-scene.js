import {MAP_ROOM} from './city-expedition.js';
import {makeCityDoor} from './city-office-scene.js';

export function addCityMapRoom({T,scene,box,sign,brickMat,loadModel,gl}){
 const {bounds:b,door:d,display:s}=MAP_ROOM, w=b.right-b.left,h=3.1,depth=b.near-b.far,x=(b.left+b.right)/2,z=(b.near+b.far)/2;
 const wall=(wx,wz,a,c)=>box(wx,h/2,wz,a,h,c,brickMat,true);
 wall(b.left,z,.22,depth);wall(x,b.near,w,.23);wall(x,b.far,w,.23);
 const f=d.z-d.width/2,n=d.z+d.width/2;
 wall(d.x,(b.far+f)/2,.23,f-b.far);wall(d.x,(n+b.near)/2,.23,b.near-n);
 box(d.x,2.67,d.z,.23,.86,d.width,brickMat);
 box(x,.034,z,w,.071,depth,'#847861');
 for(let i=0;i<14;i++){
  const px=b.left+(i+.5)*w/14;
  for(let j=0;j<7;j++)box(px,.08,b.far+(j+.5)*depth/7,w/14-.012,.009,depth/7-.014,(i+j)%3===0?'#d2bda0':'#bfa388').castShadow=false;
 }
 box(x,3.10,z,w+.22,.15,depth+.2,'#ac9882');
 for(const dz of [-1.17,1.17]){
  const back=box(x,3.29,z+dz,w+.25,.22,2.49,'#875848');
  loadModel(gl?'bouwdoos/mansarde.glb':'bouwdoos/mansarde-Lite.glb').then(model=>{
   model.position.set(x,3.18,z+dz);model.rotation.y=Math.PI/2;model.scale.set(1.05,.75,1.45);scene.add(model);back.visible=false;
  }).catch(()=>{});
 }
 const plaque=sign('KAARTENHUIS',d.x+.146,2.65,d.z,1.48,.36,'#285d55','#ffefd4');plaque.rotation.y=Math.PI/2;
 for(const wz of [b.far+.69,b.near-.69]){
  box(d.x+.13,1.50,wz,.045,1.20,.94,'#e1cfae');
  for(const dz of [-.23,.23])box(d.x+.158,1.53,wz+dz,.032,1.02,.37,'#688d88');
  box(d.x+.17,.89,wz,.26,.06,1.05,'#c7ad88');
 }
 box(d.x+.29,.038,d.z,.66,.074,1.72,'#b99b78');
 box(s.x,.84,s.z-.25,2.56,.11,.80,'#8e6849',true);
 for(const px of [s.x-1.11,s.x+1.11])box(px,.44,s.z-.25,.12,.87,.61,'#6a5747');
 box(s.x,s.y,s.z-.043,s.w+.15,s.h+.13,.09,'#385754');
 sign('SLEUTELSTAD · AAN HET WATER',s.x,s.y,s.z+.014,s.w,s.h,'#4e7770','#fcf0ce');
 for(let i=0;i<3;i++){
  const sx=b.left+.58+i*.93;
  box(sx,.60,b.near-.41,.74,1.16,.52,'#87674e',true);
  for(let j=0;j<3;j++){
   box(sx,.23+j*.33,b.near-.69,.65,.25,.07,'#b88d66');
   box(sx,.28+j*.33,b.near-.737,.14,.037,.031,'#65583d');
  }
 }
 const lamp=new T.PointLight('#ffe3b7',30,8,2);lamp.position.set(x,2.52,z);scene.add(lamp);
 box(x,2.61,z,.62,.20,.43,'#c4ab80');
 return makeCityDoor({T,scene,box,d,frame:'#355b51',inner:'#618373'});
}
