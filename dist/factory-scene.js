import {factoryDetailVariant} from './kanaal-industrie.js';
import {mountFactoryDress} from './factory-dress.js';
import {woonFinish} from './woonkwaliteit.js';
import {factoryBlocks} from './city-factories.js';
import {factoryRouteActions} from './factory-route.js';

const clip=(v,a,b)=>Math.max(a,Math.min(v,b));
export function mountFactory(p,{T,group,owned,box,sign,loadModel,gl,brickMat,mat}){
 const b=(x,y,z,w,h,d,color)=>box(x,y,z,w,h,d,color,false,group);
 const variations=new Map(),brickMaps=new Map();
 function neutralBrick(source){
  if(!source?.image?.width)return null;
  if(!brickMaps.has(source)){
   const canvas=document.createElement('canvas');
   const image=source.image;canvas.width=image.width;canvas.height=image.height;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),rgba=pixels.data;
   for(let j=0;j<rgba.length;j+=4){
    const value=clip((rgba[j]*.30+rgba[j+1]*.59+rgba[j+2]*.11)*.63+116,0,255);
    rgba[j]=rgba[j+1]=rgba[j+2]=value;
   }
   ctx.putImageData(pixels,0,0);
   const tex=source.clone();tex.source=new T.Source(canvas);tex.needsUpdate=true;
   brickMaps.set(source,tex);owned.push(tex);
  }
  return brickMaps.get(source);
 }
 function tint(material,module){
  const name=material.name;
  if(!/^(Waalformaat|Vormsteen)/.test(name)&&!(module==='glas'&&name==='Gietijzer'))return material;
  if(!variations.has(material)){
   const next=material.clone();owned.push(next);
   if(name.startsWith('Gietijzer'))next.color.set(p.frame);
   else{next.color.set(p.brick);if(gl&&name==='Waalformaat')next.map=neutralBrick(material.map)??material.map;}
   variations.set(material,next);
  }
  return variations.get(material);
 }
 const host=new T.Group();host.name=p.label;group.add(host);
 const levels=[];
 function piece(spec){
  const level={spec,cur:null,fine:null,inFlight:null};
  levels.push(level);request(level,factoryDetailVariant(spec.name,Infinity,gl));
 }
 function request(level,filename){
  const {name,x,y,z,yaw=0,scale=1}=level.spec;
  level.inFlight=filename;
  loadModel('fabriek/'+filename).then(model=>{
   if(!model||!group.parent)return;
   level.inFlight=null;
   model.position.set(x,y+.07,z);model.rotation.y=yaw;model.scale.multiplyScalar(scale);
   const full=!filename.endsWith('-Lite.glb');
   model.traverse(o=>{if(o.isMesh){o.castShadow=gl&&(full||name==='schoorsteen');o.receiveShadow=true;o.userData.renderRealGeometry=true;o.material=Array.isArray(o.material)?o.material.map(m=>tint(m,name)):tint(o.material,name);}});
   if(full){level.fine=model;if(level.cur)host.remove(level.cur);}
   else level.cur=model;
   host.add(model);
  }).catch(error=>{level.inFlight=null;if(group.parent)console.warn('Fabrieksdeel niet geladen:',name,error);});
 }
 for(const block of p.blocks)piece(block);
 for(const stack of p.stacks)piece({...stack,name:'schoorsteen',y:0});
 // The kit's static entrance is closed geometry; make a true walk-through opening.
 const entryMat=brickMat.clone();entryMat.color.set(p.brick);owned.push(entryMat);
 for(const side of [-1,1]){
  b(p.doorX+side*1.03,1.66,p.front,.37,3.18,.40,entryMat);
  b(p.doorX+side*.995,1.14,p.front-.23,.16,2.14,.11,p.frame);
 }
 b(p.doorX,2.82,p.front,1.83,.81,.41,entryMat);
 b(p.doorX,2.41,p.front-.245,1.89,.18,.16,'#bdad91');
 const board=sign(p.label.toUpperCase(),p.doorX,2.95,p.front-.235,1.76,.36,'#273b3e');
 board.rotation.y=Math.PI;group.add(board);owned.push(board.geometry,board.material,board.material.map);
 // Brick driveway from the quay, opening into a wider service court in front of the doors.
 const start=p.waterZ+3.46,end=p.front-.28;
 for(let row=0;row<(end-start)/.25;row++){
  const z=start+row*.25;
  for(let col=0;col<6;col++){
   const off=-.67+col*.267+(row%2?.052:0);
   b(p.doorX+off,.067,z,.251,.015,.227,['#846e5c','#95816e','#8d755f','#a68d76'][(row+col*3+p.index)%4]).castShadow=false;
  }
 }
 for(const side of [-1,1])b(p.doorX+side*.87,.083,(start+end)/2,.12,.050,end-start+.11,'#aa9f88').castShadow=false;
 function boardAt(label,x,y,z,width,height,color,turn=Math.PI){
  const panel=sign(label,x,y,z,width,height,color);panel.rotation.y=turn;
  group.add(panel);owned.push(panel.geometry,panel.material,panel.material.map);
 }
 let archiveDoor,keyModel;
 if(p.route){
  const {walls,door,key}=p.route;
  for(const wall of walls){
   const masonry=b(wall.x,1.53,wall.z,wall.width,2.92,.20,entryMat);
   if(gl)woonFinish(T,mat,masonry,p.brick,'baksteen');
   b(wall.x,.51,wall.z,wall.width,.90,.235,'#536865');
   b(wall.x,1.02,wall.z,wall.width,.065,.253,'#c8af7c');
  }
  for(const side of [-1,1])b(door.x+side*.77,1.26,door.z,.09,2.39,.27,'#f1e0a9');
  b(door.x,2.76,door.z,1.64,.66,.23,entryMat);
  b(door.x+.69,2.40,door.z-.16,2.89,.10,.10,'#4e585c');
  archiveDoor=new T.Group();group.add(archiveDoor);
  const doorPart=(x,y,z,w,h,d,c)=>archiveDoor.attach(b(x,y,z,w,h,d,c));
  doorPart(door.x,1.22,door.z-.10,1.49,2.30,.12,'#315e78');
  for(let i=0;i<5;i++)doorPart(door.x-.56+i*.28,1.22,door.z-.176,.021,2.17,.029,'#638294');
  doorPart(door.x-.51,1.07,door.z-.213,.075,.22,.07,'#e1ba67');
  boardAt('ARCHIEF',door.x,2.68,door.z-.128,1.16,.22,'#34566a');
  boardAt('WERKPLAATS',p.x,1.97,walls[0].z-.11,1.58,.27,'#405853');
  boardAt('UITGANG',p.doorX,2.24,p.front+.24,1.24,.22,'#40634d',0);
  // A low shelf hugs the back wall; the narrow aisle stays clear.
  for(const shelf of [0,1,2]){
   const y=.42+shelf*.59;
   b(p.left+2,y,p.back-.33,2.6,.06,.36,'#836448');
   for(let i=0;i<7;i++){
    const h=.14+((i*3+shelf)%5)*.045;
    b(p.left+.91+i*.35,y+.032+h/2,p.back-.32,.24,h,.28,['#876455','#a49a76','#62756d'][i%3]);
   }
  }
  for(const dx of [.68,3.32])b(p.left+dx,1.00,p.back-.34,.06,1.82,.38,'#4c5853');
  b(key.x,.51,key.z,.38,.90,.34,'#516660');
  b(key.x,.98,key.z,.45,.065,.43,'#927352');
  keyModel=new T.Group();keyModel.position.set(key.x,1.155,key.z);group.add(keyModel);
  const ring=new T.TorusGeometry(.074,.023,10,26),gold=new T.MeshStandardMaterial({color:'#eeba51',metalness:.48,roughness:.27,emissive:'#5c360b',emissiveIntensity:.28});owned.push(ring,gold);
  keyModel.add(new T.Mesh(ring,gold));
  for(const [w,h,x,y] of [[.21,.044,.155,0],[.045,.085,.202,-.039],[.04,.062,.254,-.031]]){
   const geo=new T.BoxGeometry(w,h,.048);owned.push(geo);
   const mesh=new T.Mesh(geo,gold);mesh.position.set(x,y,0);keyModel.add(mesh);
  }
  keyModel.visible=false;
 }
 for(const s of [p.station,...(p.route?.stations??[])]){
 const deskZ=s.z+.64,device=s===p.station?p.device:(s.label==='oude computer'?'pc':'boek');
 const top=b(s.x,.88,deskZ,1.28,.075,.63,'#7e5740');
 if(gl)woonFinish(T,mat,top,'#896849','wood');
 for(const dx of [-.54,.54])for(const dz of [-.23,.23])b(s.x+dx,.46,deskZ+dz,.066,.83,.066,'#435151');
 const displayColors=['#325b59','#48636b','#536846','#765f45'];
 const c=displayColors[p.index%displayColors.length];
 if(device==='boek'){
  for(const side of [-1,1])b(s.x+side*.15,.944,deskZ,.275,.032,.34,'#eadebc').rotation.z=side*.09;
  b(s.x,.926,deskZ,.60,.028,.37,p.frame);
  for(let i=0;i<5;i++)for(const side of [-1,1])b(s.x+side*.15,.967,deskZ-.085+i*.04,.15,.003,.012,'#8d8272');
 }else if(device==='telefoon'||device==='tablet'){
  const width=device==='tablet'?.35:.15;
  b(s.x,.93,deskZ,width,.027,width*1.55,'#263033');
  b(s.x,.946,deskZ,width*.83,.009,width*1.28,'#77c3ae');
 }else{
  b(s.x,1.18,deskZ+.13,.53,.42,device==='pc'?.31:.04,'#3f4947');
  b(s.x,1.18,deskZ+(device==='pc'?-.035:.10),.41,.295,.015,'#74ae98');
  b(s.x,.93,deskZ-.10,.50,.032,.24,'#858982');
  if(device==='pc')b(s.x+.31,.98,deskZ-.13,.03,.021,.022,'#f7d964');
 }
 const screen=sign(device.toUpperCase()+' · OPDRACHT',s.x,1.48,deskZ+.35,.64,.14,c);
 screen.rotation.y=Math.PI;group.add(screen);owned.push(screen.geometry,screen.material,screen.material.map);
 }
 // Expansion joints in the concrete, and workshop pendants under the sawtooth roof.
 for(let x=p.left+1.6;x<p.right-.25;x+=1.6)b(x,.070,p.z,.012,.003,p.depth-.34,'#8e8067').castShadow=false;
 for(let z=p.front+1.6;z<p.back-.25;z+=1.6)b(p.x,.071,z,p.width-.34,.003,.012,'#8e8067').castShadow=false;
 const pendant=new T.CylinderGeometry(.18,.34,.15,18);owned.push(pendant);
 for(let i=0;i<Math.floor(p.span/2);i++){
  const x=p.left+1.7+i*4.8,z=p.z;
  b(x,p.h*.5+1.05,z,.028,p.h-2.1,.028,'#464845');
  const lamp=new T.Mesh(pendant,new T.MeshStandardMaterial({color:'#545d56',roughness:.65}));owned.push(lamp.material);
  lamp.position.set(x,2.38,z);group.add(lamp);
  b(x,2.29,z,.42,.032,.42,'#e6d5aa');
 }
 // Dock stock gives each hall its own palette and silhouette, without blocking the main route.
 const rows=Math.min(5,p.depth);
 for(let i=0;i<rows;i++){
  const side=(i+p.index)%2?1:-1,x=(side>0?p.right:p.left)-side*.57,z=p.front+1.6+i*Math.min(.94,(p.depth*2.4-3)/rows);
  const a=.42+((i+p.span)%4)*.11,h=.25+((i+p.index)%3)*.21;
  b(x,.066+h/2,z,a,h,a,p.device==='boek'?'#a17a50':p.frame);
  for(const offset of [-.21,.21])b(x,.062+h/2,z+offset,a+.035,.052,a*.14,'#91795e');
 }
 const yard=p.yard;
 if(yard){
  const {x,z,side,prop,color,name}=yard;
  // Loading-game markings keep the entry stripe clear and distinguish each courtyard.
  for(let n=0;n<6;n++){
   const dx=(n%2-.5)*.51,dz=Math.floor(n/2)*.34-.55;
   b(x+dx,.064,z+dz,.47,.012,.29,n%2?color:'#d2b88b').castShadow=false;
   b(x+dx,.072,z+dz,.23,.004,.033,'#ece1bb').castShadow=false;
  }
  b(x,.46,z+.50,.08,.91,.086,'#58635b');
  b(x,1.05,z+.50,.91,.34,.15,color);
  const title=sign(name.toUpperCase(),x,1.12,z+.419,.86,.20,'#415955');
  title.rotation.y=Math.PI;group.add(title);owned.push(title.geometry,title.material,title.material.map);
  const props=new T.Group();props.position.set(x+side*.79,.058,z+.34);group.add(props);
  const cylinder=(r,h,u,v,c,horizontal=false)=>{
   const geo=new T.CylinderGeometry(r,r,h,18);owned.push(geo);
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.84}));owned.push(mesh.material);
   mesh.position.set(u,v,0);if(horizontal)mesh.rotation.x=Math.PI/2;mesh.castShadow=true;props.add(mesh);
  };
  if(['rol','spool','wheel','dial','pot','lamp'].includes(prop)){
   for(const [j,dx] of [-.24,.04,.32].entries()){
    const r=.125+j*.024;
    cylinder(r,.25+j*.09,dx,.18+j*.048,prop==='lamp'?'#d7c888':color,prop!=='pot');
    cylinder(r*.48,.30+j*.09,dx,.187+j*.048,'#9b7956',prop!=='pot');
   }
  }else{
   for(let j=0;j<4;j++)b(x+side*.79,.122+j*.085,z+.34,.68-(prop==='wood'?j*.10:0),.071,.35,j%2?'#9c7d58':color);
  }
  b(x+side*.79,.035,z+.34,.74,.071,.40,'#8e775d');
 }
 const dress=mountFactoryDress(p,{T,group,owned,box,mat,gl});
 let detailFrame=0;
 const running=p.stacks.filter(s=>s.smoking);
 const smoke=[];
 if(gl&&running.length){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),d=ctx.createRadialGradient(31,32,1,32,32,31);
  d.addColorStop(0,'rgba(239,234,222,.83)');d.addColorStop(.42,'rgba(233,231,223,.52)');d.addColorStop(1,'rgba(234,230,220,0)');
  ctx.fillStyle=d;ctx.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;owned.push(tex);
  for(const stack of running)for(let i=0;i<8;i++){
   const material=new T.SpriteMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,color:'#8b9292'});owned.push(material);
   const sprite=new T.Sprite(material);group.add(sprite);smoke.push({stack,i,sprite});
  }
 }
 return {
  blocks:(x,z,state)=>factoryBlocks(p,x,z,state),
  sync(state){
   if(archiveDoor)archiveDoor.position.x=state?.letterpers==='open'?1.55:0;
   if(keyModel)keyModel.visible=factoryRouteActions(p.route,state).includes(p.route.key);
  },
  animate(t,x,z){
   dress?.animate(x,z);
   if(gl&&++detailFrame%6===1){
    const choices=[];
    for(const level of levels){
     const d=Math.hypot(x-level.spec.x,z-level.spec.z)+level.spec.y*.36;
     if(level.fine&&d>21){host.remove(level.fine);level.fine=null;if(level.cur)host.add(level.cur);}
     if(!level.fine&&level.cur&&!level.inFlight&&d<13)choices.push({level,d});
    }
    for(const {level,d} of choices.sort((a,b)=>a.d-b.d).slice(0,7))request(level,factoryDetailVariant(level.spec.name,d,gl));
   }
   if(keyModel?.visible){keyModel.rotation.y=t*1.25;keyModel.position.y=1.15+Math.sin(t*2.7)*.035;}
   for(const {stack,i,sprite} of smoke){
    const age=((t*.125+i/8)%1+1)%1;
    sprite.position.set(stack.x+age*4.0+Math.sin(age*6+t*.47)*age*.75,.13+stack.scale*9.9+age*3.7,stack.z+age*.64);
    sprite.scale.setScalar(.38+age*2.08);
    sprite.material.opacity=.44*clip(age*10,0,1)*(1-age)**1.25;
   }
  }
 };
}
