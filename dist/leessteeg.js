import {woonFinish,woonWindows} from './woonkwaliteit.js';

export const LEESLUS=[[-8.1,4.7],[-12.88,4.7],[-12.88,-9.55],[-2.08,-9.55],[-2.08,4.7],[-8.1,4.7]];
export function leessteeg({T,scene,park,gl,box,mat,flora}){
 const stone='#d9c9aa',iron='#294b45',zinc='#55635e',brick='#b47558';
 const b=(...p)=>box(...p,false,park);
 function finish(mesh,color,kind){if(gl)woonFinish(T,mat,mesh,color,kind);return mesh;}
 const win=woonWindows(T,park,[],mat);
 function sash(x,y,z,yaw,w=1.1,h=1.35,key=0){
  const palette={trim:stone,frame:'#e5dac1',linen:key%3?'#b5ac90':'#a0aca0',glass:key%4?'#476569':'#936e47'};
  if(gl)return win.windowAt(x,y,z,yaw,w,h,palette);
  const part=(v,d,a,k,c,f)=>{b(x+Math.sin(yaw)*d,y+v,z+Math.cos(yaw)*d,a,k,c,f).rotation.y=yaw;};
  part(0,0,w+.09,h+.08,.065,stone);part(0,.047,w-.08,h-.09,.035,palette.glass);part(0,.079,.041,h,.039,stone);part(h*.15,.08,w,.036,.041,stone);part(-h*.53,.059,w+.14,.06,.17,stone);
 }
 // Correct the scale on the original ground floor's two long blank walls.
 for(const o of scene.children)if(o.isMesh&&o.geometry.type==='BoxGeometry'&&
  (o.material.userData?.clipFallbackTexture||(o.scale.y===3.3&&o.position.x<=-4&&o.position.z>=-8&&o.position.z<=1)))finish(o,brick,'baksteen');
 const shell=(x,y,z,w,h,d)=>finish(b(x,y,z,w,h,d,brick),brick,'baksteen');
 shell(-8,4.66,-3.5,7.97,2.48,8.93);
 b(-8,3.435,-3.5,8.33,.064,9.27,zinc);
 b(-8,5.91,-3.5,8.34,.17,9.24,stone);b(-8,6.02,-3.5,8.42,.084,9.31,zinc);
 for(let i=0;i<5;i++){
  const x=-11.04+i*1.52;
  sash(x,4.65,.98,0,.97,1.52,i);sash(x,4.65,-7.982,Math.PI,.94,1.32,i+2);
  b(x,5.54,1.018,1.18,.1,.135,stone);
 }
 for(let i=0;i<4;i++){
  const z=-6.82+i*2.15;
  for(const s of [-1,1])for(const high of [false,true])sash(-8+s*(high?4.001:4.139),high?4.65:1.57,z,s*Math.PI/2,1.19,1.48,i+Number(high));
  sash(-11+i*1.99,1.57,-8.134,Math.PI,1.11,1.35,i);
  if(i!==1)sash(-10.27+i*1.43,1.70,-10.51,0,i===0?.78:1.05,i===0?.88:1.34,i+1);
  else{
   b(-8.84,1.032,-10.479,.98,2.064,.099,iron);
   for(let n=-3;n<4;n++)b(-8.84+n*.126,.715,-10.418,.115,1.344,.03,'#42635b');
   b(-8.84,1.69,-10.412,.789,.487,.053,'#607777');b(-8.84,1.69,-10.365,.029,.49,.051,stone);b(-9.17,1.01,-10.368,.139,.034,.08,'#d5ad65');
  }
 }
 for(let i=0;i<3;i++)sash(-11.302,1.60,-11.76-2.1*i,-Math.PI/2,1.01,1.34,i);
 // A stepped reading-room parapet, body and coping meet the same cornice.
 for(let i=0;i<4;i++){
  const w=3.20-i*.74;
  shell(-8.10,6.18+i*.29,.935,w,.31,.285);b(-8.10,6.337+i*.29,.945,w+.091,.056,.34,stone);
 }
 for(const x of [-11.84,-4.18]){
  b(x,1.66,1.204,.082,3.31,.078,zinc);b(x,4.68,1.047,.082,2.42,.077,zinc);
  for(const y of [.32,1.95,3.10])b(x,y,1.208,.116,.05,.108,iron);
 }
 for(const x of [-10.5,-5.65]){
  for(const side of [-1,1])b(x+side*.902,1.50,1.205,.081,1.53,.136,stone);
  b(x,1.50,1.211,.042,1.40,.053,'#e2d7bc');b(x,1.633,1.214,1.8,.043,.067,'#e2d7bc');
  b(x,.767,1.199,1.956,.099,.254,stone);
 }
 b(-8.155,2.416,1.513,2.19,.099,.842,iron);b(-8.155,2.445,1.944,2.22,.087,.038,'#b58a51');
 for(const x of [-9.034,-7.281]){b(x,2.218,1.484,.052,.054,.613,iron).rotation.x=-.54;b(x,.48,1.242,.132,.851,.135,iron);b(x,.932,1.25,.141,.059,.159,'#b68c55');}
 for(const s of [-1,1])for(const z of [-1.1,-2.55])sash(-8+s*3.86,1.61,z,-s*Math.PI/2,1.04,1.32,s+3);
 // Eastern street wall beyond the playable kerb. Real roof planes and a distant water tower.
 let edge=-34.3;
 for(const [i,width] of [6.1,5.0,5.55,4.75,5.35,4.1,5.0,4.45,5.0].entries()){
  const z=edge+width/2,f=17.21+[.1,.42,.07,.57,.21][i%5],x=f+2.3;
  const h=[6.14,7.91,5.72,6.56,8.34,5.95,6.76,5.84,7.42][i];
  const wall=['#a1684d','#b68a68','#935d4e','#af765d','#9a6654'][i%5];
  const roof=i%3===1?'#565f60':'#864d38';
  finish(b(x,h/2,z,4.6,h,width-.025,wall),wall,'baksteen');
  b(f-.053,.217,z,.148,.426,width-.027,'#746e61');
  b(f-.065,h-.19,z,.192,.165,width-.018,stone);
  const rise=1.08+(i%3)*.225, run=2.47;
  for(const s of [-1,1])b(x+s*run/2,h+rise/2,z,Math.hypot(run,rise)+.047,.146,width+.038,roof).rotation.z=-s*Math.atan2(rise,run);
  if(gl){
   const tri=new T.Shape();tri.moveTo(-2.3,0);tri.lineTo(2.3,0);tri.lineTo(0,rise);tri.closePath();
   const top=new T.Mesh(new T.ExtrudeGeometry(tri,{depth:width-.035,bevelEnabled:false}),mat(wall));top.position.set(x,h,edge+.0175);park.add(top);
  }
  b(x-.74,h+rise-.09,z-width*.297,.42,1.91,.49,'#915a42');
  b(x-.74,h+rise+.89,z-width*.297,.51,.114,.58,'#74604f');
  b(f-.115,h/2,z+width/2-.164,.065,h,.071,'#51585a');
  const rows=h>7.8?3:2,cols=width>4.6?3:2;
  for(let j=0;j<rows;j++)for(let n=0;n<cols;n++){
   const u=edge+width*(n+.5)/cols;
   if(j===0&&n===i%cols){
    b(f-.058,1.163,u,.145,2.326,1.129,stone);b(f-.148,1.107,u,.05,2.208,.972,i%2?iron:'#785344');
    b(f-.184,1.847,u,.041,.472,.74,'#597370');
   }else if(gl)sash(f-.015,1.56+j*(h/rows),u,-Math.PI/2,.915,1.235,i+j+n);
   else b(f-.04,1.56+j*(h/rows),u,.091,1.15,.86,'#536c6e');
  }
  edge+=width;
 }
 for(const [i,z] of [-20.6,-12.46,-3.4,9.3].entries()){
  b(15.69,.073,z,2.12,.137,3.21,'#687d51').castShadow=false;
  flora('linde',15.80,.142,z,.97+.067*(i%3),108+i*177);
 }
 const tx=24.26,tz=-16.26;
 finish(b(tx,5.93,tz,2.63,11.86,2.63,brick),brick,'baksteen');
 b(tx,10.01,tz,3.36,.246,3.36,stone);b(tx,11.17,tz,3.13,2.073,3.13,'#a66249');
 for(let q=-1;q<=1;q++)b(tx-1.593,11.24,tz+q*.781,.118,1.245,.49,iron);
 b(tx,12.28,tz,3.56,.24,3.56,zinc);
 if(gl){const crown=new T.Mesh(new T.ConeGeometry(2.51,2.53,4),mat('#405953'));crown.rotation.y=Math.PI/4;crown.position.set(tx,13.649,tz);park.add(crown);}
 win.mount();
 for(const z of [-1.68,-3.52,-5.37]){
  b(-8,2.984,z,.034,.49,.034,'#3d4f44');b(-8,2.714,z,1.19,.102,.274,iron);b(-8,2.651,z,1.13,.042,.238,'#ffe7af');
 }
 for(const x of [-8.98,-8.69])for(let j=0;j<3;j++)b(x,.871+j*.044,-6.17,.232,.043,.182,['#ad6247','#d1aa67','#4b7673'][j]).rotation.y=(j-1)*.095;
 function path(x,z,w,d){const o=finish(b(x,.004,z,w,.026,d,'#b88465'),'#b88465','straatsteen');o.castShadow=false;}
 path(-12.88,-2.285,1.50,15.47);path(-8.10,-9.315,8.06,2.395);
 for(const x of [-13.53,-12.23])b(x,.014,-2.295,.079,.036,15.46,'#847866').castShadow=false;
 for(const z of [-9.992,-8.59])b(-8.14,.015,z,8.08,.037,.088,'#938473').castShadow=false;
 b(-8.11,.065,-8.334,7.91,.10,.405,'#574731');
 for(const z of [-8.519,-8.155])b(-8.11,.104,z,7.94,.174,.054,'#927e63');
 for(const x of [-12.049,-4.17])b(x,.105,-8.334,.061,.181,.412,'#988469');
 for(let i=0;i<12;i++)flora(['gras','salie','margriet','gras'][i%4],-11.78+i*.64,.117,-8.327,.39+(i%4)*.071,382+i);
 for(const [x,z,h] of [[-10.82,-10.459,3.2],[-4.34,-8.171,5.77]]){
  b(x,h/2,z,.083,h,.09,'#526760');for(let j=0;j<h;j+=1.32)b(x,j+.16,z,.122,.065,.128,'#394744');
 }
}
