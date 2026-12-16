import {createWaterlintHome} from './waterlint-homes.js';
import {roadRibbonFaces} from './world-junction.js';
import {curveSamples} from './bends.js';

export const WATERLINT_STATION='straat-waterlint-wijkbord';
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];

// A layout recipe in city metres. Both entries attach to the existing Apple Gate alley.
export function planWaterlint(index,alley,recipe){
 if(index!==0||!alley)return null;
 const joins=[alley.points[3],alley.points.at(-4)];
 const canalZ=7.6,west=-38.7,east=-15.3;
 const waterControls=[[west,canalZ+.55],[-33,canalZ],[-26,canalZ-.44],[-20,canalZ], [east,canalZ+.55]];
 const river=curveSamples(waterControls,4),surfaces=[];
 const surface=(kind,color,y,layer,points)=>surfaces.push({kind,color,y,layer,points,waterlint:true});
 function ribbon(kind,color,y,layer,points,width){
  for(const f of roadRibbonFaces(points,width,y,null,1).faces)surface(kind,color,y,layer,f.map(([x,,z])=>[x,z]));
 }
 const roads=[
  {kind:'waterlint-doorsteek',points:curveSamples([joins[0],[-22.4,-3.4],[-20.4,-.7],[-20.4,4.35]],4),width:1.04},
  {kind:'waterlint-doorsteek',points:curveSamples([joins[1],[-34,-3.8],[-35.8,-1.45],[-35.8,4.35]],4),width:1.05},
  {kind:'waterlint-kade',points:curveSamples([[-37.1,4.8],[-34,4.05],[-27,3.55],[-22,4],[-18.4,4.62]],4),width:1.22},
  {kind:'waterlint-kade',points:curveSamples([[-36.9,10.7],[-33,11.02],[-27.3,11.85],[-22.1,11.00],[-18.6,10.82]],4),width:1.32},
  {kind:'waterlint-woonstraat',points:curveSamples([[-35.8,11],[-35.3,15.2],[-32.15,17.42],[-26.1,18.05],[-21.76,16.35],[-20.4,13.4],[-20.4,10.8]],4),width:1.38}
 ];
 ribbon('gracht','#447f85',.017,10,river,1.34);
 for(const d of [-1,1]){
  const bank=river.map(([x,z])=>[x,z+d*1.43]);
  ribbon('band','#7a7061',.046,11,bank,.16);
  ribbon('border','#99a174',.035,10,bank.map(([x,z])=>[x,z+d*.43]),.28);
 }
 for(const r of roads){
  ribbon('achterstraat','#9d8a76',.056,11,r.points,r.width);
  ribbon('klinker',r.kind==='waterlint-woonstraat'?'#ad8273':'#b89f84',.060,12,r.points,r.width*.67);
 }
 for(const [x,z] of [[-18.4,4.62],[-18.6,10.82],[-37.1,4.8],[-36.9,10.7]])surface('hof','#b59c80',.055,11,rect(x-.73,z-.75,x+.73,z+.75));
 const bridges=[{x:-35.8,z:7.6,half:.94,length:7.55,deck:'#947654'},{x:-20.4,z:7.65,half:1.11,length:7.38,deck:'#aba79b'}];
 for(const b of bridges)surface('brug',b.deck,.073,13,rect(b.x-b.half,b.z-b.length/2,b.x+b.half,b.z+b.length/2));
 // Houses sit in planted yards, not on the walking ribbons.
 const parcels=[[-31.9,21.03,1],[-29.5,21.03,2],[-27.1,21.03,2],[-24.7,21.03,2],[-22.3,20.55,2],
  [-31.15,-.02,1],[-28.68,-.02,2],[-26.21,-.02,1]].map(([x,z,floors],n)=>{
  const base=recipe.houses[(n+1)%recipe.houses.length];
  const house={...base,id:'waterlint-huis-'+n,x,z,floors,facing:n<5?-1:1,architecture:'modern',modernSlot:n,street:'waterlint-modern',
   houseSlot:n+2,rowSlot:n,parcelWidth:n<4?2.4:2.28,parcelDepth:2.90};
  const front=z+house.facing*1.48;
  const near=front+house.facing*1.85;
  surface('tuin',['#89986e','#8d996c','#859263'][n%3],.043,10,rect(x-1.11,Math.min(front,near),x+1.11,Math.max(front,near)));
  surface('klinker','#a89583',.048,11,rect(x-.28,Math.min(front,near),x+.28,Math.max(front,near)));
  return house;
 });
 const homes=parcels.map(createWaterlintHome).filter(Boolean);
 for(const h of homes)surfaces.push(...h.surfaces.map(s=>({...s,waterlint:true})));
 const station={id:WATERLINT_STATION,label:'wijkbord',screen:'Waterlint · wijkbord',x:-28.2,z:12.15,schoolOnly:true};
 const greens=[
  [-17.2,3.14,'wilg'],[-37.82,10.2,'wilg'],[-31.9,13.7,'boom'],[-22.3,14.4,'boom'],
  [-32.2,9.34,'riet'],[-29.3,9.07,'riet'],[-24.1,8.94,'riet'],[-17.85,9.65,'riet'],
  [-33.55,5.67,'riet'],[-28.7,5.42,'riet'],[-24.33,5.46,'riet'],[-16.55,6.25,'riet']
 ].map(([x,z,kind])=>({x,z,kind}));
 return {name:'Waterlint',index,x:-27.3,z:11.85,extent:[west,east,-6.43,23.2],river,joins,bridges,surfaces,parcels,roads,station,greens,homes};
}
