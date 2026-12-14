// World coordinates in metres. Positive path distance points towards -Z.
export const center=(market,s)=>market?0:1.75*(1-Math.cos(Math.PI*Math.max(0,Math.min(1,(s-3)/13))));
export const end=18;
export function layout(market){
 const list=[];
 function put(id,x,s,yaw=0,y=0){list.push({id,x,y,z:-s,yaw});}
 function front(x,s,yaw,row,roof){
  const c=Math.cos(yaw),a=Math.sin(yaw);
  row.forEach((id,i)=>{
   const u=2.4*(i-(row.length-1)/2);
   const X=x+c*u,S=s+a*u;
   put(id,X,S,yaw);
   put(i%3===1?'balkon':'boven',X,S,yaw,3.2);
   put(roof,X-2.4*a,S+2.4*c,yaw,6.4);
  });
  for(const sign of [-1,1])for(const h of [0,3.2]){
   const u=sign*row.length*1.2;
   put('zijmuur',x+c*u-2.4*a,s+a*u+2.4*c,yaw+sign*Math.PI/2,h);
  }
 }
 for(const sign of [-1,1]){
  const yaw=-sign*Math.PI/2;
  for(let i=0;i<(market?2:4);i++){
   const s=2.4+i*4.8;
   const x=center(market,s)+sign*(market?2.45:5);
   front(x,s,yaw,market?['pui',i?'pui':'deur']:i%2?['raam','deur']:['deur','raam'],market?'mansarde':i%2?'platdak':'dakpannen');
   if(!market){
    for(let j=0;j<7;j++)put(['struik','gras','salie','margriet'][j%4],x-sign*.55,s+(i%2?sign:-sign)*1.15+(j-3)*.29,yaw);
    if(i%2===(sign===1?1:0))put('linde',x-sign*1.83,s+.5);
   }
  }
  if(market){
   front(sign*6,15, yaw,['pui','raam','deur','pui'],'platdak');
   put('kraam',sign*3.5,14,yaw*.7);
   put('linde',sign*4.4,18);
   put('plantenbak',sign*1.83,7.1,yaw);
  }
 }
 const x=center(market,end);
 front(x,21.6,0,market?['pui','pui','deur','raam','pui']:['raam','deur','raam','deur'],'dakpannen');
 put('bank',x+2.7,20.45);put('plantenbak',x-2.7,20.45);put('lantaarn',x+1.45,20.5);
 // Keep the market entry and its steps clear; the next shopfront is ornamental.
 put('lantaarn',market?-1.65:-2.05,market?5.75:3.85);
 if(market)put('fontein',-2.35,17.9);
 else put('fietsenrek',x-2.62,17,Math.PI/2);
 return list;
}
export function tiles(market){
 const faces=[];
 function tile(x,s,w,d,color,layer,curve=false){
  const pt=(u,v)=>[u+(curve?center(market,v):0),0,-v];
  faces.push({color,layer,detail:layer>1,pts:[pt(x,s),pt(x+w,s),pt(x+w,s+d),pt(x,s+d)]});
 }
 tile(-40,-40,80,80,market?'#a88b73':'#acaaa2',0);
 for(let i=-6;i<49;i++){
  const s=i*.45, square=market&&i>=22;
  if(!market)tile(-1.68,s,3.36,.45,'#864b3e',1,true);
  const n=square?8:market?5:4,w=square?.8:market?.49:.417;
  for(let j=-n;j<n;j++){
   const x=j*w;
   const pal=square?['#dbcdb6','#d3c4b1','#cbbca6']:market?['#c19a75','#cea481','#bb9070']:['#b2634b','#bc6a50','#a75643'];
   tile(x+.008,s+.008,w-.016,.434,pal[Math.abs(i*7+j*11+i*j)%3],2,true);
  }
  if(!market)for(const a of [-1,1])for(let j=0;j<8;j++)
   tile((a>0?1.68:-2.11)+a*j*.43,s,.414,.43,j?'#c9c5bb':'#eadbc4',2,true);
 }
 return faces;
}
