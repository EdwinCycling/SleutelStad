import {nativePiece} from './props.js';
import {plantPatches,animate} from './stadsnatuur.js';
import {COMO_SHORE_PLANTS,COMO_DUCKS,duckPose} from './como-nature-data.js';
import {COMO_LAKE_Y} from './como-layout.js';
function positionMallard({d,bird,neck,rings,model},time){
   const p=duckPose(d,time);bird.position.set(p.x,p.y,p.z);bird.rotation.y=p.yaw;
   bird.rotation.z=.028*Math.sin(time*3+d.phase);neck.rotation.x=(model?.20:.66)*p.peck+.051*Math.sin(time*2.7+d.phase);
   neck.rotation.y=(model?.145:.08)*Math.sin(time*1.15+d.phase*3);
   rings.forEach((sides,i)=>{
    const trail=duckPose(d,time-(i+1)*.52),a=trail.yaw;
    sides.forEach((m,j)=>{
     const side=j?1:-1,q=.15+(i+1)*.103;
     m.position.set(trail.x-Math.sin(a)*.23+Math.cos(a)*q*side,COMO_LAKE_Y+.010,trail.z-Math.cos(a)*.23-Math.sin(a)*q*side);
     m.rotation.z=-a+side*.36;
    });
   });
  }
export function mountComoNature(T,parent,webgl){
 const grove=new T.Group();parent.add(grove);plantPatches(grove,COMO_SHORE_PLANTS,webgl);
 const extraPlantJobs=[],movingPlants=[];
 if(webgl){
  const put=(path,{x,y,z,scale,yaw,patch,phase})=>extraPlantJobs.push(nativePiece('como/Oeverplanten/como.'+path+'.glb').then(model=>{
   const pivot=new T.Group();pivot.position.set(x,y,z);pivot.rotation.y=yaw;pivot.scale.setScalar(scale);
   model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
   pivot.userData.comoShoreAsset=path;pivot.add(model);grove.add(pivot);movingPlants.push({pivot,phase,patch});return true;
  }).catch(()=>false));
  for(const [i,p] of COMO_SHORE_PLANTS.entries()){
   if(p.id==='riet'&&i%3===0)put('tifa',{...p,scale:p.s*.76,yaw:p.angle,phase:i,patch:grove.userData.garden[i]});
   if(p.id==='wilg')for(let k=0;k<3;k++){
    const a=2.399*k+i*.64;
    put('salice',{x:p.x+.50*Math.cos(a),y:p.y+(2.57+k*.26)*p.s,z:p.z+.55*Math.sin(a),scale:.86*p.s,yaw:-a,phase:k+i});
   }
  }
 }
 const globe=new T.SphereGeometry(1,14,9),disc=new T.CircleGeometry(1,14),mats=new Map();
 function material(color){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.7}));
  return mats.get(color);
 }
 function oval(root,c,x,y,z,rx,ry,rz,rot=0){
  const mesh=new T.Mesh(globe,material(c));mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);mesh.rotation.x=rot;root.add(mesh);return mesh;
 }
 for(const [x,z,n] of [[-9.16,64.12,8],[-6.9,64.15,7],[5.3,64.28,10],[9.69,64.33,5]]){
  const stones=new T.Group();stones.position.set(x,COMO_LAKE_Y,z);parent.add(stones);
  for(let i=0;i<n;i++){
   const k=i/(n-1)-.5,sz=.09+.14*Math.abs(Math.sin(i*3.1+x));
   oval(stones,['#7b8574','#a29b84','#8c8c79'][i%3],k*1.14,.02,Math.cos(i*1.9)*.13,sz,.08+i%3*.033,sz*.67,.11*Math.sin(i));
  }
 }
 const birdsReady=[];
 const mallards=COMO_DUCKS.map(d=>{
  const bird=new T.Group(),proxy=new T.Group();bird.add(proxy);proxy.scale.setScalar(d.size);
  const c=d.drake?['#a6a59a','#643a2c','#205a49','#bc9e3b']:['#876b49','#7c6141','#9d8159','#a47838'];
  oval(proxy,c[0],0,.055,-.025,.16,.13,.299);
  oval(proxy,c[1],0,.074,.15,.137,.122,.182);
  oval(proxy,d.drake?'#4b483f':'#593f25',0,.1,-.265,.088,.048,.133,.28);
  for(const side of [-1,1]){
   oval(proxy,d.drake?'#787971':'#58412d',side*.083,.119,-.09,.088,.072,.239,-.12);
   oval(proxy,'#f3edda',side*.145,.111,-.121,.029,.045,.099,-.22);
   oval(proxy,d.drake?'#2d4d82':'#414f64',side*.157,.115,-.119,.022,.032,.072,-.20);
   for(let j=0;j<4;j++)oval(proxy,d.drake?'#929385':'#b29872',side*(.099+j*.015),.165-j*.013,-.089-j*.027,.019,.013,.126,-.08);
  }
  const neck=new T.Group();neck.position.set(0,.122,.168);proxy.add(neck);
  oval(neck,c[2],0,.057,.024,.064,.114,.071,-.22);
  if(d.drake)oval(neck,'#e7e2cd',0,.045,.025,.067,.017,.068);
  oval(neck,c[2],0,.15,.052,.086,.084,.103,.08);
  oval(neck,c[3],0,.13,.16,.055,.032,.084,-.12);
  oval(neck,d.drake?'#6c6d33':'#6d4e2d',0,.119,.201,.039,.022,.041,-.12);
  for(const side of [-1,1]){
   oval(neck,'#151c1a',side*.073,.174,.098,.017,.016,.017);
   oval(neck,'#d7c8a9',side*.084,.179,.104,.005,.005,.005);
  }
  const rings=Array.from({length:5},(_,i)=>[-1,1].map(side=>{
   const mesh=new T.Mesh(disc,new T.MeshBasicMaterial({color:'#d2e7dc',transparent:true,opacity:.27-i*.035,depthWrite:false,side:T.DoubleSide}));
   mesh.rotation.x=-Math.PI/2;mesh.scale.set(.12+i*.031,.028,.03);return mesh;
  }));
  const item={d,bird,neck,rings,model:false};
  positionMallard(item,0);parent.add(bird);
  for(const sides of rings)for(const mesh of sides)parent.add(mesh);
  if(webgl){
   const variant=d.id==='jonge-eend'?'jong':d.id;
   birdsReady.push(nativePiece('como/Fauna/como.'+variant+'.glb').then(model=>{
    const head=model.getObjectByName('Head');
    if(!head)throw Error('Geen kopdraaipunt op '+variant);
    const pivot=new T.Group();pivot.position.copy(head.position);
    head.parent.add(pivot);pivot.add(head);head.position.set(0,0,0);
    model.position.y=-.068;model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
    bird.add(model);proxy.visible=false;item.neck=pivot;item.model=true;
    bird.userData.mallard=variant;
    return true;
   }).catch(()=>false));
  }
  return item;
 });
 return {assetsReady:Promise.all(birdsReady),plantsReady:Promise.all(extraPlantJobs),update(time,player){
  animate(grove,player.x,player.z,time,webgl);
  for(const {pivot,phase,patch} of movingPlants){
   if(patch)patch.root.visible=false;
   pivot.visible=Math.hypot(pivot.position.x-player.x,pivot.position.z-player.z)<35;
   pivot.rotation.z=.024*Math.sin(time*1.8+pivot.position.x*.16+phase)+.013*Math.sin(time*3.1+phase);
   pivot.rotation.x=.023*Math.cos(time*1.35+phase);
  }
  for(const item of mallards)positionMallard(item,time);
 }};
}
