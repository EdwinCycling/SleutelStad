// Reusable parts in metres, Y up. Each part runs between two 3D endpoints.
const tau=Math.PI*2,{sin,cos}=Math;
function random(seed){
 let n=seed>>>0;
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
export function breeze(x,z,t){
 const p=t-.23*x-.088*z;
 const gust=Math.max(0,sin(.61*p))**8;
 return .28+.2*sin(1.7*p)+.11*sin(3.4*p)+gust*(.57+.21*sin(5*p));
}
export function parts(type,seed){
 const rnd=random(seed),list=[];
 const pick=a=>a[Math.floor(rnd()*a.length)];
 function rod(a,b,r,color,flex=0,range=35,mode='wood',base=0){
  list.push({a,b,r,color,flex,base,range,mode});
 }
 function oval(x,y,z,r,h,color,flex=0,range=36,mode='leaf',lean=0){
  rod([x-lean,y-h,z],[x+lean,y+h,z],r,color,flex,range,mode,flex*.82);
 }
 const greens=['#39714c','#548245','#719943','#8da849','#a2b950'];
 const herb=['#336848','#50854a','#679547','#86a34c','#a6b853'];
 if(type==='linde'){
  const trunk=[.042,1.63,-.028];
  rod([0,0,0],trunk,.157,'#674d38');
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   rod([.31*cos(a),.02,.31*sin(a)],[.095*cos(a),.42,.095*sin(a)],.064,'#73583e',0,13);
   rod([.14*cos(a),.14,.14*sin(a)],[.04+.112*cos(a),1.48*rnd()+.43,.112*sin(a)-.028],.014,i%2?'#50392c':'#89684a',0,10);
  }
  rod(trunk,[-.05,3.75,.065],.097,'#58432e',.07);
  for(let i=0;i<11;i++){
   const a=i*2.4+seed%7,y=1.32+i*.14,reach=1.15-.034*i+rnd()*.28;
   const fork=[reach*.46*cos(a),y+.63,reach*.46*sin(a)];
   rod([.03,y,0],fork,.068,'#664832',.024);
   for(const sign of [-1,1]){
    const b=a+sign*.29,end=[reach*cos(b),y+1.12+rnd()*.41,reach*sin(b)];
    rod(fork,end,.038,'#755339',.111,28,'wood',.024);
    const [x,h,z]=end;
    const index=h<2.93?0:h<3.65?1:2;
    oval(x,h+.16,z,.54+rnd()*.18,.59+rnd()*.17,greens[index],.127,38);
    for(let j=0;j<8;j++){
     const k=j*2.4,r=.57+rnd()*.24,v=rnd()-.4;
     const X=x+r*cos(k),Z=z+r*sin(k),Y=h+.18+v;
     oval(X,Y,Z,.235+rnd()*.17,.27+rnd()*.18,greens[Math.min(4,index+(v>.22?2:1))],.164,18,'leaf',.08*cos(k));
     for(let l=0;l<3;l++){
      const m=k+(l-1)*.62;
      oval(X+.39*cos(m),Y+.44*rnd()-.21,Z+.39*sin(m),.059,.094,greens[Math.min(4,index+1+l%2)],.206,13,'leaf',.064*cos(m));
     }
    }
   }
  }
  oval(.05,4.38,0,.78,.71,greens[3],.16);
  // Loose leaf rosettes break the silhouette at the ends of the boughs.
  for(let i=0;i<65;i++){
   const a=i*2.4,y=2.35+rnd()*2.52,d=1.81-.52*(y-3.4)**2+rnd()*.23;
   for(let j=-1;j<=1;j++){
    const b=a+j*.054;
    oval(cos(b)*d,y+.084*j,sin(b)*d,.05,.083,greens[1+(i+j+4)%3],.19,16,'leaf',j*.052);
   }
  }
  for(let j=0;j<17;j++){
   const a=rnd()*tau,d=rnd()*1.28;
   oval(.39+cos(a)*d,.048,sin(a)*d-.32,.29+rnd()*.48,.003,'#203919',0,14,'shadow');
  }
 }else if(type==='riet'){
  for(let i=0;i<17;i++){
   const a=i*2.399,d=.03+.24*rnd(),x=d*cos(a),z=d*sin(a),h=.57+.77*rnd(),lo=.10+.12*rnd();
   const green=['#5f743d','#738742','#839953','#9ca25c'][i%4];
   const start=[x,.006,z],mid=[x+lo*cos(a),h*.58,z+lo*sin(a)],end=[x+lo*2*cos(a),h,z+lo*2*sin(a)];
   rod(start,mid,.011,green,.077,23,'blade');
   rod(mid,end,.008,green,.23,23,'blade',.077);
   for(const side of [-1,1]){
    const b=a+side*1.19,height=h*(side>0?.49:.72);
    const joint=[x+lo*cos(a)*.67,height,z+lo*sin(a)*.67];
    const elbow=[joint[0]+.18*cos(b),height+.17,joint[2]+.18*sin(b)];
    const tip=[elbow[0]+.20*cos(b),height+.20,elbow[2]+.20*sin(b)];
    rod(joint,elbow,.024,green,.12,18,'lamina',.06);rod(elbow,tip,.016,green,.235,18,'lamina',.12);
   }
   if(i%3===0)oval(end[0],h+.041,end[2],.029,.11,i%2?'#766047':'#aa8c5f',.246,25,'bud',lo*.34);
  }
 }else if(type==='wilg'){
  const trunk=[-.06,1.32,.09],fork=[.16,2.14,.12];
  rod([0,0,0],trunk,.19,'#775f44');rod(trunk,fork,.126,'#826449');
  for(let i=0;i<9;i++){
   const a=i*2.399,n=.7+.57*rnd(),end=[n*cos(a),2.65+.65*rnd(),n*sin(a)];
   rod(fork,end,.058,'#786348',.07);
   const tips=12+Math.floor(rnd()*8);
   for(let j=0;j<tips;j++){
    const b=a+(j-7)*.069,h=.13+.63*rnd(),d=.52+.66*rnd();
    const A=[end[0]+.32*cos(b),end[1]+h,end[2]+.32*sin(b)];
    const B=[end[0]+d*cos(b),end[1]+h*.74-.53*rnd(),end[2]+d*sin(b)];
    const C=[B[0]+.15*cos(b),B[1]-.58-.63*rnd(),B[2]+.15*sin(b)];
    rod(A,B,.013,'#7b9252',.14,24,'blade',.07);
    rod(B,C,.009,'#6c8352',.29,28,'blade',.14);
    for(let k=0;k<8;k++){
     const ph=b+k*2.399,x=A[0]+.14*cos(ph),y=A[1]+.17*sin(ph),z=A[2]+.14*sin(ph*1.3);
     rod([x,y,z],[x+.25*cos(ph),y-.05-.12*rnd(),z+.25*sin(ph)],.045,['#52653d','#607847','#6e854a','#749152'][k%4],.17,34,'lamina',.12);
    }
    for(let k=1;k<=5;k++){
     const v=k/5,x=B[0]+(C[0]-B[0])*v,y=B[1]+(C[1]-B[1])*v,z=B[2]+(C[2]-B[2])*v;
     for(const side of [-1,1]){
      const phase=b+side*.63;
      rod([x,y,z],[x+.18*cos(phase),y-.19-.09*rnd(),z+.18*sin(phase)],
       .037+.014*rnd(),['#536b3c','#617946','#67854f','#849652'][(i+j+k)%4],.13+v*.18,31,'lamina',.14+v*.15);
     }
    }
   }
  }
 }else if(type==='cipres'){
  rod([0,0,0],[.04,3.8,0],.099,'#695742');
  for(let i=0;i<17;i++){
   const h=.55+i*.23,d=.59*(1-(i/18)**1.85);
   for(let j=0;j<9;j++){
    const a=2.4*j+i*.45,r=d*(.42+.54*rnd());
    const x=r*cos(a),z=r*sin(a),g=['#2d4d3c','#365743','#47674a','#507651'][(i+j)%4];
    oval(x,h+.06*rnd(),z,.095+.12*(1-i/18),.172+.05*rnd(),g,.036+i*.006,33,'leaf',.045*cos(a));
    for(let k=0;k<4;k++){
     const ph=a+(k-1.5)*.51,len=.16+.18*rnd(),X=x+cos(ph)*.07,Z=z+sin(ph)*.07;
     rod([X,h-.065+k*.043,Z],[X+cos(ph)*len,h+len*.92+k*.033,Z+sin(ph)*len],.045+.026*rnd(),
      ['#345640','#426547','#4f744c','#58794e'][(k+j+i)%4],.055+i*.007,24,'lamina',.034+i*.006);
    }
   }
  }
 }else if(type==='mus'){
  oval(0,.001,0,.104,.001,'#281909',0,9,'shadow');
  // Coffee-coloured mantle, pale bib, cheek patch and two tail feathers.
  for(const side of [-1,1]){
   rod([side*.031,0,0],[side*.033,.079,-.018],.005,'#8a5b38',0,9,'leg');
   rod([side*.031,.006,-.01],[side*.037,.005,.043],.004,'#93653b',0,9,'leg');
   rod([side*.012,.112,-.052],[side*.021,.154,-.195],.015,'#493325',0,11,'body');
   rod([side*.059,.132,.019],[side*.051,.126,-.118],.031,'#714128',0,10,'body');
   rod([side*.087,.133,0],[side*.083,.12,-.058],.007,'#e2be83',0,8,'body');
   oval(side*.038,.183,.066,.024,.02,'#f6dfbc',0,8,'head');
   oval(side*.045,.206,.09,.008,.009,'#181c1b',0,8,'head');
  }
  oval(0,.108,0,.074,.066,'#bfa285',0,14,'body');
  oval(0,.104,.044,.061,.057,'#e4d2ae',0,12,'body');
  oval(0,.19,.068,.054,.051,'#643623',0,14,'head');
  oval(0,.169,.106,.023,.025,'#342920',0,10,'head');
  rod([0,.191,.111],[0,.19,.165],.014,'#302b25',0,11,'beak');
 }else if(type==='atalanta'){
  rod([0,0,-.058],[0,0,.06],.009,'#282022',0,9,'body');
  for(const s of [-1,1]){
   rod([0,0,.04],[.035*s,.03,.085],.002,'#352825',0,7,'body');
   for(const j of [-1,1]){
    const X=(j>0?.119:.088)*s;
    rod([0,0,.012*j],[X,0,j*.066],.042,'#301f28',0,10,'wing');
    rod([.013*s,.005,.016*j],[X*.82,.005,j*.056],.032,'#ee6221',0,10,'wing');
    oval(X*.78,.013,j*.051,.013,.012,'#ffd060',0,9,'wing');
    oval(X*.94,.014,j*.055,.007,.007,'#fff5cf',0,9,'wing');
   }
  }
 }else{
  oval(0,.002,0,.353,.003,'#28391d',0,14,'shadow');
  const shrub=type==='struik',flower=type==='salie'||type==='margriet';
  if(shrub)for(let i=0;i<14;i++){
   const a=i*2.4,d=.31*rnd();
   oval(d*cos(a),.24+rnd()*.16,d*sin(a),.216,.26,herb[i%3],.055,22);
  }
  for(let i=0;i<(shrub?64:34);i++){
   const a=i*2.4,d=rnd()*.27,h=.19+rnd()*.36+(shrub?.18:0),x=d*cos(a),z=d*sin(a);
   const root=[x,.026,z],bend=[x*1.26,h*.72,z*1.26];
   const tip=[x*1.65,h,z*1.65],w=shrub?.04:.014;
   rod(root,bend,w,pick(herb),.041,12,'blade');
   rod(bend,tip,w*.74,pick(herb),.118,12,'blade',.041);
  }
  if(flower)for(let i=0;i<9;i++){
   const a=i*2.4,d=.075+rnd()*.252,x=cos(a)*d,z=sin(a)*d,h=.44+rnd()*.32;
   rod([x*.55,0,z*.55],[x,h,z],.007,'#52773b',.09,14,'blade');
   if(type==='salie')for(let j=0;j<9;j++)
    oval(x+.017*cos(j*2.4),h+j*.023,z+.017*sin(j*2.4),.034-j*.002,.024,['#7b52aa','#a679cb','#c09fe0'][Math.floor(j/3)],.09+j*.003,13,'bud');
   else{
    for(let j=0;j<7;j++)oval(x+.045*cos(j*.898),h,z+.045*sin(j*.898),.028,.022,'#fff6de',.09,11,'bud');
    oval(x,h+.017,z,.027,.023,'#ffc340',.09,12,'bud');
   }
  }
 }
 return list;
}

