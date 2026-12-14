import {roadRibbonFaces} from './world-junction.js';
import {curveSamples} from './bends.js';

export const PARKLUS_STATION='straat-parklus-parkbord';
// Control points traced in the 1218 × 946 reference sent by Edwin. The label
// layer, pin markers and private addresses are deliberately not reproduced.
const px=([u,v])=>[-53.2-(u-122)*.090,9+(v-10)*.092];
const waterPixels=[
 [[385,260],[376,249],[343,269],[306,292],[259,311],[213,328],[176,345],[165,370],[190,454],[215,530],[226,592],[254,685],[290,790],[322,858],[381,901],[425,929],[482,924],[545,886],[616,865],[714,841],[781,823],[848,798],[943,757],[1046,709],[1161,666]],
 [[413,276],[451,296],[483,296],[478,325],[488,389],[505,448],[521,509],[550,551],[580,553],[629,527],[671,506],[701,482],[727,475],[751,491],[782,532],[807,580],[830,638],[856,713],[859,754],[841,784]],
 [[483,296],[522,280],[551,267],[561,250],[547,219],[532,193],[532,164],[554,142],[598,130],[632,120]],
 [[676,104],[713,94],[765,79],[821,64],[880,56],[920,37]]
];
const roadPixels=[
 [[119,327],[154,305],[208,292],[252,268],[310,236],[368,215],[445,203],[480,187],[529,153],[572,110],[623,97],[683,87],[765,76],[829,62],[913,37],[960,28]],
 [[139,335],[156,401],[181,464],[200,524],[216,603],[237,670],[263,729],[290,789],[321,855],[366,903],[426,920]],
 [[229,361],[299,335],[304,327],[294,295],[270,256],[252,268]],
 [[229,361],[248,419],[271,488],[296,555],[326,603],[364,640],[402,679],[373,736],[353,796],[388,837],[429,862],[453,876],[477,861],[511,822],[548,796],[612,780],[670,753],[687,731],[681,702],[651,674],[637,632],[621,582]],
 [[271,488],[306,473],[330,453],[367,420],[405,369],[435,334],[403,302],[387,286],[364,312],[340,351],[311,391],[317,409],[330,453],[350,500],[380,540],[414,571],[453,600],[494,627]],
 [[259,459],[307,449],[330,453]], [[305,514],[344,503],[350,500]],
 [[340,658],[363,621],[391,601],[426,579],[450,551]],
 [[306,722],[336,708],[360,711],[382,736]], [[450,672],[425,704],[402,742],[387,775]],
 [[453,600],[477,579],[531,535],[503,507],[475,477],[449,451],[430,434],[414,451],[413,473],[425,498]],
 [[494,627],[522,650],[553,675],[566,717],[565,754],[548,796]],
 [[494,627],[544,609],[589,597],[621,582],[658,570],[700,556],[749,543],[770,566],[800,615],[808,657],[822,711],[791,738],[740,758],[708,779],[687,731]],
 [[637,632],[651,674],[694,660],[741,649],[786,636],[802,630],[857,620],[896,603],[938,586]],
 [[681,702],[725,688],[771,677],[808,657]],
 [[628,124],[649,173],[675,220],[697,272],[720,305],[696,325],[652,329],[618,341],[592,319],[572,277],[550,226]],
 [[697,272],[750,253],[787,240],[822,228],[839,207],[818,180],[801,149],[787,110],[782,84]],
 [[704,143],[720,171],[741,209],[778,198],[817,180]],
 [[821,228],[861,207],[898,196],[940,179],[977,165]],
 [[892,75],[916,108],[932,147],[940,179],[962,225],[986,265],[1003,308],[1021,352],[1043,402],[1063,450],[1086,498],[1108,549],[1119,578],[1084,596],[1032,619],[991,633],[948,654],[923,638],[897,603],[872,546],[849,489],[821,437],[796,395],[771,354]],
 [[720,305],[749,322],[771,354],[811,340],[854,324],[897,306],[939,288],[986,265]],
 [[796,395],[838,375],[880,363],[926,341],[967,324],[1003,308]],
 [[821,437],[855,422],[886,434],[894,461],[870,475],[849,489],[897,474],[931,455],[977,437],[1023,425],[1043,402]],
 [[872,546],[915,532],[953,514],[994,494],[1040,480],[1063,450]],
 [[931,455],[953,514],[974,558],[991,603],[1003,624]],
 [[1023,425],[1040,480],[1059,525],[1084,596]],
 [[890,103],[915,90],[957,61],[976,94],[990,132],[977,165]],
];
const vegetationPixels=[[418,249],[471,281],[575,253],[565,194],[617,119],[676,420],[562,489],[602,502],[655,489],[687,456],[737,436],[788,466],[795,510],[859,606],[876,672],[918,701],[959,713],[1015,686],[1063,661],[1125,627],[853,755],[812,760],[762,798],[627,847],[486,882],[424,896],[376,875],[313,818],[251,669],[219,566],[169,412],[196,339],[245,331],[946,64],[1009,144],[1020,220],[1063,304],[1094,424]];
const buildingsPixels=[[240,381],[257,410],[280,458],[296,489],[309,535],[343,567],[361,565],
 [363,375],[386,358],[408,330],[379,414],[393,477],[411,521],[431,514],[447,495],
 [364,674],[391,660],[414,636],[463,553],[485,536],[507,565],[514,589],[470,690],[449,712],[429,747],
 [431,812],[465,801],[494,778],[526,766],[509,727],[498,700],[537,651],[563,624],
 [632,605],[640,644],[668,613],[700,602],[734,586],[754,611],[777,675],[789,703],[755,721],[718,739],
 [608,286],[604,245],[615,213],[639,200],[654,232],[660,271],[689,290],[733,282],
 [757,229],[781,218],[766,158],[798,135],[820,118],[848,111],[884,105],[868,150],[895,146],[925,123],
 [856,230],[887,218],[925,216],[944,250],[893,260],[861,278],[820,297],
 [798,366],[847,359],[913,342],[949,334],[986,349],[1011,382],[983,413],
 [854,402],[908,416],[946,405],[884,493],[918,489],[961,471],[989,462],
 [922,556],[947,585],[968,613],[1007,580],[1030,561],[1059,549],[1044,515],[1090,572]];
export const PARK_MARKS=Object.freeze({
 school:px([609,351]),play:px([819,736]),club:px([433,228]),sign:px([676,382]),park:px([682,453])
});
const greens=[
 [[390,261],[457,191],[530,155],[609,123],[636,157],[573,256],[512,309],[488,332],[419,299]],
 [[506,462],[536,424],[598,404],[654,356],[692,355],[782,452],[809,530],[842,616],[864,685],[894,697],[951,692],[1066,642],[1151,606],[1161,668],[1054,712],[926,769],[846,803],[784,812],[838,755],[825,677],[795,603],[770,532],[737,482],[701,493],[651,523],[583,557],[544,556],[521,515]]
];

const edge=(poly,x,right)=>{
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],aIn=right?a[0]>=x:a[0]<=x,bIn=right?b[0]>=x:b[0]<=x;
  if(aIn)result.push(a);
  if(aIn!==bIn){const t=(x-a[0])/(b[0]-a[0]);result.push([x,a[1]+(b[1]-a[1])*t]);}
 }
 return result;
};
const distanceTo=(x,z,path)=>Math.min(...path.slice(1).map(([b,d],i)=>{
 const [a,c]=path[i],dx=b-a,dz=d-c;
 const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(x-a-t*dx,z-c-t*dz);
}));
const water=waterPixels.map(p=>curveSamples(p.map(px),4));
const roads=roadPixels.map(p=>curveSamples(p.map(px),3));
// Both connectors join the existing game network; the trace itself is not bent around it.
const connectors=[
 [[-60.22,-4.59],[-60.1,.2],[-58.5,4.0],[-60.38,11.3],px([229,361])],
 [[-88.12,-4.11],[-90.0,.6],[-92.9,5.55],[-94.0,12.4],[-94.7,17.1],px([529,153])]
].map(p=>curveSamples(p,5));
const paths=roads.concat(connectors);
const surfaces=[];
function strip(kind,color,y,layer,line,width){
 for(const f of roadRibbonFaces(line,width,y,null,1).faces)surfaces.push({kind,color,y,layer,points:f.map(([x,,z])=>[x,z])});
}
const estate=[[119,326],[165,303],[250,270],[367,213],[470,189],[561,114],[672,87],[815,61],[954,12],[1001,45],[1043,153],[1106,330],[1148,518],[1153,660],[1130,727],[1022,780],[935,802],[841,817],[730,851],[641,879],[545,897],[467,937],[411,945],[361,920],[322,875],[276,788],[238,695],[219,613],[209,519],[170,426]];
surfaces.push({kind:'parkgras',color:'#adb789',y:.010,layer:14,points:estate.map(px)});
for(const p of greens)surfaces.push({kind:'parkgras',color:'#91a779',y:.026,layer:15,points:p.map(px)});
for(const line of water)strip('parkwater','#538e92',.037,16,line,1.19);
function walkStrip(line,width,color,y,layer){
 for(const f of roadRibbonFaces(line,width,y,null,1).faces){
  const [x,z]=[f.reduce((a,p)=>a+p[0],0)/f.length,f.reduce((a,p)=>a+p[2],0)/f.length];
  const bridge=water.some(l=>distanceTo(x,z,l)<1.17);
  surfaces.push({kind:bridge?'brug':'achterstraat',color:bridge?'#937250':color,y,layer,points:f.map(([x,,z])=>[x,z])});
 }
}
for(const line of paths)walkStrip(line,1.12,'#ad9c84',.061,17);
for(const line of paths)walkStrip(line,.68,'#bb9177',.066,18);
// Park paths form shortcuts, with a timber deck where the joining path crosses water.
const shortcuts=[
 [[531,535],[551,499],[603,485],[642,454],[683,453],[724,469],[762,507],[788,552],[824,593],[858,619]],
 [[435,334],[462,259],[513,259],[560,245],[582,189],[631,151]],
 [[603,485],[580,525],[580,558],[608,541],[642,552],[658,570]]
].map(p=>curveSamples(p.map(px),4));
for(const line of shortcuts)walkStrip(line,.73,'#c1ab82',.083,19);
for(const line of [...paths,...shortcuts])for(const [x,z] of [line[0],line.at(-1)]){
 const d=.55;surfaces.push({kind:'achterstraat',color:'#bca083',y:.059,layer:16,points:[[x-d,z-d],[x+d,z-d],[x+d,z+d],[x-d,z+d]]});
}
export const PARKLUS_ROADS=Object.freeze(paths);
export const PARKLUS_WATER=Object.freeze(water);
export const PARKLUS_LINKS=Object.freeze(connectors);
export const PARKLUS_PARK_PATHS=Object.freeze(shortcuts);
export const PARKLUS_EXTENT=Object.freeze([-148,-51,0,96]);
export function planParklusSlice(index,west,east,recipe){
 if(east<PARKLUS_EXTENT[0]||west>PARKLUS_EXTENT[1])return null;
 const within=([x])=>x>west&&x<=east;
 const parcel=(coord,n)=>{
  const [x,z]=coord,nearest=Math.min(...paths.map(l=>distanceTo(x,z,l)));
  if(nearest<2.02||water.some(l=>distanceTo(x,z,l)<1.9))return null;
  const h=recipe.houses[n%recipe.houses.length];
  const front=paths.flat().reduce((best,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(best[0]-x,best[1]-z)?p:best,paths[0][0]);
  const facing=front[1]>z?1:-1;
  return {...h,id:'parklus-huis-'+n,x,z,houseSlot:n,parcelWidth:n%4===0?2.16:1.75,parcelDepth:2.08,floors:n%5>1?1:2,facing,
   ...(n%5>2?{street:'parklus-woonrij',rowSlot:n}:{}),parkHouse:true};
 };
 const parcels=buildingsPixels.map(px).map((c,n)=>within(c)?parcel(c,n):null).filter(Boolean);
 const clipped=surfaces.flatMap(s=>{
  if(Math.max(...s.points.map(([x])=>x))<west||Math.min(...s.points.map(([x])=>x))>east)return [];
  const points=edge(edge(s.points,west,true),east,false);return points.length>=3?[{...s,points,park:true}]:[];
 });
 const plants=vegetationPixels.map(px).flatMap(([x,z],i)=>within([x])&&paths.every(l=>distanceTo(x,z,l)>1.40)?[
  {id:i%4===0?'linde':'gras',x,z,y:.041,s:i%4===0?.97:1.44,angle:i*.17,seed:1091*i},
  ...(i%9===1?[{id:'mus',x:x+.18,z:z+.27,y:.05,s:1.12,angle:i*.22,seed:691*i}]:[]),
  ...(i%7===2?[{id:'atalanta',x:x+.25,z:z+.45,y:.07,s:1.12,angle:i*.31,seed:637*i}]:[])
 ]:[]);
 for(const [j,line] of water.entries())for(let i=3;i<line.length-2;i+=5){
  const [x,z]=line[i],[ax,az]=line[i-1],[bx,bz]=line[i+1],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)||1;
  for(const side of [-1,1]){
   const u=x-side*dz/len*(1.46+i%3*.16),v=z+side*dx/len*(1.46+i%3*.16);
   if(within([u])&&paths.every(l=>distanceTo(u,v,l)>1.38)&&shortcuts.every(l=>distanceTo(u,v,l)>.90))
    plants.push({id:i%4===0?'margriet':'gras',x:u,z:v,y:.035,s:1.04+(i%3)*.26,angle:i*.55,seed:j*1981+i*31});
  }
 }
 const [x,z]=PARK_MARKS.sign;
 const station=within([x])?{id:PARKLUS_STATION,label:'parkbord',screen:'Parklus · parkbord',x,z,schoolOnly:true}:null;
 const marks=Object.entries(PARK_MARKS).filter(([,at])=>within(at));
 return {name:'Parklus',surfaces:clipped,parcels,plants,station,marks};
}
