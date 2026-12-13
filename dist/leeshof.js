import {touchesFootprint} from './street-assets-layout.js';
import {generate} from './world-code.js';
export function readingCourt(seed){
 const plan=generate(seed,0,4), market=plan.variant==='passage', garden=plan.variant==='tuin';
 const parts=[],blocks=[];
 const put=(id,x,z,yaw=0,y=0)=>parts.push({id,x,z,yaw,y});
 const block=(x,z,w,d,yaw=0)=>blocks.push({x,z,w,d,yaw});
 const east=-Math.PI/2;
 // A 7.2 m shell, facing the atrium. All entrances use the same 1.69 m opening.
 for(let j=-1;j<=1;j++){
  put(j?'nis':'entree',18,5+j*2.4,east);
  put('wand',25.2,5+j*2.4,-east);
  for(const side of [-1,1])put(j===-1?'nis':'wand',21.6+j*2.4,5+side*3.6,side<0?Math.PI:0);
  for(let k=-1;k<=1;k++)put('parket',21.6+j*2.4,5+k*2.4);
  put('platdak',21.6,5+j*2.4,east,3.2);
 }
 for(let j of [-1,1]){
  block(18.15,5+j*2.22,.37,2.76);
  block(21.6,5+j*3.45,7.2,.34);
  for(let k=0;k<3;k++){
   const x=20.66+1.59*k;
   put('kast',x,5+j*3.059,j<0?0:Math.PI);block(x,5+j*3.059,1.58,.43);
  }
  put('kast',24.64,5+j*2.05,east);block(24.64,5+j*2.05,.45,1.58);
  put('hanglamp',22.27,5+j*1.546,0,2.34);
 }
 put('hanglamp',20.07,5,0,2.34);
 put('balie',23.5,5,east);block(23.5,5,.921,2.42);block(25.05,5,.39,7.2);
 put('poort',9.37,5,east);
 for(let j of [-1,1]){
  block(9.52,5+1.51*j,.46,1.046);
  put('muur',9.45,5+3.2*j,east);block(9.6,5+3.2*j,.38,2.4);
  const start=market?3.99:garden?2.19:1.62;
  let x=9.67,z=5+j*start;
  for(let i=0;i<4;i++){
   const dz=market?0:garden?[.82,.87,.12,0][i]:[.45,.66,1.04,.16][i];
   const dx=Math.sqrt(2.4**2-dz**2),yaw=Math.atan2(-j*dz,dx);
   put('muur',x+dx/2,z+j*dz/2,yaw+(j>0?Math.PI:0));
   block(x+dx/2,z+j*(dz/2+.135),2.4,.367,yaw);
   x+=dx;z+=j*dz;
  }
 }
 if(market){
  for(const j of [-1,1]){put('kraam',13.26,5+2.93*j,j<0?0:Math.PI);block(13.26,5+2.93*j,2.26,1.06);}
 }else{
  put('bank',14.55,2.59);block(14.55,2.59,1.81,.63);
  for(let k=0;k<2;k++){put('plantenbak',13.93+1.55*k,7.28);block(13.93+1.55*k,7.28,1.41,.74);}
 }
 put('lantaarn',16.62,2.11);block(16.62,2.11,.36,.36);
 for(const x of [15.91,16.56]){put('nietje',x,7.93,east);block(x,7.93,.214,1.041);}
 return {parts,blocks,market,garden,label:market?'Boekenplein':garden?'Leeshof':'Boekensteeg'};
}
export function courtFree(c,x,z,r=.22){
 if(x<=7.55)return true;
 if(x>25.2||z<.86||z>9.14)return false;
 if(x<9.76&&Math.abs(z-5)>(x<9.15?2.49:.99-r))return false;
 return !c.blocks.some(b=>touchesFootprint(x,z,b,r));
}

