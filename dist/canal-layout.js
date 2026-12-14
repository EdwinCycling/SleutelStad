import {findAlley} from './city-find-alleys.js';
import {adventureStreet} from './city-adventure-streets.js';
import {makeCitySideStreet} from './city-side-streets.js';
import {cityBackstreets} from './city-network.js';
import {MAP_POCKET} from './city-expedition.js';
import {generate} from './world-code.js';
import {bouwdoos} from './bouwdoos-manifest.js';
import {makeCanalQuarter} from './canal-quarter.js';

// Position is in the existing city, signed by the same seed-based recipe system.
export const CANAL=Object.freeze({entryX:-13.65,entryZ:-35.2,span:27,pathOffset:3.3,waterHalf:1.55,last:10000});
const seed='SLEUTELSTAD';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const border=i=>i===0?CANAL.entryZ-CANAL.pathOffset:-36.9+generate(seed,i-1).exit*.48;
export const canalIndex=x=>clamp(Math.floor((CANAL.entryX-x)/CANAL.span),0,CANAL.last);
export function canalActiveIndexes(x){
 if(x>CANAL.entryX+15)return [];
 const i=canalIndex(x);
 return [i-1,i,i+1].filter(j=>j>=0&&j<=CANAL.last);
}
export function canalChunk(index){
 if(!Number.isSafeInteger(index)||index<0||index>CANAL.last)throw RangeError('Onbekende grachtbuurt');
 const {entryX,span,pathOffset,waterHalf}=CANAL,start=entryX-index*span,begin=border(index),end=border(index+1);
 const recipe=generate(seed,index),shift=recipe.side*(index%3===0?1.18:1.54);
 const point=t=>[start-t*span,begin+(end-begin)*(3*t*t-2*t*t*t)+Math.sin(Math.PI*t)**2*Math.sin(Math.PI*t*2)*shift];
 const spine=Array.from({length:28},(_,i)=>point(i/27));
 const surfaces=[];
 const push=(kind,color,y,layer,points)=>surfaces.push({kind,color,y,layer,points});
 function strip(kind,color,y,layer,min,max){
  for(let i=1;i<spine.length;i++){
   const [a,z]=spine[i-1],[b,q]=spine[i];
   push(kind,typeof color==='string'?color:color[(i+index)%color.length],y,layer,[[a,z+min],[b,q+min],[b,q+max],[a,z+max]]);
  }
 }
 strip('gracht','#547c80',.013,1,-waterHalf,waterHalf);
 for(const side of [-1,1]){
  const edge=(a,b)=>side===1?[a,b]:[-b,-a];
  strip('kade','#af9c87',.053,2,...edge(1.55,5.25));
  strip('klinker',['#aa9480','#b6a08b','#a7917c','#b29a83'],.057,3,...edge(pathOffset-.76,pathOffset+.76));
  strip('band','#7e7b6e',.06,4,...edge(1.55,1.68));
 }
 const bridges=[.255,.719].map((t,n)=>{
  const [x,z]=point(t+(index%3-1)*.025);
  const half=1.02, size=6.55;
  push('brug',n%2?'#a58263':'#b3a289',.069,5,[[x-half,z-size/2],[x-half,z+size/2],[x+half,z+size/2],[x+half,z-size/2]]);
  return {x,z,half,length:size};
 });
 const [x,z]=point(.52),plaza={x,z:z+6.05,rx:4.3,rz:2.55};
 const pocket=index<2||index%2===0;
 if(pocket)push('hof',index===1?'#ba9d84':'#c5a988',index<2?.058:.047,index<2?3:2,[[x-4.1,z+4.25],[x-3.45,z+8.1],[x+3.06,z+8.57],[x+4.2,z+4.8]]);
 const prop=(id,dx,dz,yaw,radius)=>{
  const item=bouwdoos.modules[id];
  return {id,x:x+dx,y:.058,z:plaza.z+dz,yaw,radius,main:'bouwdoos/'+item.glb,lite:'bouwdoos/'+item.lite};
 };
 const bench=index<2?prop('bank',.75,1.52,Math.PI,.91):null;
 const quay=bench?{y:bench.y,props:index===1?[bench,prop('lantaarn',-1.42,1.69,0,.24),prop('plantenbak',2.30,1.57,0,.7)]:[bench,prop('plantenbak',-1.45,1.65,0,.7)],resident:index<2?{
  id:index===0?'imre':'ravi',name:index===0?'Imre':'Ravi',seat:bench,
  palette:index===0?{'buurtbewoner.Jas':'#305c50','buurtbewoner.Jas.001':'#305c50'}:{'buurtbewoner.Jas':'#845831','buurtbewoner.Jas.001':'#845831','buurtbewoner.Broek':'#3e4c63','buurtbewoner.Broek.001':'#3e4c63'},
  hint:index===0?'Steek de brug over naar het Molenhof. Aan de andere kant van het hof is nog een steeg terug naar de kade.':'Voor de boekenkraam steek je de brug over. Ga in de Boekenmarkt iets verder het plein op.'
 }:null}:null;
 if(index===2)push('hof','#b59a79',.061,4,MAP_POCKET);
 const quarter=makeCanalQuarter(index,point,bridges,recipe);
 surfaces.push(...quarter.surfaces);
 const network=cityBackstreets(index,quarter,spine);
 for(const a of network)surfaces.push(...a.surfaces);
 const parcels=recipe.houses.map((h,n)=>{
  const [x0,z0]=point(.16+n*.132);
  return {...h,x:x0,z:z0+(n%2?7.2:-7.1),facing:n%2?-1:1};
 }).filter(p=>!pocket||Math.abs(p.x-plaza.x)>3.6||p.facing===1)
  .filter(p=>!quarter.routes.some(line=>line.some(([x,z])=>Math.abs(p.x-x)<2.13&&Math.abs(p.z-z)<2.05)));
 const homes=network.find(street=>street.kind==='woonstraat');
 if(homes)for(const [n,at] of [2,3,4].entries()){
  const [x,z]=homes.points[at];
  const base=recipe.houses[(index+n*2)%recipe.houses.length];
  parcels.push({...base,x,z:z-4.45,facing:1,floors:1+(base.facade+n+index)%2,street:'woonstraat'});
 }
 const sideStreet=makeCitySideStreet(seed,index,network,parcels);
 if(sideStreet){
  const {parcels:frontages,...street}=sideStreet;
  surfaces.push(...street.surfaces);
  parcels.push(...frontages);
  network.push(street);
  const adventure=adventureStreet(seed,index,spine,parcels);
  if(adventure){
   const alley=findAlley(index,adventure);network.push(adventure,alley);surfaces.push(...adventure.surfaces,...alley.surfaces);
  }
 }
 return {index,spine,bridges,surfaces,parcels,plaza,quarter,quay,network};
}

const cache=new Map();
export function canalGetChunk(i){
 if(!cache.has(i)){
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(i,canalChunk(i));
 }
 return cache.get(i);
}
function inside(x,z,p){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j],[c,d]=p[i];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
export function canalQuarterAt(x,z){
 if(x>CANAL.entryX||x<CANAL.entryX-(CANAL.last+1)*CANAL.span)return null;
 const q=canalGetChunk(canalIndex(x)).quarter;
 return q.surfaces.some(s=>inside(x,z,s.points))?q:null;
}
export function canalCanWalk(x,z){
 if(x>CANAL.entryX+.001||x<CANAL.entryX-(CANAL.last+1)*CANAL.span)return false;
 const here=at=>canalGetChunk(canalIndex(at)).surfaces.some(s=>
  (s.kind==='brug'||s.kind==='kade'||s.kind==='hof'||s.kind==='steeg'||s.kind==='achterstraat')&&inside(at,z,s.points));
 const seam=(CANAL.entryX-x)/CANAL.span;
 return here(x)||(Math.abs(seam-Math.round(seam))<1e-8&&here(x-.00001));
}
