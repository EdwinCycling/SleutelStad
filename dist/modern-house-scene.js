import {woonFinish} from './woonkwaliteit.js';
import {modernHouseDesign} from './modern-house-kit.js';

export function mountModernHouse(p,{T,group,owned,box,home,gl=false,mat}){
 const d=modernHouseDesign(p);
 if(!d)return;
 const root=new T.Group();root.name=p.id+' · '+d.key;root.position.set(p.x,0,p.z);root.rotation.y=p.facing===1?0:Math.PI;group.add(root);
 const {width:w,depth:l,levels,wall,top,frame,accent,mirror:m}=d,front=l/2;
 const level=2.74,h=levels*level,glass='#729599',concrete='#a9a69a',roof='#474b49';
 const b=(x,y,z,a,t,u,c)=>{
  const o=box(x,y,z,a,t,u,c,false,root);
  if(gl&&typeof c==='string'&&(c===wall||c===top)&&t>=.48&&Math.max(a,u)>.5)
   woonFinish(T,mat,o,c,d.cladding==='brick'?'perssteen':'plaster');
  return o;
 };
 const trim=(x,y,z,a,t,u,c)=>{const mesh=b(x,y,z,a,t,u,c);mesh.castShadow=false;return mesh;};
 if(!home)b(0,level*.5,-.05,w,level,l-.10,wall);
 else {
  for(const side of [-1,1])b(side*(w*.5-.062),level/2,-.032,.124,level,l-.064,wall);
  const viewW=w*.49;
  for(const s of [-1,1])b(s*(w+viewW)/4,level/2,-front+.064,(w-viewW)/2,level,.128,wall);
  b(0,.52,-front+.064,viewW,1.04,.128,wall);
  b(0,2.50,-front+.064,viewW,.48,.128,wall);
  const glazing=new T.MeshStandardMaterial({color:'#a7c3c4',transparent:true,opacity:.32,roughness:.22,depthWrite:false});
  owned.push(glazing);
  trim(0,1.61,-front+.067,viewW-.078,1.12,.025,glazing);
  for(const x of [-viewW*.5,0,viewW*.5])trim(x,1.61,-front+.095,.046,1.22,.09,frame);
  for(const y of [1.035,2.191])trim(0,y,-front+.095,viewW+.060,.052,.09,frame);
  trim(0,1.026,-front+.17,viewW+.12,.059,.22,concrete);
  const side=-m*(w*.5-.130),inward=m;
  // A slatted reading wall, a framed botanical print and a shelf, all clear of the walking lane.
  for(let n=0;n<11;n++)trim(side,1.22,-.77+n*.096,.036,2.25,.028,n%2?'#a58060':'#ba936f');
  trim(side+inward*.026,1.62,-.13,.027,.63,.54,'#584c3d');
  trim(side+inward*.044,1.62,-.13,.025,.55,.46,'#e1ddc2');
  for(const [z,y,r] of [[-.20,1.58,.12],[-.11,1.69,.13],[-.045,1.60,.11]]){
   const motif=trim(side+inward*.062,y,z,.011,.21,r,'#789181');motif.rotation.x=z*1.72;
  }
  trim(side+inward*.106,1.12,-.16,.19,.042,.72,'#775f4e');
  for(let j=0;j<4;j++)trim(side+inward*.09,1.22+(j%2)*.027,-.34+j*.088,.12,.17+(j%2)*.052,.063,['#a27562','#d4c199','#6d826f','#908674'][j]);

  const a=home.door.localX-.27,c=home.door.localX+.27;
  if(a>-w/2)b((a-w/2)*.5,level/2,front-.058,a+w/2,level,.116,wall);
  if(c<w/2)b((c+w/2)*.5,level/2,front-.058,w/2-c,level,.116,wall);
  b(home.door.localX,2.426,front-.058,.54,.628,.116,wall);
  trim(0,.045,-.02,w-.14,.064,l-.165,'#bc9d76');
  for(let i=0;i<11;i++)trim(-w*.455+i*w*.083,.079,-.04,.012,.007,l-.21,'#a68864');
  b(-m*.49,.235,-.80,1.04,.38,.46,'#637569');
  b(-m*.49,.51,-1.035,1.04,.43,.115,'#708478');
  for(const dx of [-.235,.235])b(-m*.49+dx,.444,-.77,.418,.092,.368,'#91a28a');
  b(m*.46,.68,-.69,.56,.05,.55,'#8a6a4f');
  for(const u of [-.19,.19])for(const v of [-.19,.19])b(m*.46+u,.34,-.69+v,.05,.65,.05,'#665448');
  for(const v of [-.42,.42])trim(0,.093,v,.91,.018,.11,'#ccba96');
  trim(0,.086,0,.91,.018,.75,'#ad9c84');
  if(home.station.label==='tablet'){
   b(m*.46,.715,-.69,.25,.034,.17,'#41474c');trim(m*.46,.734,-.69,.228,.008,.148,'#709796');
  }else{
   b(m*.46,.714,-.69,.25,.033,.20,'#b48167');trim(m*.46,.733,-.69,.215,.013,.17,'#e1d3ac');
  }
  trim(0,2.31,-.11,.42,.074,.42,'#eadcc0');
 }
 if(levels===2){
  if(d.roof==='loggia'){
   b(0,level*1.5,-.18,w-.14,level,l-.43,top);
   const z=front-.04;
   trim(0,level+.048,z,w-.19,.096,.52,concrete);
   trim(0,level+.32,z+.227,w-.22,.43,.040,'#7f9e9d');
   trim(0,level+.565,z+.246,w-.20,.046,.039,frame);
   for(const x of [-.38,.38])trim(w*x,level+.33,z+.248,.032,.49,.038,frame);
  }else b(0,level*1.5,-.05,w,level,l-.10,d.roof==='verspringend'?top:wall);
 }
 const topDepth=levels===2&&d.roof==='loggia'?l-.38:l;
 const topZ=levels===2&&d.roof==='loggia'?-.18:0;
 b(0,h+.016,topZ,w+.085,.10,topDepth+.065,top);
 const lid=trim(0,h+.062,topZ,w-.05,.022,topDepth-.08,roof);
 if(gl)woonFinish(T,mat,lid,roof,'grind');
 if(gl&&d.roof==='verspringend'){
  const rim=trim(-m*w*.20,h+.112,topZ,.80,.055,.92,'#505856');
  const skyLight=trim(-m*w*.20,h+.147,topZ,.708,.024,.82,'#789599');
  rim.castShadow=false;skyLight.castShadow=false;
 }
 for(const side of [-1,1]){
  trim(side*w*.48,h+.091,topZ,.069,.085,topDepth,frame);
  trim(0,h+.091,topZ+side*topDepth*.49,w+.08,.087,.07,frame);
 }
 if(d.roof==='verspringend'){
  b(-m*w*.19,h+.18,-.34,w*.59,.25,l*.69,accent);
  trim(-m*w*.19,h+.32,-.34,w*.61,.074,l*.72,frame);
 }
 // Dormant rain garden at the side of each modern entrance rather than a historic stoop.
 trim(0,.071,front+.075,w-.15,.12,.19,'#9b9b8e');
 trim(m*w*.43,h*.48,front+.034,.036,h*.94,.039,'#626968');
 const sillY=.41,windowH=1.65;
 const doorX=w*.32*m,winX=-w*.15*m,winWidth=w*.55;
 function glazing(x,y,z,ww,hh,sun=1){
  trim(x,y,z,ww+.046,hh+.050,.074,frame);
  trim(x,y,z+.046,ww-.080,hh-.078,.033,glass);
  if(sun){
   trim(x-ww*.22,y+hh*.035,z+.065,ww*.28,hh*.82,.008,'#92aaab');
   trim(x+ww*.25,y+hh*.090,z+.067,ww*.12,hh*.72,.008,'#708e92');
  }
  trim(x,y,z+.081,.033,hh-.06,.039,frame);
  trim(x,y+hh*.19,z+.082,ww-.044,.038,.043,frame);
  trim(x,y-hh*.53,z+.076,ww+.098,.059,.174,'#a7a597');
 }
 glazing(winX,sillY+windowH/2,front,winWidth,windowH);
 let leaf;
 if(home){
  for(const side of [-1,1])trim(doorX+side*.263,1.11,front,.041,2.10,.104,frame);
  leaf=new T.Group();leaf.position.set(doorX-.24,.08,front-.054);root.add(leaf);
  box(.24,1.00,0,.478,2.00,.068,accent,false,leaf);
  box(.165,1.38,.043,.115,.71,.019,'#a2bab4',false,leaf);
  box(.425,.96,.058,.071,.034,.055,'#cac1a5',false,leaf);
 }else{
  trim(doorX,1.10,front,.575,2.13,.089,frame);
  trim(doorX,1.10,front+.052,.487,2.04,.034,accent);
  trim(doorX-m*.10,1.48,front+.075,.162,.75,.019,'#a0b6b2');
  trim(doorX+m*.107,1.05,front+.092,.056,.084,.040,'#d0c7a8');
 }
 trim(doorX,2.23,front+.057,.75,.074,.24,frame);
 if(gl){
  // Separate anodised reveals, a ring around the doorbell and a small lit address strip.
  trim(doorX,2.192,front+.119,.35,.012,.12,'#e1cc91');
  const bX=doorX-m*.372;
  trim(bX,1.293,front+.043,.067,.126,.040,'#545b55');
  trim(bX,1.281,front+.070,.031,.034,.019,'#b9bca6');
  trim(doorX,2.116,front+.117,.162,.062,.025,'#cfbb8c');
  for(let n=0;n<3;n++)trim(doorX+(n-1)*.040,2.12,front+.133,.014,n===1?.036:.024,.008,frame);
 }
 trim(doorX+m*.34,1.35,front+.04,.105,.17,.047,'#a6a38c');
 if(levels===2)glazing(d.roof==='loggia'?0:-m*.18,level+1.41,d.roof==='loggia'?front-.345:front,w*(d.roof==='loggia'?.67:.57),1.25);
 if(d.cladding==='wood'){
  for(let n=0;n<6;n++)trim(m*(w*.14+n*.103),1.41,front+.009,.024,2.47,.045,n%2?'#977252':'#694b36');
 }else if(d.cladding==='brick'){
  // Mortar courses on the margins read as narrow modern brickwork, not historic ornament.
  const sides=[[-m*(w*.455),w*.075],[m*(w*.063),w*.14],[m*(w*.457),w*.073]];
  for(let n=0;n<18;n++)for(const [x,span] of sides)trim(x,.14+n*.132,front+.003,span,.012,.013,'#c9b9a2');
 }
 for(const side of [-1,1]){
  if(gl&&(p.modernSlot===0||p.modernSlot===4||p.modernSlot===7)&&side===m){
   trim(side*(w*.505),1.71,-.25,.069,.86,.89,frame);
   trim(side*(w*.523),1.71,-.25,.024,.769,.787,'#87a0a1');
   trim(side*(w*.536),1.71,-.25,.032,.805,.028,frame);
   trim(side*(w*.536),1.297,-.25,.115,.045,.93,concrete);
  }
  // Slim returns reveal depth in oblique shots; no historic frames on party walls.
  trim(side*(w*.499),.16,0,.026,.13,l-.10,concrete);
  trim(side*(w*.502),level+.008,-.02,.024,.047,l-.05,levels===2?top:concrete);
 }
 return leaf;
}
