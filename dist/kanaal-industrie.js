const themes={
 drukkerij:['drukinkt','#805e4f','#bfa373'], weverij:['garen','#556b83','#b9ac86'],
 fietsen:['velgen','#425356','#9ea693'], keramiek:['aardewerk','#ab644b','#e2be86'],
 klokken:['wijzerplaten','#6e5743','#c1ab72'], chocolade:['blikken','#76513d','#b99b62'],
 lampen:['lamphuizen','#547a76','#e4c57c'], papier:['papierrollen','#746776','#d8caa6'],
 radio:['radiokasten','#5c6e56','#ad9471'], meubels:['hout','#946a4c','#caab83'],
};
const cache=new WeakMap();
export function factoryFurnishing(p){
 if(cache.has(p))return cache.get(p);
 const [theme,main,accent]=themes[p.id]??['voorraad','#797263','#bdad88'];
 const list=[];
 for(const side of [-1,1]){
  const x=side<0?p.left+.58:p.right-.58;
  if(Math.abs(x-p.doorX)<=1.20)continue;
  for(let n=0;n<6;n++){
   const z=p.front+1.02+(p.depth-2.03)*n/5;
   if(z>p.back-.46)continue;
   if(p.route){if(p.route.walls.some(b=>Math.abs(z-b.z)<.43))continue;
    if(side<0&&z>p.back-.90)continue;
   }
   if([p.station,...(p.route?.stations??[])].some(s=>Math.abs(x-s.x)<=1.16&&Math.abs(z-s.z)<=.95))continue;
   if(p.route?.key&&Math.abs(x-p.route.key.x)<.75&&Math.abs(z-p.route.key.z)<.55)continue;
   list.push({x,z,side,theme,main,accent,phase:n,width:.26,depth:.51});
  }
 }
 cache.set(p,list);return list;
}
const detailed=new Set(['glas','wand','hoek','laadpoort','schoorsteen','kop-links','kop-rechts','dakrand','dakhoek','zaagtand']);
export function factoryDetailVariant(name,distance,webgl){
 return name+(webgl&&distance<=13&&detailed.has(name)?'':'-Lite')+'.glb';
}
export const isDutchCanalWater=s=>s.kind==='gracht'&&s.layer===1&&!s.paris&&!s.park&&!s.waterlint;
export function canalIndustrialDetails(area){
 const {index,spine,bridges}=area,walls=[],posts=[],reeds=[],moorings=[];
 for(let i=1;i<spine.length;i++){
  const [a,z]=spine[i-1],[b,q]=spine[i];
  for(const s of [-1,1])walls.push({a,z:z+s*1.548,b,q:q+s*1.548,s,j:i});
  if(i<4||i>23)continue;
  const x=(a+b)*.5,v=(z+q)*.5;
  if(bridges.some(t=>Math.abs(t.x-x)<=t.half+.53))continue;
  const side=(i+index)%2===0?1:-1;
  if(i%5===1)posts.push({x,z:v+side*1.455,side,seed:i+index});
  if(i%3===0)reeds.push({x,z:v+side*(1.34+.055*(i%3)),side,seed:i+index*47});
  if(!moorings.length&&i>8&&i<21&&(index<12||index%2===1)&&
    bridges.every(t=>Math.abs(t.x-x)>t.half+2.42)&&
    Math.abs(q-z)<.37&&[spine[i-2],spine[i+1]].every(p=>Math.abs(p[1]-v)<.66))
   moorings.push({x,z:v+side*.52,yaw:Math.atan2(b-a,q-z),side});
 }
 return {walls,posts,reeds,moorings};
}
const machineCache=new WeakMap();
export function factoryMachines(p){
 if(machineCache.has(p))return machineCache.get(p);
 const [theme,main,accent]=themes[p.id]??['voorraad','#797263','#bdad88'];
 const width=p.route?1.12:1.55,depth=p.route?.72:.90;
 const positions=p.route?
  [[p.right-1.42,p.back-1.00]]:
  [p.z+.64,p.z-.85,p.front+1.91,p.back-1.85]
   .flatMap(z=>[p.left+1.68,p.right-1.68].sort((a,b)=>Math.abs(b-p.doorX)-Math.abs(a-p.doorX)).map(x=>[x,z]));
 const site=positions.find(([x,z])=>Math.abs(x-p.doorX)>width/2+.63&&
  [p.station,...(p.route?.stations??[])].every(t=>Math.abs(x-t.x)>=width*.5+.45||Math.abs(z-t.z)>=depth*.5+.31));
 const list=site?[{x:site[0],z:site[1],width,depth,theme,main,accent}]:[];
 machineCache.set(p,list);return list;
}
