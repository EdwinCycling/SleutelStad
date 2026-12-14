import {roadRibbonFaces} from './world-junction.js';
import {bouwdoos} from './bouwdoos-manifest.js';

const part=(id,radius)=>{
 const m=bouwdoos.modules[id];
 return Object.freeze({id,main:'bouwdoos/'+m.glb,lite:'bouwdoos/'+m.lite,radius});
};
const pieces=Object.freeze({
 bank:part('bank',.75),lantaarn:part('lantaarn',.23),plantenbak:part('plantenbak',.70),
 fietsen:Object.freeze({id:'fietsen',main:'fietsenrek.glb',lite:'fietsenrek-light.glb',radius:1.04}),
 fontein:Object.freeze({id:'fontein',main:'stad/fontein-Lite.glb',lite:'stad/fontein-Lite.glb',radius:.83,scale:.60}),
 boekenkraam:Object.freeze({id:'boekenkraam',main:'leeshof/kraam.glb',lite:'leeshof/kraam-Lite.glb',radius:.86,scale:.82}),
 leestafel:Object.freeze({id:'leestafel',main:'stad/leestafel-Lite.glb',lite:'stad/leestafel-Lite.glb',radius:.68,scale:.84})
});
const styles=[
 {kind:'hof',labels:['Molenhof','Lindenhof','Korenhof'],paving:'#aa9178',deep:12.4,rx:4.7,rz:2.55,main:['fontein','bank','plantenbak','lantaarn','fietsen']},
 {kind:'markt',labels:['Boekenmarkt','Klinkermarkt','Kleine Markt'],paving:'#ad806c',deep:11.35,rx:5.25,rz:2.55,main:['boekenkraam','leestafel','lantaarn','fietsen','bank']},
 {kind:'tuin',labels:['Verborgen Tuin','Kastanjehof','Binnentuin'],paving:'#9d9a7a',deep:13.9,rx:3.85,rz:2.95,main:['plantenbak','bank','leestafel','plantenbak','lantaarn']},
];
const stableHash=id=>{
 let n=2166136261;
 for(const letter of id)n=Math.imul(n^letter.charCodeAt(0),16777619);
 return (n^(n>>>16))>>>0;
};
const distance=(p,a)=>Math.hypot(p[0]-a[0],p[1]-a[1]);
// Curated first three addresses; afterwards a seeded non-repeating walk
// through the style choices. This cache holds only one number per block.
const styleIndexes=[0,1,2];
function styleAt(index){
 while(styleIndexes.length<=index){
  const n=styleIndexes.length,prev=styleIndexes.at(-1);
  styleIndexes.push((prev+1+stableHash('sleutelstad:buurttype:v1:'+n)%2)%styles.length);
 }
 return styles[styleIndexes[index]];
}
export function makeCanalQuarter(index,point,bridges,recipe){
 const t=styleAt(index),value=stableHash(index+'|'+recipe.variant+'|'+recipe.houses[0].door);
 const [cx,cz0]=point(.49+(recipe.side*.024));
 const cz=cz0-t.deep,r=t.rx,h=t.rz,skew=recipe.side*.7;
 const plaza=[[cx-r,cz-h*.72],[cx-r+skew,cz+h],[cx+r,cz+h*.83],[cx+r-skew,cz-h]];
 const a=bridges[0],b=bridges[1],entryA=[a.x,a.z-3.1],entryB=[b.x,b.z-3.1];
 const routes=[
  [entryA,[a.x, a.z-5.8],[cx+r*.98,cz+h+1.6],[cx+r*.58,cz+h*.62],[cx+r*.40,cz+.76]],
  [entryB,[b.x-.64,b.z-6.1],[cx-r-1.10,cz+h+.72],[cx-r*.76,cz+h*.23],[cx-r*.47,cz+.62]]
 ];
 const surfaces=[{kind:'hof',color:t.paving,y:.065,layer:5,points:plaza}];
 const sampled=routes.map(line=>{
  const {points,faces}=roadRibbonFaces(line,t.kind==='markt'?1.26:1.10,.058,null,5);
  for(const face of faces)surfaces.push({kind:'steeg',color:t.paving,y:.058,layer:4,points:face.map(([x,,z])=>[x,z])});
  return points;
 });
 // Use stable places around the central walking area, not arbitrary coordinates.
 const slots=[
  [cx,cz-1.35],[cx+r*.69,cz-h*.51],[cx-r*.66,cz-h*.38],
  [cx+r*.50,cz-h*.68],[cx-r*.51,cz-h*.62],
  [cx+r*.70,cz+.13],[cx-r*.66,cz+.05],[cx+.2,cz-h*.71]
 ];
 const objects=[];
 t.main.forEach((id,n)=>{
  const piece=pieces[id],offset=n===0?0:1+((value+n*3)%7);
  const candidates=n===0?slots:[...slots.slice(offset),...slots.slice(1,offset)];
  for(const p of candidates){
   if(sampled.some(line=>line.some(a=>distance(p,a)<=piece.radius+.60)))continue;
   if(objects.some(a=>Math.hypot(p[0]-a.x,p[1]-a.z)<a.radius+piece.radius+.22))continue;
   objects.push({...piece,x:p[0],z:p[1],yaw:Math.PI*.5*((value+n)%4)});break;
  }
 });
 const name=index===0?'Molenhof':t.labels[(value+Math.floor(index/3))%t.labels.length];
 return {kind:t.kind,name,x:cx,z:cz,radius:r,depth:h,entries:[entryA,entryB],routes:sampled,surfaces,objects};
}
