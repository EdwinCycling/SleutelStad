import {HOUSE} from './city-addresses.js';
import {makeCityDoor} from './city-office-scene.js';

export function addCityHouse({T,scene,box,sign,brickMat,loadModel,gl}){
 const {bounds:b,door:d,display:s}=HOUSE, cx=(b.left+b.right)/2,cz=(b.near+b.far)/2;
 const a=b.right-b.left,c=b.near-b.far;
 box(cx,.024,cz,a,.064,c,'#8e775c');
 for(let i=0;i<16;i++){
  const z=b.far+.15+i*.286;
  for(let j=0;j<3;j++){
   const x=b.left+.31+j*1.95+(i%2?.38:0);
   const l=Math.max(b.left+.06,x-.96),r=Math.min(b.right-.085,x+.96);
   box((l+r)/2,.057,z,r-l,.011,.274,['#b39473','#c4a689','#c7aa86','#d2b798'][(i*7+j)%4]).castShadow=false;
  }
 }
 const h=2.85, left=d.z-d.width/2,right=d.z+d.width/2;
 const wall=(x,z,a,c)=>box(x,h/2,z,a,h,c,brickMat,true);
 wall(b.left,cz,.22,c);wall(cx,b.near,a,.18);wall(cx,b.far,a,.18);
 wall(d.x,(b.far+left)/2,.21,left-b.far);wall(d.x,(right+b.near)/2,.21,b.near-right);
 box(d.x,2.60,d.z,.21,.51,d.width,brickMat);
 box(d.x+.07,2.34,d.z,.3,.11,d.width+.25,'#ddd1b8');
 for(const z of [left,right])box(d.x,1.12,z,.235,2.24,.088,'#736253');
 box(cx,2.83,cz,a+.27,.14,c+.20,'#b3a68e');
 for(const dz of [-1.12,1.12]){
  loadModel(gl?'bouwdoos/dakpannen.glb':'bouwdoos/dakpannen-Lite.glb').then(model=>{
   model.position.set(cx,2.88,cz+dz);model.rotation.y=Math.PI/2;model.scale.set(.93,.65,1.03);scene.add(model);
  }).catch(()=>{box(cx,2.91,cz+dz,a+.26,.12,2.26,'#a5654f');});
 }
 const plaque=sign('LINDEHUIS',d.x+.146,2.58,d.z,1.35,.32,'#597660');plaque.rotation.y=Math.PI/2;
 for(const z of [-20.72,-23.77]){
  box(d.x+.121,1.53,z,.041,1.22,1.02,'#ded1b4');
  for(const dz of [-.224,.224])box(d.x+.15,1.54,z+dz,.032,1.02,.405,'#90a39b');
  box(d.x+.18,.882,z,.24,.055,1.16,'#c6b59b');
 }
 for(let j=0;j<5;j++)box(d.x+.33+j*.28,.039,d.z, .274,.077,d.width+.20,j%2?'#bfa588':'#c6b294');
 const leaf=makeCityDoor({T,scene,box,d,frame:'#6b5945',inner:'#857357'});
 // Furniture and the tablet stand leave an unobstructed route from the door.
 const tx=s.x,tz=-23.80;
 box(tx,.771,tz,1.65,.095,1.06,'#9b7955',true);
 for(const x of [tx-.69,tx+.69])for(const z of [tz-.39,tz+.39])box(x,.385,z,.057,.77,.067,'#695440');
 box(tx,1.054,s.z-.027,.488,.328,.04,'#273b3e');
 box(tx,.874,s.z-.066,.16,.149,.12,'#586757');
 sign('BUURTBERICHT',s.x,s.y,s.z+.002,s.w,s.h,'#4e696b','#edf0db');
 box(tx+.54,.849,-23.71,.19,.035,.23,'#d7c09c');
 box(tx+.54,.879,-23.71,.165,.027,.207,'#6f827a');
 box(tx-.51,.873,-23.87,.10,.08,.105,'#b67859');
 // The sitting side has a deep sofa, separate cushions, rug and low cabinet.
 box(-9.85,.441,-21.40,1.56,.63,.88,'#657c79',true);
 box(-9.85,.78,-21.80,1.57,.57,.17,'#7d9390');
 for(const x of [-10.49,-9.21])box(x,.61,-21.38,.22,.33,.79,'#738e89');
 for(const x of [-10.16,-9.54]){
  box(x,.71,-21.42,.51,.133,.62,'#9aada2');
  box(x,.93,-21.67,.50,.40,.19,'#9cac9d');
 }
 box(-9.20,.068,-22.44,2.43,.017,1.70,'#9b8d75').castShadow=false;
 box(-9.20,.079,-22.44,2.30,.009,1.56,'#b4a688').castShadow=false;
 const shelfId=gl?'leeshof/kast.glb':'leeshof/kast-Lite.glb';
 const shelf=box(-10.56,.63,-23.52,.62,1.23,.83,'#847861',true);
 loadModel(shelfId).then(model=>{
  const bounds=new T.Box3().setFromObject(model),extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  model.scale.set(.86/extent.x,1.33/extent.y,.57/extent.z);
  const unit=new T.Group();model.position.set(-center.x*model.scale.x,-bounds.min.y*model.scale.y,-center.z*model.scale.z);
  unit.add(model);unit.position.set(-10.56,.06,-23.52);unit.rotation.y=Math.PI/2;scene.add(unit);shelf.visible=false;
 }).catch(()=>{});
 const art=sign('THUIS AAN DE LINDE',-8.77,1.93,-24.60,1.17,.29,'#704f42','#f4e3c9');art.castShadow=false;
 const fill=new T.PointLight('#ffe3b7',25,8,2);fill.position.set(-8.34,2.48,-22.35);scene.add(fill);
 box(-8.34,2.61,-22.35,.09,.43,.09,'#93896d');
 box(-8.34,2.38,-22.35,.44,.17,.42,'#e1c798');
 return leaf;
}
