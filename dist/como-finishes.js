import {comoAllows,comoHeight} from './como-layout.js';
const fract=x=>x-Math.floor(x);
const clamp=x=>Math.max(0,Math.min(1,x));
const {sin,cos,hypot,floor,abs,PI}=Math;
const wobble=(a,b)=>.55*sin((a+2*b)*PI*2)+.32*sin((3*a-b)*PI*2)+.13*cos((6*a+4*b)*PI*2);
function grainAt(u,v,scale){
 const x=u*scale,y=v*scale,i=floor(x),j=floor(y),a=fract(x),b=fract(y);
 const hash=(k,l)=>fract(sin(((k+scale)%scale)*13.71+((l+scale)%scale)*17.12)*43758.545)*2-1;
 const f=a*a*(3-2*a),g=b*b*(3-2*b);
 return (1-g)*((1-f)*hash(i,j)+f*hash(i+1,j))+g*((1-f)*hash(i,j+1)+f*hash(i+1,j+1));
}
export function surfaceProfile(kind){
 if(kind==='steeg')return 'porfier';
 if(kind==='bergpad')return 'grind';
 if(kind==='ruine')return 'masonry';
 if(kind==='soil'||kind==='hillside')return 'ground';
 if(['tile','promenade','plaza','stoep','shore-cap','shore-stone'].includes(kind))return 'flagstone';
 return null;
}
export function finishRelief(type,u,v){
 u=fract(u);v=fract(v);
 const grain=grainAt(u,v,53),cloud=grainAt(u,v,8);
 if(type==='wood'){
  const warp=.008*cos(u*PI*2)+.003*sin(4*u*PI*2);
  const x=.5+.09*sin(u*PI*2)+.042*cos(3*u*PI*2);
  const fibers=grainAt(x,fract(v+warp),91);
  const pore=grainAt(x*.42,fract(v+warp),40);
  return clamp(.81+.12*fibers+.050*pore+.055*cloud+.022*wobble(u,v));
 }
 if(type==='plaster')return clamp(.80+.086*cloud+.055*grain+.023*wobble(u,v));
 if(type==='grind'||type==='ground'){
  const grit=.085*grainAt(u,v,35);
  return clamp((type==='grind'?.74:.63)+.115*cloud+grit+.091*grain);
 }
 if(type==='porfier'||type==='masonry'){
  const cols=type==='porfier'?9:4,rows=type==='porfier'?10:6;
  const vy=v*rows+.055*wobble(u,v),r=floor(vy);
  const xx=u*cols+(r%2)*.49+.049*wobble(v,u);
  const dx=abs(fract(xx)-.5),dy=abs(fract(vy)-.5),edge=Math.max(dx,dy);
  const joint=clamp((.505-edge)*17);
  const m=fract(sin((floor(xx)+cols*3)%cols*63.1+((r+rows)%rows)*11.3)*43758.54);
  return clamp(.29+joint*(.42+.18*m+.07*grain+.09*wobble(u,v)));
 }
 return clamp(.76+.135*cloud+.085*grain+.05*grainAt(u,v,16));
}
export function comoVerge(points,progress){
 const list=[];
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i],len=hypot(c-a,d-b),nx=(b-d)/len,nz=(c-a)/len;
  for(let n=0,N=Math.ceil(len/.87);n<N;n++)for(const side of [-1,1]){
   const j=(n+.42)/N,seed=(i*41+n*11+side*7)%89;
   const setback=(1.14+abs(sin(seed*8.13))*.72)*side,x=a+(c-a)*j+nx*setback,z=b+(d-b)*j+nz*setback;
   if(z<51||z>=82.65||comoAllows(x,z,progress))continue;
   list.push({x,z,y:comoHeight(x,z),kind:seed%4===0?'fern':seed%3===0?'flowers':'rock',scale:.10+((seed+91)%11)*.020,yaw:seed*2.399});
  }
 }
 return list;
}
