import {PARIS_DISTRICTS,PARIS_NORTH_WATER,PARIS_STATIONS,PARIS_SHOPS} from './paris-districts.js';
import {curveSamples} from './bends.js';
import {roadRibbonFaces} from './world-junction.js';

const xy=([u,v])=>[-123-(u-20)*.090,-165+v*.093];
const roadPix=[
 // Rue de Rivoli and its junctions, the parallel quays, then the Left Bank.
 [[222,251],[261,259],[301,275],[345,291],[388,310],[434,323],[467,337],[509,353],[554,365],[598,382],[648,399],[690,413],[738,431],[783,445],[836,462],[877,474],[916,483]],
 [[91,379],[129,352],[171,338],[196,339],[229,332],[268,346],[307,355],[354,376],[393,386],[427,402],[466,408],[507,426],[546,446],[590,455],[643,465],[680,483],[721,498],[761,504]],
 [[78,459],[119,422],[155,410],[184,401],[216,405],[256,414],[292,423],[329,435],[369,451],[408,462],[458,474],[489,481],[542,501],[583,504],[624,517],[673,540],[719,552],[770,579],[819,596],[861,617],[906,641],[951,669],[1014,703]],
 [[243,252],[249,283],[252,308],[268,346]], [[377,159],[381,223],[389,270],[388,310],[393,386]],
 [[455,189],[451,230],[460,269],[467,337],[466,408]], [[541,213],[544,251],[544,307],[554,365]],
 [[647,237],[639,293],[632,336],[648,399],[643,465]], [[767,261],[755,294],[744,353],[738,431]],
 [[858,302],[848,343],[844,405],[836,462]], [[916,483],[953,442],[988,396],[1021,362],[1075,328]],
 [[917,481],[948,505],[969,542],[981,576],[1007,611],[1062,647]], [[984,391],[1022,418],[1054,455],[1080,487]],
 [[196,339],[182,401]], [[307,355],[288,423]], [[427,402],[405,462]], [[507,426],[489,481]],
 [[643,465],[625,520]], [[761,504],[740,565],[721,578]], [[877,474],[850,513],[828,550],[819,596]], [[969,542],[925,560],[906,591],[886,622]],
 [[216,405],[201,466],[192,511],[180,554],[175,591],[171,621],[183,641]],
 [[329,435],[303,466],[279,504],[257,530],[228,560],[196,581],[175,591]],
 [[405,462],[381,516],[370,565],[352,614],[329,659],[304,706],[269,759],[226,808]],
 [[489,481],[469,531],[449,573],[421,608],[390,635],[329,659]],
 [[583,504],[559,545],[538,584],[520,622],[502,658],[472,701],[454,744],[440,774]],
 [[624,517],[607,555],[584,595],[548,611],[520,622]],
 [[673,540],[654,571],[638,609],[614,642],[582,664],[548,698],[513,712],[472,701]],
 [[719,552],[721,578],[746,616],[772,662],[800,713],[826,760],[850,802]],
 [[861,617],[833,647],[800,679],[772,700],[736,706],[702,710],[665,708],[626,704],[582,691],[548,698]],
 [[1014,703],[974,711],[945,725],[902,745],[862,765],[826,760]],
 [[226,808],[269,759],[304,720],[341,706],[379,718],[414,737],[454,744],[501,752],[546,758],[590,767],[640,778],[690,786],[746,797],[796,808],[850,802]],
 [[371,241],[421,249],[459,254],[504,263],[544,271],[586,276],[632,289],[682,299],[728,314],[774,326],[844,346]],
];
const stream=curveSamples([[47,415],[113,380],[180,369],[224,374],[277,388],[332,400],[388,416],[448,438],[509,452],[569,475],[619,487],[677,519],[736,542],[802,560],[861,586],[928,620],[1000,658],[1093,707]].map(xy),4);
const paths=roadPix.map(p=>curveSamples(p.map(xy),3));
const [panX,panZ]=xy([594,625]),[basX]=xy([449,132]);
export const PARIS_LANDMARKS=Object.freeze({
 pantheon:{x:panX,z:panZ,label:'Panthéon'},
 basilica:{x:basX,z:-186.2,label:'Sacré-Cœur'},
 bastille:{...Object.fromEntries(xy([918,480]).map((v,i)=>[i?'z':'x',v])),label:'Place de la Bastille'},
 concorde:{...Object.fromEntries(xy([233,321]).map((v,i)=>[i?'z':'x',v])),label:'Place de la Concorde'},
});
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
export const PARIS_LINKS=[
 [[-135.61,-79.90],[-135.64,-83.12],[-135.64,-86.40],[-136.2,-88.4],[-138.5,-89.8],[-140.3,-91.45],xy([226,808])],
 [[-216.98,-77.27],[-216.98,-81.10],[-216.96,-84.80],[-214.47,-87.29],[-211.4,-89.2],xy([850,802])]
].map(p=>curveSamples(p,4));
const climb=curveSamples([xy([455,189]),xy([452,133]),[basX,-160],[basX,-169],[basX,-183.4]],4);
export const PARIS_STAIRS=Object.freeze({x:basX,start:-170,end:-182.8,half:2.18,height:3.75});
export function parisHeight(x,z){
 const t=PARIS_STAIRS;
 if(Math.abs(x-t.x)>7.8||z>t.start||z<-193)return 0;
 if(z<=t.end)return t.height;
 if(Math.abs(x-t.x)>t.half+.06)return 0;
 const walk=t.start-z;
 if(walk<4)return walk*.30;
 if(walk<4.4)return 1.2;
 if(walk<8.4)return 1.2+(walk-4.4)*.30;
 if(walk<8.8)return 2.4;
 return Math.min(t.height,2.4+(walk-8.8)*.3375);
}
export const PARIS_EXTENT={west:-290,east:-122,north:-230,south:-77};
const ext=PARIS_EXTENT;
const segDistance=(x,z,path)=>{
 let best=Infinity;
 for(let i=1;i<path.length;i++){
  const [a,c]=path[i-1],[b,d]=path[i],dx=b-a,dz=d-c;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
  best=Math.min(best,Math.hypot(x-a-t*dx,z-c-t*dz));
 }
 return best;
};
const extended=PARIS_DISTRICTS.flatMap(d=>d.paths);
const allRoads=[...paths,...PARIS_LINKS,climb,...extended];
const surfaces=[];
const add=(kind,color,y,layer,points)=>surfaces.push({kind,color,y,layer,points,paris:true});
function strip(kind,color,y,layer,line,width){
 for(const f of roadRibbonFaces(line,width,y,null,1).faces){
  const pts=f.map(([x,,z])=>[x,z]);
  const x=pts.reduce((a,p)=>a+p[0],0)/pts.length,z=pts.reduce((a,p)=>a+p[1],0)/pts.length;
  const bridge=kind!=='seine'&&kind!=='canal-paris'&&(segDistance(x,z,stream)<2.78||segDistance(x,z,PARIS_NORTH_WATER)<1.70);
  add(bridge?'brug':kind,bridge?'#aa9680':color,y,layer,pts);
 }
}
add('parissteen','#b1a699',.008,20,rect(-221,-169,-125,-90));
strip('seine','#668b90',.016,21,stream,2.81);
strip('canal-paris','#65838a',.017,21,PARIS_NORTH_WATER,1.76);
for(const [i,d] of PARIS_DISTRICTS.entries()){
 const {center:{x,z},stone}=d;
 const spread=i===5?4.7:3.05;
 add('hof',stone,.070,24,rect(x-spread,z-spread,x+spread,z+spread));
 for(const [j,line] of d.paths.entries()){
  const w=j===0?1.63:j%3===0?1.25:j%3===1?1.12:1.42;
  strip('achterstraat','#c6bdab',.058,22,line,w);
  strip('klinker',j===0?'#858682':d.stone,.063,23,line,w-.38);
  for(const [a,b] of [line[0],line.at(-1)])add('hof','#c6bdab',.059,22,rect(a-.88,b-.88,a+.88,b+.88));
 }
}
for(const [x,z,w,d] of [[-142,-167,1.2,2.8],[-142,-112,2.2,1.6],[-146,-109,2.7,1.55],[-223,-205,2.7,1.3],[-155,-204,2.3,1.25]])
 add('parktuin','#869875',.071,25,rect(x-w,z-d,x+w,z+d));
for(const [i,p] of [...paths,...PARIS_LINKS,climb].entries()){
 strip('achterstraat','#c1bbb1',.058,22,p,i<3?1.57:PARIS_LINKS.includes(p)?.69:1.04);
 strip('klinker',i<3?'#777d7e':'#928d87',.062,23,p,i<3?1.16:PARIS_LINKS.includes(p)?.49:.66);
}
for(const line of [...paths,...PARIS_LINKS,climb])for(const [x,z] of [line[0],line.at(-1)])add('hof','#c1bbb1',.057,22,rect(x-.68,z-.68,x+.68,z+.68));
for(const {x,z,label} of Object.values(PARIS_LANDMARKS)){
 if(label==='Sacré-Cœur')continue;
 add('hof',label==='Panthéon'?'#d8cbb2':'#bcb7aa',.068,24,rect(x-(label==='Panthéon'?4.9:3.1),z-3.2,x+(label==='Panthéon'?4.9:3.1),z+2.7));
}
add('hof','#ded2bd',.061,24,rect(basX-7.7,-192.9,basX+7.7,PARIS_STAIRS.end+.05));
for(const [u,v,w,h] of [[292,310,47,17],[449,613,28,47],[792,601,21,13]]){
 const [x,z]=xy([u,v]);add('parktuin','#869875',.026,21,rect(x-w*.09,z-h*.093,x+w*.09,z+h*.093));
}
const getAsset=(id,name,x,z,extra={})=>({id,name,x,z,...extra});
const sites=[
 getAsset('paris-montmartre','Sacré-Cœur',basX,-187.7,{kind:'basilica',width:10.4,depth:5.7,yaw:0,base:3.75}),
 getAsset('paris-pantheon','Panthéon',panX,panZ-1.6,{kind:'pantheon',width:5.8,depth:4.7,yaw:0}),
 ...[[490,284,'Atelier des Lanternes'],[699,366,'Imprimerie du Passage'],[880,555,'Atelier des Vélos']].map(([u,v,label],i)=>{
  const [x,z]=xy([u,v]);return getAsset('paris-atelier-'+i,label,x,z,{kind:'atelier',width:4.15,depth:3.55,yaw:i%2?Math.PI:0});
 })
];
for(const [i,[name,x,z,yaw]] of [
 ['Reliure des Halles',-151,-172,Math.PI],
 ['Ébénisterie du Marais',-215,-146,Math.PI],
 ['Atelier de Céramique',-158,-211,-1.25],
 ['Fabrique des Écluses',-242,-209,Math.PI],
 ['Fonderie des Cloches',-260,-157,1.7],
 ['Réparation des Trams',-276,-163,-1.5],
 ['Fabrique de Jouets',-244,-137,1.62],
 ['Papeterie du Jardin',-154,-100,.35],
 ['Atelier des Vitres',-271,-139,1.35],
].entries())sites.push(getAsset('paris-atelier-'+(i+3),name,x,z,{kind:'atelier',width:3.4+(i%3)*.52,depth:3.1+(i%2)*.7,yaw,style:i+1}));
const atelierLessons=[
 [4,'computer','De werkbank','Rekenen',2,'Voor 4 krukjes zijn telkens 3 poten nodig. Er liggen al 8 poten klaar. Hoeveel moet je er nog maken?',['3','4','8'],1,'Vier keer drie is 12. Er liggen er al 8. Je hebt er nog 4 nodig.'],
 [6,'tablet','Het sluispeil','Rekenen',2,'De meter staat op 120 cm. Het water stijgt 45 cm en zakt daarna 20 cm. Wat geeft de meter nu aan?',['95 cm','145 cm','185 cm'],1,'120 + 45 is 165. Haal er 20 af en je komt op 145 cm.'],
 [10,'boek','Het papierboek','Taal',1,'Wat betekent stevig in: “De papiermaker bindt de stapel stevig vast”?',['Goed vast','Heel langzaam','Met veel lawaai'],0,'Iets stevig vastbinden betekent dat het niet makkelijk loskomt.'],
];
export const atelierPoint=(b,u,v)=>({x:b.x+u*Math.cos(b.yaw)+v*Math.sin(b.yaw),z:b.z-u*Math.sin(b.yaw)+v*Math.cos(b.yaw)});
const atelierLocal=(b,x,z)=>({u:(x-b.x)*Math.cos(b.yaw)-(z-b.z)*Math.sin(b.yaw),v:(x-b.x)*Math.sin(b.yaw)+(z-b.z)*Math.cos(b.yaw)});
export function atelierContains(b,x,z){
 const {u,v}=atelierLocal(b,x,z);return Math.abs(u)<b.width/2&&Math.abs(v)<b.depth/2-.14;
}
export function atelierPieces(b){
 const w=b.width,d=b.depth,h=b.height,wing=w/2-b.opening/2;
 const walls=[
  ...[-1,1].map(side=>({u:side*(w-.22)/2,v:0,w:.22,d,h,y:h/2})),
  {u:0,v:-d/2+.11,w:w-.42,d:.22,h,y:h/2},
  ...[-1,1].map(side=>({u:side*(w/2-wing/2),v:d/2-.11,w:wing,d:.22,h,y:h/2})),
 ];
 return {walls,desk:{u:0,v:-d/2+.60,w:w*.67,d:.46},
  lintel:{u:0,v:d/2-.11,w:b.opening,d:.23,h:h-2.06,y:(h+2.06)/2}};
}
export const PARIS_ATELIERS=Object.freeze(atelierLessons.map(([i,device,label,subject,level,brief,answers,correct,explanation])=>{
 const b=sites.find(p=>p.id==='paris-atelier-'+i);
 b.opening=1.56;b.height=2.48;
 b.station={id:'straat-'+b.id,...atelierPoint(b,0,-b.depth/2+.60),label,device,atelier:b.id,
  screen:b.name+' · '+label,back:'Terug naar de werkplaats',
  case:{id:b.id+'-opdracht',title:label,subject,level,brief,answers,correct,reward:level*10,explanation}};
 const footprint=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>{const p=atelierPoint(b,u,v);return [p.x,p.z];});
 add('hof','#a69885',.049,23,footprint(-b.width/2,-b.depth/2,b.width/2,b.depth/2));
 add('hof','#b2a38e',.054,23,footprint(-.86,b.depth/2-.16,.86,b.depth/2+2.40));
 return b;
}));
export const parisAtelierSchoolLabel=id=>PARIS_ATELIERS.find(b=>b.station.id===id)?.station.screen??null;
const homes=[];
for(const [i,p] of paths.entries()){
 if(i>22||i===1||i===2)continue;
 let next=2.3;
 for(let j=2;j<p.length-1;j++){
  const [a,b]=p[j-1],[c,d]=p[j],len=Math.hypot(c-a,d-b);
  next-=len;if(next>0)continue;next=3.10;
  const dx=(c-a)/len,dz=(d-b)/len;
  for(const s of [-1,1]){
   const x=c-s*dz*3.34,z=d+s*dx*3.34,w=i===0?2.54:2.30,l=2.64;
   if(segDistance(x,z,stream)<4.0||extended.some(line=>segDistance(x,z,line)<2.66)||paths.some(line=>segDistance(x,z,line)<2.67)||
      homes.some(k=>Math.hypot(k.x-x,k.z-z)<2.72)||sites.some(k=>Math.hypot(k.x-x,k.z-z)<(k.width*.59+2.2)))continue;
   homes.push(getAsset('paris-huis-'+homes.length,'Parijse gevel',x,z,{kind:'maison',width:w,depth:l,
    yaw:Math.atan2(s*dz,-s*dx),style:homes.length%6,levels:homes.length%3===0?3:2}));
  }
 }
}
// Fill street fronts in a stable order while leaving side alleys, quays and courtyards open.
for(const [district,d] of PARIS_DISTRICTS.entries())for(const [route,line] of d.paths.entries()){
 let walked=2.2;
 for(let j=1;j<line.length;j++){
  const [a,b]=line[j-1],[c,z0]=line[j],len=Math.hypot(c-a,z0-b);
  walked+=len;if(walked<2.88||(!len))continue;walked=0;
  const dx=(c-a)/len,dz=(z0-b)/len;
  for(const side of [-1,1]){
   const offset=3.12+(route%3)*.23,x=c-side*dz*offset,z=z0+side*dx*offset;
   if(PARIS_DISTRICTS.some(k=>Math.hypot(k.center.x-x,k.center.z-z)<(k.id==='luxembourg'?6.1:4.65))
    ||segDistance(x,z,stream)<4.45||segDistance(x,z,PARIS_NORTH_WATER)<3.15
    ||allRoads.some(r=>segDistance(x,z,r)<2.69)||homes.some(h=>Math.hypot(h.x-x,h.z-z)<2.62)
    ||sites.some(h=>Math.hypot(h.x-x,h.z-z)<h.width*.62+1.89))continue;
   const n=homes.length;
   homes.push(getAsset('paris-huis-'+n, 'Parijse gevel',x,z,{kind:'maison',width:2.18+((n+route)%3)*.14,depth:2.2+((route+n)%3)*.27,
    yaw:Math.atan2(side*dz,-side*dx),style:(n+district*2)%6,levels:1+(n+district+route)%3,kit:n%5===0,quarter:d.id}));
  }
 }
}
const fixtures=[
 ...[[212,316],[270,328],[305,318],[412,611],[441,633],[464,654],[792,600],[798,609],[809,620]].map((uv,i)=>{
  const [x,z]=xy(uv);return {id:i%3===0?'linde':'struik',x,z,y:.04,angle:0,s:i%3===0?1:.86,seed:i*51};
 })
];
for(const [i,{center:{x,z}}] of PARIS_DISTRICTS.entries()){
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4+.14,r=i===5?3.9:2.77;
  const xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r;
  if(allRoads.some(p=>segDistance(xx,zz,p)<1.53))continue;
  fixtures.push({id:j%3===0?'linde':j%3===1?'struik':'gras',x:xx,z:zz,y:.071,s:j%3===0?.75:1,angle:a,seed:i*812+j*31});
 }
}
function clip(poly,line,right){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],inside=right?a[0]>=line:a[0]<=line,other=right?b[0]>=line:b[0]<=line;
  if(inside)out.push(a);
  if(inside!==other)out.push([line,a[1]+(b[1]-a[1])*(line-a[0])/(b[0]-a[0])]);
 }
 return out;
}
export const PARIS_ROADS=allRoads.filter(p=>p!==climb&&!PARIS_LINKS.includes(p));
export {PARIS_DISTRICTS,PARIS_NORTH_WATER};
export const PARIS_SEINE=stream;
export const PARIS_STAIR_ROUTE=climb;
export const PARIS_BUILDINGS=Object.freeze([...sites,...homes]);
export function planParisSlice(west,east){
 if(east<ext.west||west>ext.east)return null;
 const within=({x})=>x>west&&x<=east;
 const sliced=surfaces.flatMap(s=>{
  if(Math.max(...s.points.map(([x])=>x))<west||Math.min(...s.points.map(([x])=>x))>east)return [];
  const points=clip(clip(s.points,west,true),east,false);return points.length>=3?[{...s,points}]:[];
 });
 return {name:'Parijs',surfaces:sliced,ground:{west:Math.max(west,ext.west),east:Math.min(east,ext.east),north:ext.north,south:ext.south},buildings:PARIS_BUILDINGS.filter(within),plants:fixtures.filter(within),
  landmarks:[...Object.values(PARIS_LANDMARKS),...PARIS_DISTRICTS.map(d=>({...d.center,label:d.name}))].filter(within),
  districts:PARIS_DISTRICTS.filter(d=>within(d.center)),ateliers:PARIS_ATELIERS.filter(within),stations:[...PARIS_STATIONS,...PARIS_ATELIERS.map(b=>b.station)].filter(within),shops:PARIS_SHOPS.filter(within),stairs:within(PARIS_STAIRS)?PARIS_STAIRS:null};
}
export function parisDistrictAt(x,z){
 if(Math.abs(x-PARIS_STAIRS.x)<7.8&&z<=PARIS_STAIRS.start+2.7&&z>=-193)return PARIS_DISTRICTS.find(d=>d.id==='montmartre');
 let nearest=null,best=Infinity;
 for(const d of PARIS_DISTRICTS){
  const dist=Math.hypot(d.center.x-x,d.center.z-z);
  if(dist<8&&dist<best){nearest=d;best=dist;}
 }
 return nearest??PARIS_DISTRICTS.find(d=>d.paths.some(path=>segDistance(x,z,path)<1.65))??null;
}
export function parisBlocks(plan,x,z){
 return plan?.buildings.some(b=>{
  const {u,v}=atelierLocal(b,x,z);
  if(!b.station)return Math.abs(u)<b.width/2+.19&&Math.abs(v)<b.depth/2+.19;
  const {walls,desk}=atelierPieces(b);
  return [...walls,desk].some(r=>Math.abs(u-r.u)<r.w/2+.19&&Math.abs(v-r.v)<r.d/2+.19);
 })??false;
}
