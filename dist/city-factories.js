import {factoryFurnishing,factoryMachines} from './kanaal-industrie.js';
import {factoryYard} from './factory-yard.js';
import {letterpersRoute} from './factory-route.js';
// Centimetre-aligned modular building kit; layout and question IDs stay stable across reloads.
const row=(index,id,label,span,depth,levels,brick,frame,chimneys,device,subject,level,title,brief,answers,correct,hint,explanation)=>({
 index,id,label,span,depth,levels,brick,frame,chimneys,device,
 case:{id:'fabriek-'+id+'-01',title,subject,level,reward:level*10,brief,answers,correct,hint,explanation}
});
const factories=[
 row(3,'drukkerij','De Letterpers',4,3,1,'#c87c59','#37675b',1,'boek','Taal',1,'De beste kop','Welk woord past op de kaft van een boek over het weer?',['Regenwolken','Fietsketting','Roomijs'],0,'Wat zie je aan de lucht?','Regenwolken horen bij het weer.'),
 row(7,'weverij','De Weverij',5,4,2,'#b77a78','#526f87',2,'pc','Rekenen',1,'Het weefpatroon','De draden herhalen rood, geel, blauw. Welke kleur komt als vijfde?',['Blauw','Rood','Geel'],2,'Na blauw begint het patroon opnieuw.','Rood, geel, blauw, rood, geel.'),
 row(11,'fietsen','De Spaak',6,3,1,'#d9b786','#303d49',0,'laptop','Rekenen',2,'Wielen tellen','In de werkplaats staan vier gewone fietsen en drie driewielers. Hoeveel wielen zijn dat samen?',['17','14','21'],0,'Tel de fietsen en driewielers apart.','Vier keer twee plus drie keer drie is 17.'),
 row(15,'keramiek','De Pottenbakkerij',4,5,1,'#b85d45','#755f45',3,'tablet','Rekenen',2,'Kisten met mokken','24 mokken gaan in kisten van zes. Hoeveel kisten zijn er nodig?',['2','4','6'],1,'Hoeveel keer past zes in 24?','Vier kisten van zes maken samen 24.'),
 row(19,'klokken','Het Uurwerk',3,4,2,'#b4a195','#415e59',1,'pc','Rekenen',2,'Tijd in de werkplaats','De reparatie begint om 13.45 uur en duurt 35 minuten. Hoe laat is de klok klaar?',['14.10 uur','14.20 uur','14.30 uur'],1,'Spring eerst naar 14.00 uur.','15 minuten naar 14.00 uur en dan nog 20 minuten.'),
 row(23,'chocolade','De Cacaofabriek',6,4,2,'#834e43','#756e43',2,'tablet','Rekenen',3,'Chocolade verdelen','Een reep heeft 12 stukjes. Je geeft eerst een derde weg en daarna de helft van wat overblijft. Hoeveel stukjes heb je nog?',['2','6','4'],2,'Bereken eerst een derde van 12.','Je geeft eerst 4 weg. De helft van de overgebleven 8 is 4.'),
 row(27,'lampen','De Lichtmakerij',5,3,1,'#e0c49b','#3b6b76',0,'telefoon','Rekenen',1,'Lampjes voor de winkel','Er gaan vijf lampjes in één doos. Hoeveel lampjes zitten in drie volle dozen?',['8','15','20'],1,'Tel drie groepjes van vijf.','Vijf plus vijf plus vijf is 15.'),
 row(31,'papier','De Papiermolen',5,5,1,'#c4896e','#696078',3,'boek','Algemene kennis',1,'Wat kan bij het oud papier?','Welk voorwerp past bij het inzamelpunt van de papiermolen?',['Een lege glazen pot','Een schone kartonnen doos','Een plastic fles'],1,'Kartonnen dozen zijn van papiervezels gemaakt.','Schoon, droog karton hoort bij het oud papier.'),
 row(35,'radio','De Radiowerkplaats',3,3,1,'#939891','#537044',1,'laptop','Rekenen',2,'Welk getal ontbreekt?','De meter toont 12, 16, 20, …, 28. Welk getal ontbreekt?',['22','24','26'],1,'De sprongen zijn allemaal even groot.','Er komt telkens vier bij. Na 20 komt 24.'),
 row(39,'meubels','De Meubelmakerij',6,5,1,'#9f7960','#68564d',2,'telefoon','Rekenen',3,'Planken meten','Uit een plank van 2 meter zaag je twee stukken van 75 centimeter. Hoeveel blijft er over? Tel de zaagsnede niet mee.',['25 cm','50 cm','75 cm'],1,'Zet twee meter eerst om in centimeters.','200 cm min tweemaal 75 cm is 50 cm.')
];
export const CITY_FACTORIES=Object.freeze(factories);
const byIndex=new Map(factories.map(f=>[f.index,f]));
const UNIT=2.4, LEVEL=3.2;
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
export function planFactory(index,spine,parcels){
 const f=byIndex.get(index);if(!f)return null;
 const width=f.span*UNIT,depth=f.depth*UNIT;
 // Select an alley between existing quay houses; keep 0.3m extra clearance around the new road.
 const room=(f.span-1)*UNIT/2;
 const openings=[Math.floor(f.span/2),Math.floor(f.span/2)-1,Math.floor(f.span/2)+1,0,f.span-1].filter(i=>i>=0&&i<f.span);
 let site;
 outer:for(const step of [13,12,14,11,15,10,16,9,17,8,18,7,19,6,20,5,21,4,22,3,23]){
  const [approachX,waterZ]=spine[step];
  const northHouses=parcels.filter(p=>p.z>waterZ+4);
  if(northHouses.some(p=>Math.abs(p.x-approachX)<(p.parcelWidth??2.8)/2+1.12))continue;
  for(const entry of openings){
   const x=approachX-(entry*UNIT-room);
   if(x-width/2-2.0<spine.at(-1)[0]||x+width/2+2.0>spine[0][0])continue;
   site={x,z:waterZ+12+depth/2,doorX:approachX,waterZ,entry};break outer;
  }
 }
 if(!site)return null;
 const {x,z,doorX,waterZ,entry}=site,front=z-depth/2,back=z+depth/2,left=x-width/2,right=x+width/2,h=f.levels*LEVEL;
 const stationX=f.id==='drukkerij'?left+2.6:x+(index%3-1)*Math.min(2,width*.16),stationZ=front+(f.id==='drukkerij'?1.04:depth*.62);
 const surface=(color,y,layer,points)=>({kind:'achterstraat',color,y,layer,points});
 const surfaces=[
  surface('#a08a6d',.051,2,rect(left-1.6,front-2,right+1.6,back+1)),
  surface('#a08f78',.06,5,rect(doorX-.88,waterZ+3.3,doorX+.88,front-1.85)),
  surface('#aa9c84',.067,6,rect(left+.15,front-.22,right-.15,back-.15))
 ];
 const blocks=[];
 const put=(name,x,y,z,yaw=0)=>blocks.push({name,x,y,z,yaw});
 for(const side of [-1,1]){
  const face=z+side*depth/2,heading=side===-1?Math.PI:0;
  for(let i=0;i<f.span;i++){
   const pos=x+i*UNIT-room;
   for(let floor=0;floor<f.levels;floor++){
    if(side===-1&&i===entry&&floor===0)continue;
    const type=side===-1&&floor===0&&i===(entry===0?f.span-1:0)&&index%3!==2?'laadpoort':(i+index+floor)%4===0?'wand':'glas';
    put(type,pos,floor*LEVEL,face,heading);
   }
   put('dakrand',pos,h,face,heading);put(side===-1?'kop-links':'kop-rechts',pos,h,face,heading);
  }
  for(let i=0;i<f.depth;i++){
   const pos=front+(i+.5)*UNIT,heading=side*Math.PI/2;
   for(let floor=0;floor<f.levels;floor++)put((i+index+floor)%3===0?'wand':'glas',x+side*width/2,floor*LEVEL,pos,heading);
   put('dakrand',x+side*width/2,h,pos,heading);
  }
  for(const end of [-1,1]){
   const heading=(side===1?(end===1?0:Math.PI/2):(end===1?-Math.PI/2:Math.PI));
   for(let floor=0;floor<f.levels;floor++)put('hoek',x+side*width/2,floor*LEVEL,z+end*depth/2,heading);
   put('dakhoek',x+side*width/2,h,z+end*depth/2,heading);
  }
 }
 for(let i=0;i<f.span;i++)for(let j=0;j<f.depth;j++)put('zaagtand',x+i*UNIT-room,h,front+(j+.5)*UNIT,Math.PI);
 const stackSites=[[right+1,back-1.05,1],[left-1,back-2.3,.81],[right+1,front+depth*.52,.91]];
 const stacks=stackSites.slice(0,f.chimneys).map(([x,z,scale],i)=>({x,z,scale,smoking:(index+i)%3!==1}));
 return {...f,...site,width,depth,front,back,left,right,h,blocks,stacks,surfaces,
  yard:factoryYard({...f,left,right,doorX,front}),
  route:f.id==='drukkerij'?letterpersRoute({x,left,right,front,width}):null,
  road:[[doorX,waterZ+3.3],[doorX,front]],
  station:{id:'straat-fabriek-'+f.id,label:f.device,screen:f.label+' · '+f.device,x:stationX,z:stationZ,back:'Terug naar de fabriek',case:f.case}
 };
}
export function factoryBlocks(p,x,z,state){
 const margin=.24,wall=.24;
 const along=(lo,hi,pos)=>pos>lo-margin&&pos<hi+margin;
 if(along(p.front,p.back,z)&&(Math.abs(x-p.left)<wall+margin||Math.abs(x-p.right)<wall+margin))return true;
 if(along(p.left,p.right,x)&&Math.abs(z-p.back)<wall+margin)return true;
 if(along(p.left,p.right,x)&&Math.abs(z-p.front)<wall+margin&&Math.abs(x-p.doorX)>.76)return true;
 if([p.station,...(p.route?.stations??[])].some(s=>Math.abs(x-s.x)<.88&&Math.abs(z-(s.z+.64))<.54))return true;
 if(p.yard&&Math.abs(x-p.yard.x)<.38&&Math.abs(z-(p.yard.z+.50))<.32)return true;
 if(p.route){
  if(p.route.walls.some(b=>Math.abs(x-b.x)<b.width/2+.24&&Math.abs(z-b.z)<.34))return true;
  if(Math.abs(x-p.route.key.x)<.45&&Math.abs(z-p.route.key.z)<.44)return true;
  if(x>p.left+.42&&x<p.left+3.58&&Math.abs(z-(p.back-.33))<.43)return true;
  const door=p.route.door;
  if(state?.letterpers!=='open'&&Math.abs(x-door.x)<1.02&&Math.abs(z-door.z)<.34)return true;
 }
 if(factoryMachines(p).some(o=>Math.abs(o.x-x)<o.width*.5+.19&&Math.abs(o.z-z)<o.depth*.5+.19))return true;
 if(factoryFurnishing(p).some(o=>Math.abs(o.x-x)<o.width*.5+.17&&Math.abs(o.z-z)<o.depth*.5+.20))return true;
 return p.stacks.some(s=>Math.hypot(s.x-x,s.z-z)<.96);
}
