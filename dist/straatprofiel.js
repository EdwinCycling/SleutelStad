// Dimensions in metres. Each edge owns its section at the cell boundary.
export function profile([i,j],[a,b],x){
 if(j===0&&b===0&&i!==a){
  const t=Math.max(0,Math.min(1,(x-12)/4));
  return {type:x>=14?'asfalt':'klinker',half:1.55+.83*t,walk:1.2+.4*t};
 }
 return {type:i!==a&&j!==b?'steeg':'hof',half:i!==a&&j!==b?1.6:1.32,walk:0};
}
export function sections(c,link){
 const from=[c.x/24,c.z/24],{line,to}=link;
 const dx=to[0]-from[0],dz=to[1]-from[1],l=Math.hypot(dx,dz);
 // Parallel cuts share the exact same normal, even on a bend.
 return line.map(([x,z],k)=>{
  const p=profile(from,to,x);
  const ramp=Math.min(1,Math.max(0,k-2),Math.abs(x-14)/2);
  // Extend the dropped kerb across both ends of the crossing.
  const top=p.walk ? .035+.075*ramp:.035;
  const at=(s,h)=>[x-s*dz/l,h,z+s*dx/l];
  return {...p,top,at};
 });
}
const bricks=['#a65940','#b46a4c','#b76548','#99503b','#b87355','#a85942'];
const clay=['#c99067','#d39970','#bf8058','#c98a60','#c2845b'];
export const paving=['#d9ceb8','#d4c8b4','#cbbfae','#cfc5b1'];
const stone=['#b9b8af','#c7c5bc','#bcbdb5','#c2c1b9'];
export function surfaces(c){
 const faces=[];
 let state=c.n;
 function pick(p){state=(Math.imul(state,1664525)+1013904223)>>>0;return p[state%p.length];}
 function face(pts,color,layer,detail=false){
  faces.push({pts,color,layer,detail});
 }
 function segment(a,b,start,end,y1,y2,color,layer,detail=false,t=0,u=1){
  const point=(s,f)=>{
   const p=a.at(s(a),y1),q=b.at(s(b),y2);
   return p.map((v,k)=>v+(q[k]-v)*f);
  };
  face([point(start,t),point(end,t),point(end,u),point(start,u)],color,layer,detail);
 }
 // Running bond. Infill is drawn only at close range in the software renderer.
 function bond(a,b,rows,cols,palette,h,layer){
  for(let r=0;r<rows;r++){
   const offset=r%2*.5;
   for(let j=0;j<cols+offset;j++){
    const side=n=>p=>p.half*(2*n/cols-1);
    segment(a,b,side(Math.max(0,j-offset)+.027),side(Math.min(cols,j+1-offset)-.027),
     h,h,pick(palette),layer,true,(r+.035)/rows,(r+.965)/rows);
   }
  }
 }
 const {kind,x,z}=c;
 for(const link of c.links){
  const slices=sections(c,link);
  const main=slices[0].walk>0;
  let first=2;
  if(kind==='plein')first=slices[0].type==='steeg'?4:5;
  else if(kind==='straat')first=main?1:3;
  else if(main)first=3;
  for(let k=first;k<7;k++){
   const a=slices[k-1],b=slices[k],asphalt=a.type==='asfalt'&&b.type==='asfalt';
   const curb=p=>p.half;
   const h=main ? .017:.006;
   segment(a,b,p=>-p.half,curb,h,h,asphalt?'#565c60':main?'#864c3c':'#997358',main?5:1);
   if(!asphalt&&kind!=='tuin')bond(a,b,main?12:9,main?10:7,main?bricks:clay,h+.003,main?6:2);
   if(main&&a.type!==b.type){
    for(let j=0;j<2;j++)segment(a,b,p=>-p.half,curb,.023,.023,j?'#e2cda7':'#905a41',7,false,j*.065,j*.065+.06);
   }
   for(const sign of [-1,1]){
    const side=d=>p=>sign*(p.half+d),outer=p=>sign*(p.half+(p.walk||.28));
    if(!main){
     segment(a,b,side(-.035),outer,.012,.012,'#8c5941',3);
     segment(a,b,side(.028),side(.218),.015,.015,'#d6ba91',4);
     continue;
    }
    segment(a,b,side(-.18),side(.012),.022,.022,asphalt?'#404446':'#723f34',7);
    segment(a,b,side(0),outer,a.top,b.top,'#898982',9);
    // Vertical riser, followed by the lighter coping and separate pavement flags.
    face([a.at(sign*a.half,.017),a.at(sign*a.half,a.top),b.at(sign*b.half,b.top),b.at(sign*b.half,.017)],'#666967',8);
    for(let j=0;j<2;j++)segment(a,b,side(0),side(.155),a.top+.004,b.top+.004,'#ede5ce',10,false,j/2+.003,(j+1)/2-.003);
    const columns=asphalt?4:3;
    for(let m=0;m<columns;m++){
     const s=n=>p=>sign*(p.half+.17+(p.walk-.17)*n/columns);
     for(let j=0;j<5;j++)segment(a,b,s(m+.023),s(m+.977),a.top+.003,b.top+.003,pick(stone),10,true,j/5+.005,(j+1)/5-.005);
    }
    if(k===5){
     segment(a,b,side(-.24),side(-.012),.024,.024,'#323738',11,false,.2,.46);
     for(let j=0;j<6;j++)segment(a,b,side(-.218),side(-.03),.027,.027,'#74716a',12,true,.22+j*.04,.234+j*.04);
    }
    if(asphalt&&kind==='straat'&&link.to[0]===0&&sign===1)
     for(let j=0;j<3;j++)segment(a,b,side(-.39),side(-.29),.024,.024,'#eed89a',11,false,j/3,j/3+.19);
   }
  }
 }
 function rect(X,Z,w,d,y,color,layer,detail=false){
  face([[X-w/2,y,Z-d/2],[X-w/2,y,Z+d/2],[X+w/2,y,Z+d/2],[X+w/2,y,Z-d/2]],color,layer,detail);
 }
 function square(X,Z,w,d,cols,rows,h,layer){
  rect(X,Z,w,d,h,'#998e7d',layer);
  const W=w/cols,D=d/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const border=(i===1||i===cols-2||j===1||j===rows-2);
   rect(X+(i+.5-cols/2)*W,Z+(j+.5-rows/2)*D,W-.017,D-.017,h+.003,border?'#99806a':pick(paving),layer+1,true);
  }
 }
 if(kind==='plein'){
  square(-.8,24,18.4,16,23,20,.032,15);
  square(-6,26,6.4,4,8,5,.04,17);
 }else if(kind==='bieb'){
  square(-2.8,0,13.6,8,23,14,.032,15);
  rect(7.65,-3.17,7.3,2.38,.009,'#87847a',3);
  for(let i=0;i<18;i++)for(let j=0;j<6;j++)
   rect(4.2+i*.4,-4.16+j*.4,.382,.382,.011,pick(stone),3,true);
  for(const i of [-1,1])rect(3.72,i*2.18,.5,1.16,.038,'#d8b46a',17);
 }else if(kind==='straat'){
  rect(x,z,10,9.2,.013,'#aaa89e',4);
  // The stop has its own tiled boarding area behind the continuous pavement.
  rect(18.8,-4.42,7.2,2.8,.014,'#8c8982',4);
  for(let i=0;i<18;i++)for(let j=0;j<7;j++)
   rect(15.4+i*.4,-5.62+j*.4,.385,.385,.016,pick(stone),4,true);
  for(const side of [-1,1]){
   for(let i=0;i<6;i++)for(let j=0;j<2;j++)
    rect(22.27+i*.4,side*(2.77+j*.36),.373,.339,.043,'#e6bc62',13);
  }
  for(let j=0;j<7;j++)rect(23.28,-1.92+j*.64,1.85,.31,.026,'#f2eedc',12);
 }else rect(x,z,7.4,7.4,.028,'#ba8964',14);
 return faces;
}

