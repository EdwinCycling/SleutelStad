import {woonFinish} from './woonkwaliteit.js';
import {batchStreet} from './stadsstraat.js';

export function werkplaats({T,scene,box,mat,sign,gl,brickMat},c){
 const g=new T.Group();g.name='Wisselplein · oude tramwerkplaats';scene.add(g);
 const b=(...v)=>box(...v,false,g), iron='#304845',stone='#b8a98d', ochre='#ba8650';
 const surface=(o,col,type)=>gl?woonFinish(T,mat,o,col,type):o;
 const backdrop=box(0,1.90,-42,29.4,3.8,.55,brickMat,true);
 surface(backdrop,'#a15944','baksteen');
 b(0,.17,-41.658,29.35,.34,.14,'#776d5d');
 b(0,3.735,-41.674,29.3,.121,.212,stone);
 // Three saw-tooth bays, with closed end walls and a continuous eave.
 for(const x of [c-6,c,c+6]){
  const s=new T.Shape();s.moveTo(-3,0);s.lineTo(3,0);s.lineTo(2.03,1.91);s.closePath();
  const roof=new T.Mesh(new T.ExtrudeGeometry(s,{depth:4.2,bevelEnabled:false}),mat('#91513d'));
  roof.position.set(x,3.794,-45.926);roof.castShadow=roof.receiveShadow=true;roof.userData.renderRealGeometry=true;g.add(roof);
  for(const [l,r,a,h,col] of [[-3,2.03,0,1.91,'#4e5955'],[2.03,3,1.91,0,'#58777a']]){
   b(x+(l+r)/2,3.845+(a+h)/2,-43.76,Math.hypot(r-l,h-a)+.106,.103,4.56,col).rotation.z=Math.atan2(h-a,r-l);
  }
  for(let i=0;i<7;i++){
   const u=-1.75+i*.543,hh=(u+2.6)*.38-.19;
   b(x+u,3.90+hh/2,-41.681,.554,hh,.091,iron);
   b(x+u,3.90+hh/2,-41.623,.474,hh-.068,.031,['#73908d','#8da49c','#617e7e'][i%3]);
  }
  b(x,3.824,-41.46,6.06,.114,.292,iron);
  for(const side of [-1,1]){
   const u=x+side*2.734;
   b(u,1.86,-41.643,.324,3.72,.246,'#97503a');
   for(const y of [.36,2.78,3.61])b(u,y,-41.61,.403,.105,.33,stone);
  }
  if(x===c)continue;
  for(const offset of [-1.21,1.21]){
   const u=x+offset;
   b(u,1.878,-41.654,2.01,2.194,.162,iron);
   b(u,.725,-41.58,2.17,.135,.306,stone);
   b(u,3.053,-41.614,2.12,.134,.246,'#cda371');
   for(let k=-1;k<=1;k++)for(let j=0;j<3;j++)b(u+k*.632,1.205+j*.682,-41.552,.579,.628,.055,['#4f6e70','#617d7d','#92a096'][(k+4+j)%3]);
  }
 }
 for(const s of [-1,1]){
  const x=c+s*1.111;
  b(x,1.387,-41.632,2.21,2.774,.159,iron);
  for(let i=0;i<9;i++)b(x+(i-4)*.231,.819,-41.54,.218,1.58,.067,i%2?'#46685f':'#416056');
  for(let i=0;i<4;i++)b(x+(i-1.5)*.503,2.193,-41.536,.447,.954,.06,i%2?'#688084':'#718b89');
  b(x,.805,-41.483,2.39,.112,.072,'#294a42').rotation.z=s*.55;
  b(c+s*2.34,1.451,-41.585,.18,2.902,.32,stone);
  box(c+s*.68,.23,-40.65,.21,.46,.38,'#8e624e',true);
  b(c+s*.68,.421,-40.42,.303,.211,.114,iron);
  b(c+s*.68,.534,-40.586,.52,.161,.244,'#974b33');
  for(let i=-1;i<=1;i++)b(c+s*.68+i*.16,.536,-40.455,.079,.18,.024,'#e8d4a7').rotation.z=-.48;
 }
 for(const [name,y,w,h] of [['TRAMREMISE',3.204,3.42,.531],['ROUTEOVERZICHT · E',2.063,2.44,.354]]){
  b(c,y,-41.537,w+.139,h+.109,.244,ochre);
  const board=sign(name,c,y,-41.397,w,h,iron);board.userData.projectSign=iron;g.add(board);
 }
 if(gl)batchStreet(T,g,0);
}
