// Compact procedural objects shared by the alley recipes. Dimensions in metres, Y up.
export const findAssets=Object.freeze({
 phone:{id:'vondst-telefoon',version:1,w:.18,h:.04,d:.30,color:'#3f5269',category:'stad/vondsten'},
 book:{id:'vondst-boek',version:1,w:.24,h:.07,d:.31,color:'#7c394a',category:'stad/vondsten'},
 keys:{id:'vondst-sleutelbos',version:1,w:.29,h:.04,d:.19,color:'#bba562',category:'stad/vondsten'},
 seed:{id:'vondst-zaden',version:1,w:.23,h:.06,d:.28,color:'#a77c49',category:'stad/vondsten'},
 map:{id:'vondst-kaart',version:1,w:.33,h:.04,d:.25,color:'#d4bd86',category:'stad/vondsten'},
 camera:{id:'vondst-camera',version:1,w:.28,h:.16,d:.19,color:'#394950',category:'stad/vondsten'},
 parcel:{id:'vondst-pakket',version:1,w:.32,h:.20,d:.26,color:'#a87c52',category:'stad/vondsten'},
 bell:{id:'vondst-bel',version:1,w:.20,h:.17,d:.20,color:'#bd9954',category:'stad/vondsten'},
 feather:{id:'vondst-veer',version:1,w:.12,h:.05,d:.32,color:'#778895',category:'stad/vondsten'},
 coin:{id:'vondst-penning',version:1,w:.17,h:.04,d:.17,color:'#b68b49',category:'stad/vondsten'},
 tag:{id:'vondst-label',version:1,w:.20,h:.03,d:.29,color:'#b89969',category:'stad/vondsten'},
 bottle:{id:'vondst-drinkfles',version:1,w:.13,h:.34,d:.13,color:'#af5351',category:'stad/vondsten'},
 letter:{id:'vondst-kaartje',version:1,w:.31,h:.04,d:.21,color:'#e2cc9c',category:'stad/vondsten'}
});
export function addFindModel(type,{T,parent,box,mat,owned}){
 const asset=findAssets[type];
 const b=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,false,parent);
 const cyl=(r,top,h,x,y,z,color,turn=false)=>{
  const geometry=new T.CylinderGeometry(top,r,h,18);owned.push(geometry);
  const mesh=new T.Mesh(geometry,mat(color));mesh.position.set(x,y,z);if(turn)mesh.rotation.x=Math.PI/2;mesh.castShadow=true;parent.add(mesh);
 };
 const {w,h,d,color}=asset;
 if(type==='bottle'){
  cyl(.066,.058,.27,0,.135,0,color);cyl(.034,.034,.058,0,.296,0,'#60474b');
  cyl(.067,.064,.035,0,.17,0,'#e1cbb0');
 }else if(type==='bell'||type==='coin'){
  cyl(w*.5,type==='bell'?.054:w*.49,h,0,h/2,0,color);
  if(type==='bell')cyl(.024,.024,.026,0,h+.012,0,'#59645e');
  else cyl(w*.33,w*.33,.018,0,h,0,'#d4b377');
 }else if(type==='keys'){
  cyl(.074,.074,.025,-.054,.014,0,color);
  cyl(.046,.046,.026,-.054,.027,0,'#52695f');
  for(const z of [-.047,.048]){b(.069,.018,z,.16,.03,.044,color);b(.119,.022,z+.027,.045,.036,.035,color);}
 }else if(type==='feather'){
  b(0,.026,0,.012,.018,d,'#eee0ca');
  for(let i=0;i<8;i++){const f=Math.sin((i+1)*Math.PI/9);const leaf=b(.006,.026,-.13+i*.032+f*.02,w*f,.019,.036,color);leaf.rotation.y=.35;}
 }else{
  b(0,h/2,0,w,h,d,color);
  if(type==='phone'){b(0,h+.006,0,w*.87,.012,d*.88,'#161f2b');b(0,h+.015,.045,.096,.007,.076,'#7096a2');}
  if(type==='book'){b(.011,h*.48,0,w*.95,h*.60,d*.94,'#e5d6b3');b(0,h+.005,0,w,.014,d,color);b(.02,h+.014,-.03,.095,.006,.12,'#c7a16b');}
  if(type==='camera'){cyl(.057,.048,.077,0,h*.57,d*.61,'#23313b',true);b(-.078,h+.018,0,.078,.035,.092,'#705a4c');}
  if(type==='parcel'){b(0,h+.008,0,w,.015,.07,'#d2bb8a');b(.078,h+.018,-.058,.09,.005,.075,'#e7d8b6');}
  if(type==='seed'||type==='letter'||type==='map'||type==='tag'){
   const accents={seed:'#518561',letter:'#b36a58',map:'#639193',tag:'#615747'};
   b(.036,h+.007,-.021,w*.56,.009,d*.62,'#e6d6b1');
   for(let i=0;i<3;i++)b(.034,h+.015,-.07+i*.041,w*.36,.006,.013,accents[type]);
  }
 }
}
