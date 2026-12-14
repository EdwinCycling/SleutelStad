import {OFFICE} from './city-office.js';

// Interior and the street are rendered by the same scene and depth buffer.
export function addCityOffice({T,scene,box,sign,brickMat,loadModel,gl}){
 const {bounds:b,door:d,display:s,walls}=OFFICE;
 const cx=(b.left+b.right)/2,cz=(b.near+b.far)/2;
 const width=b.right-b.left,depth=b.near-b.far;
 box(cx,.025,cz,width,.06,depth,'#8e6d50');
 const floorColors=['#be9770','#c8a47a','#ba916b','#d3ac83','#c3a079'];
 for(let i=0;i<24;i++){
  const z=b.far+.15+i*.272;
  for(let j=0;j<3;j++){
   const x=b.left+.31+j*1.95+(i%2?.38:0);
   const l=Math.max(b.left+.06,x-.96),r=Math.min(b.right-.085,x+.96);
   box((l+r)/2,.057,z,r-l,.011,.261,floorColors[(i*7+j*3)%floorColors.length]).castShadow=false;
  }
 }
 for(const wall of walls){
  box(wall.x,1.57,wall.z,wall.a,3.14,wall.c,brickMat,true);
  box(wall.x,.115,wall.z,wall.a+.035,.23,wall.c+.035,'#b3a38b');
  box(wall.x,2.38,wall.z,wall.a+.046,.086,wall.c+.045,'#c7b5a0');
 }
 box(cx,3.16,cz,width+.24,.17,depth+.20,'#b7ac97');
 box(cx,3.285,cz,width+.33,.09,depth+.31,'#4e625e');
 box(d.x,2.73,d.z,.24,.82,d.width,brickMat);
 box(d.x+.061,2.32,d.z,.27,.15,d.width+.34,'#c9bba1');
 box(d.x+.16,.033,d.z,.51,.066,d.width+.27,'#aaa392');
 for(const z of [d.z-d.width/2,d.z+d.width/2])box(d.x,1.12,z,.235,2.24,.088,'#596e65');
 const leaf=makeCityDoor({T,scene,box,d});
 const plaque=sign('STADSATELIER',d.x+.148,2.64,d.z,1.56,.38,'#355951');plaque.rotation.y=Math.PI/2;
 const number=sign('18',d.x+.144,1.73,d.z-1.11,.26,.23,'#6d5641');number.rotation.y=Math.PI/2;
 for(const z of [-11.56,-15.60,-16.73]){
  box(d.x+.12,1.50,z,.051,1.02,.85,'#d7cdb5');
  for(const a of [-.173,.173])box(d.x+.156,1.50,z+a,.025,.84,.307,'#79968e');
  box(d.x+.18,.958,z,.205,.052,1.02,'#c8b7a3');
 }
 box(-8.08,.82,-16.05,2.52,.092,.89,'#8c6247',true);
 for(const x of [-9.17,-6.99])for(const z of [-16.41,-15.69])box(x,.42,z,.058,.79,.061,'#48524c');
 box(s.x,.888,-15.98,.49,.055,.27,'#293433');
 box(s.x,1.005,-15.98,.079,.26,.075,'#36443f');
 box(s.x,s.y,s.z-.027,s.w+.105,s.h+.1,.071,'#303d3a');
 sign('BOEKENKASTEN',s.x,s.y,s.z+.014,s.w,s.h,'#3b6a61','#e2f5c2');
 box(s.x,.879,-15.69,.55,.027,.154,'#e1ddc8');
 box(s.x+.407,.879,-15.70,.087,.033,.125,'#54635a');
 box(-8.08,.48,-15.08,.45,.10,.46,'#668275');box(-8.08,.68,-14.87,.46,.39,.09,'#668275');
 box(-8.08,.233,-15.08,.09,.43,.09,'#424d48');box(-8.08,.062,-15.08,.48,.06,.37,'#424d48');
 box(-9.8,.72,-16.65,.8,1.36,.63,'#94745b',true);
 for(let i=0;i<3;i++){box(-9.8,.37+i*.363,-16.315,.73,.302,.038,'#b59170');box(-9.8,.43+i*.363,-16.285,.23,.031,.053,'#53615a');}
 const bulletin=sign('WERKBON · 4 KASTEN',-8.05,2.095,-17.139,2.0,.38,'#5d6250');bulletin.castShadow=false;
 box(-9.11,.883,-15.84,.32,.018,.24,'#def0d1');
 box(-9.11,.907,-15.84,.25,.016,.19,'#759c8d');
 box(-8.89,.887,-15.82,.016,.018,.22,'#bea46f');
 box(-10.2,.35,-11.06,.92,.60,.50,'#675f49',true);
 box(-10.2,.65,-11.06,.98,.058,.56,'#9b795a');
 loadModel(gl?'leeshof/hanglamp.glb':'leeshof/hanglamp-Lite.glb').then(model=>{
  const bounds=new T.Box3().setFromObject(model);
  model.position.set(-8.23,3.075-bounds.max.y,-14.1);scene.add(model);
 }).catch(()=>{box(-8.23,2.9,-14.1,.58,.14,.53,'#bfac7b');});
 const lamp=new T.PointLight('#ffe3b0',28,8,2);lamp.position.set(-8.23,2.72,-14.1);scene.add(lamp);
 const fill=new T.PointLight('#e0ebd9',8,6,2);fill.position.set(-7.3,1.91,-11.49);scene.add(fill);
 return leaf;
}

// Door object shared by all west-side city entrances; collision uses the same dimensions.
export function makeCityDoor({T,scene,box,d,frame='#45665c',inner='#56776b'}){
 const leaf=new T.Group();leaf.position.set(d.x,.066,d.z-d.width/2+.065);scene.add(leaf);
 const w=d.width-.13,h=2.19;
 box(0,.49,w/2,.083,.98,w,frame,false,leaf);
 box(-.048,.48,w/2,.019,.69,w-.20,inner,false,leaf);
 box(.048,.48,w/2,.019,.69,w-.20,inner,false,leaf);
 for(const z of [.054,w-.054])box(0,h/2,z,.088,h,.105,frame,false,leaf);
 box(0,2.12,w/2,.085,.14,w,frame,false,leaf);
 box(0,1.535,w/2,.075,1.02,w-.165,new T.MeshStandardMaterial({color:'#adbfae',transparent:true,opacity:.58,roughness:.27,depthWrite:false}),false,leaf);
 box(0,1.55,w/2,.089,.045,w-.15,frame,false,leaf);
 for(const side of [-1,1])box(side*.069,.94,w-.23,.07,.07,.17,'#ad8d58',false,leaf);
 return leaf;
}
