const rc=(x0,x1,z0,z1)=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const COMO_LAKE_Y=-.20;
// The western Waterlint loop and homes occupy z=12–23; the Como entrance is centred at x=0.
export const inComoDistrict=(x,z)=>z>12&&x>=-26&&(z>=27||x>=-15);
export const COMO_ANCHORS=Object.freeze({
 porta:{id:'como-porta',label:'Porta Torre',x:0,z:19},fedele:{id:'como-fedele',label:'San Fedele',x:-9,z:37},
 duomo:{id:'como-duomo',label:'Duomo',x:5,z:47},broletto:{id:'como-broletto',label:'Broletto',x:10,z:47},
 cavour:{id:'como-cavour',label:'Piazza Cavour',x:0,z:57},werf:{id:'como-werf',label:'De Bouwdoos · Como',x:15.4,z:41,kind:'shop'},
 alimentari:{id:'como-alimentari',label:'Alimentari',x:15.4,z:35,kind:'shop'},libreria:{id:'como-libreria',label:'Libreria',x:-7.6,z:54.2,kind:'shop'},
 haven:{id:'como-haven',label:'Boothuis',x:-12.5,z:65.7},ruine:{id:'como-ruine',label:'Monte del Campanile',x:37,z:85.7}
});
// The entrance is on the street-facing x wall; the exterior threshold and
// shop floor share one footprint so camera movement never needs a teleport.
export const COMO_SHOPS=Object.freeze([
 {id:'como-alimentari',name:'Alimentari',x:17.6,z:35,w:4.4,d:4.3,inward:1,street:12.3,accent:'#ac593f'},
 {id:'como-werf',name:'De Bouwdoos',x:17.4,z:41,w:4,d:3.5,inward:1,street:12.7,accent:'#426a58'},
 {id:'como-libreria',name:'Libreria',x:-9.5,z:54.2,w:3.8,d:4,inward:-1,street:-6.45,accent:'#6c5549'}
].map(s=>({...s,doorX:s.x-s.inward*s.w/2,counterX:s.x+s.inward*.40})));
export function comoShopAllows(x,z,s){
 const dx=(x-s.doorX)*s.inward,dz=Math.abs(z-s.z);
 const reach=(s.doorX-s.street)*s.inward;
 if(dx>=-reach&&dx<=.48&&dz<=.64)return true;
 return dx>=.32&&dx<=s.w-.33&&dz<=s.d/2-.34;
}
export function comoFerryPose(time){
 const t=time*.105;
 return {x:-3.0+3.4*Math.cos(t),z:76+1.9*Math.sin(t),y:COMO_LAKE_Y-.36+.031*Math.sin(time*1.6),yaw:Math.atan2(-3.4*Math.sin(t),1.9*Math.cos(t))};
}
export const COMO_CITY_PATHS=Object.freeze([
 {width:5.4,points:[[0,10],[0,19],[0,25],[-1.2,32],[-3,40],[-2,46],[0,53],[0,58]]},
 {width:3.2,points:[[0,25],[-7,29.3],[-11.3,36],[-11.4,43],[-6.7,51],[0,55]]},
 {width:3.3,points:[[0,25],[8.4,30],[12.9,37],[13,44],[8.8,51],[0,55]]},
 {width:3.7,points:[[-19,61],[-14,62],[-8,61.7],[0,60],[9,61.7],[17,63],[22,62],[24,58]]},
 {width:3.1,points:[[13,43],[19,45],[23,47],[25,50]]}
]);
export const COMO_HILL=[ [25,50],[34.8,54.2],[35.8,55.6],[34.8,56.9],[27.4,59.9],[26.5,61.3],[27.4,62.9],[36.2,65.8],[36.8,67],[35.8,68.6],[28.2,71.8],[27.4,73.2],[28.3,74.9],[36.3,78.6],[37,81.4],[37,85.7] ];
export const COMO_GATE_IDS=['como-bocht-1','como-bocht-2','como-bocht-3','como-bocht-4'];
export const COMO_GATES=Object.freeze([1,4,7,10].map((i,n)=>{
 const [x,z]=COMO_HILL[i],[j,k]=COMO_HILL[i+1],a=Math.hypot(j-x,k-z);
 return {id:COMO_GATE_IDS[n],label:'Berghek '+(n+1),x,z,dx:(j-x)/a,dz:(k-z)/a};
}));
export const COMO_HUT_GATE={id:'como-boothuis-hek',label:'Boothuishek',x:-12.5,z:64.3,dx:0,dz:1};
export const COMO_RUIN_GATE={id:'como-ruine-deur',label:'Ruïnedeur',x:37,z:84.1,dx:0,dz:1};
export const COMO_BARRIERS=Object.freeze([...COMO_GATES,COMO_HUT_GATE,COMO_RUIN_GATE]);
export const COMO_HILL_START_Z=50, COMO_HILL_WIDTH=2;
function closest(x,z,line){
 let best={d:Infinity,s:0},at=0;
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b,l=Math.hypot(dx,dz),t=clamp(((x-a)*dx+(z-b)*dz)/(l*l),0,1);
  const gap=Math.hypot(x-a-dx*t,z-b-dz*t);
  if(gap<best.d)best={d:gap,s:at+l*t};
  at+=l;
 }
 return {...best,length:at};
}
export function comoHeight(x,z){
 const low=(z<19?Math.max(0,z-12)/7:Math.max(0,1-(z-19)/43))*1.12;
 const terrace=clamp((z-79.9)/3.2,0,1)*clamp((x-29.8)/3.4,0,1)*clamp((43.6-x)/3.4,0,1)*clamp((92-z)/2,0,1);
 if(terrace>=.999)return 9;
 const p=closest(x,z,COMO_HILL);
 if(x<24||z<50||p.d>5)return low+(9-low)*terrace;
 const hill=.36+8.65*p.s/p.length;
 const slope=low+(Math.max(low,hill)-low)*clamp((5-p.d)/3,0,1)*clamp((z-49.5)*.8,0,1);
 return slope+(9-slope)*terrace;
}
// A broad, continuous hillside under the approved walking profile. This
// is visual only, but stays below the path at every segment and landing.
export function comoHillGround(x,z){
 const walk=comoHeight(x,z);
 const trail=closest(x,z,COMO_HILL);
 const apron=clamp((trail.d-2.42)/4.3,0,1);
 const side=clamp((x-25)/7.0,0,1)*clamp((z-42)/8,0,1);
 const mass=(2.0+4.5*Math.exp(-((x-37)**2/420+(z-73)**2/330))+
  1.56*Math.exp(-((x-56)**2/260+(z-84)**2/400))+.41*Math.sin(x*.31+z*.28))*side;
 const v=walk+(Math.max(mass,walk)-walk)*apron;
 return v-(.095+.26*Math.exp(-trail.d*trail.d*.19));
}
function strip(points,width,color,kind){
 const o=[], h=width/2;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i],len=Math.hypot(c-a,d-b),u=(b-d)*h/len,v=(c-a)*h/len;
  for(let n=0,N=Math.ceil(len/.9);n<N;n++){
   const j=n/N,k=(n+1)/N,x=a+(c-a)*j,z=b+(d-b)*j,y=a+(c-a)*k,w=b+(d-b)*k;
   o.push({kind,color,y:.035,layer:2,points:[[x+u,z+v],[y+u,w+v],[y-u,w-v],[x-u,z-v]]});
  }
 }
 for(const [x,z] of points)o.push({kind,color,y:.036,layer:3,points:rc(x-h*.71,x+h*.71,z-h*.71,z+h*.71)});
 return o;
}
const piazza=[-7,7,52,61.4], fork=[10.9,14.4,42,45.5], hillCourt=[33.5,40.5,83,89.1],hut=[-14.15,-10.85,62,69];
const area=(b,kind,color,y=.045,layer=4)=>({kind,color,y,layer,points:rc(...b)});
export const COMO_SURFACES=Object.freeze([
 ...COMO_CITY_PATHS.flatMap((r,i)=>strip(r.points,r.width,i===0?'#aaa092':i===3?'#d2bda0':'#b8a792',i===3?'promenade':'steeg')),
 ...COMO_SHOPS.map(s=>area([Math.min(s.street,s.doorX),Math.max(s.street,s.doorX),s.z-.67,s.z+.67],'stoep','#c4b397')),
 ...strip(COMO_HILL,COMO_HILL_WIDTH,'#baa37d','bergpad'),
 area(piazza,'plaza','#c9b191'),area(fork,'plaza','#b6a58e'),area(hut,'steiger','#8b664b'),area(hillCourt,'ruine','#baaa8c'),
 area([-54,24,64,143],'como-water','#5c9ca3',COMO_LAKE_Y,-1)
]);
const inRect=(x,z,[a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d;
const passId=(b,state={})=>b.id===COMO_HUT_GATE.id?state.boothuis===true:b.id===COMO_RUIN_GATE.id?COMO_GATE_IDS.every(id=>state[id]===true):state[b.id]===true;
export const comoBarrierOpen=(id,state)=>{const b=COMO_BARRIERS.find(b=>b.id===id);return b?passId(b,state):false;};
export function comoAllows(x,z,state={}){
 if(z<=12)return false;
 const route=COMO_SHOPS.some(s=>comoShopAllows(x,z,s))||COMO_CITY_PATHS.some(p=>closest(x,z,p.points).d<=p.width/2-.16)||
  closest(x,z,COMO_HILL).d<=COMO_HILL_WIDTH/2-.13||[piazza,fork,hillCourt,hut].some(r=>inRect(x,z,r));
 if(!route)return false;
 return !COMO_BARRIERS.some(b=>{
  if(passId(b,state))return false;
  const dx=x-b.x,dz=z-b.z,n=Math.abs(dx*b.dx+dz*b.dz),s=Math.abs(-dx*b.dz+dz*b.dx);
  return n<.74&&s<(b===COMO_HUT_GATE?2:b===COMO_RUIN_GATE?4.7:2.1);
 });
}
