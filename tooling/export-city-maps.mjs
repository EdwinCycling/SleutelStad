import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {PARIS_EXTENT,PARIS_DISTRICTS,PARIS_NORTH_WATER,PARIS_LINKS,PARIS_ROADS,PARIS_SEINE,PARIS_STAIR_ROUTE,PARIS_LANDMARKS,PARIS_BUILDINGS} from '../dist/paris-layout.js';
import {PARIS_SHOPS} from '../dist/paris-districts.js';
import {CANAL,canalChunk} from '../dist/canal-layout.js';
import {PARKLUS_LINKS,PARKLUS_ROADS,PARKLUS_WATER,PARKLUS_PARK_PATHS,PARK_MARKS} from '../dist/parklus.js';

const dir=resolve(process.argv[2]||'/tmp/sleutelstad-kaarten');
mkdirSync(dir,{recursive:true});
const areas=Array.from({length:41},(_,i)=>canalChunk(i));
const paper='#f8f3e7',ink='#29423e',muted='#576961',water='#76aeb1',brick='#ac8064',green='#7e9270';
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const round=n=>+n.toFixed(2);
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="${paper}"/><g font-family="DejaVu Sans, sans-serif" fill="${ink}">${body}</g></svg>`;
const text=(x,y,s,{size=19,fill=ink,weight=400,anchor='start',halo=false}={})=>`<text x="${round(x)}" y="${round(y)}" fill="${fill}" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}"${halo?` paint-order="stroke" stroke="${paper}" stroke-width="5" stroke-linejoin="round"`:''}>${esc(s)}</text>`;
const rect=(x,y,w,h,fill,rx=0)=>`<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${rx}" fill="${fill}"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${fill}"/>`;
const poly=(map,ps,stroke,w)=>`<polyline points="${ps.map(p=>map(...p).map(round).join(',')).join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function drawBody(a,map,{roads=2,waterWidth=6,bridges=3,major=true}={}){
 const b=a.bridges.map(b=>poly(map,[[b.x,b.z-b.length/2],[b.x,b.z+b.length/2]],'#88725c',bridges)).join('');
 return poly(map,a.spine,water,waterWidth)+b+
  a.network.map(l=>poly(map,l.points,l.kind==='vondstensteeg'?'#9b7897':l.kind==='laan'?green:brick,roads)).join('')+
  (a.factory?poly(map,a.factory.road,brick,roads+1):'')+
  (a.waterlint?poly(map,a.waterlint.river,water,waterWidth)+a.waterlint.roads.map(r=>poly(map,r.points,brick,roads)).join('')+
   a.waterlint.bridges.map(b=>poly(map,[[b.x,b.z-b.length/2],[b.x,b.z+b.length/2]],'#78614b',bridges)).join(''):'');
}
function intro(title,sub){
 return text(68,58,'SLEUTELSTAD   /   ATLAS',{size:17,weight:700,fill:'#477367'})+
 text(68,109,title,{size:44,weight:700})+text(68,150,sub,{size:17,fill:muted});
}

let overview=intro('Van de Bibliotheekstraat tot de Meubelmakerij',
 'Wijken 1–41 op volgorde · water, straten en alle tien fabrieken');
const bands=[[0,13],[14,27],[28,40]];
for(const [[first,last],n] of bands.map((v,i)=>[v,i])){
 const y=188+260*n,x0=CANAL.entryX-first*CANAL.span,units=3.12;
 const map=(x,z)=>[114+(x0-x)*units,y+48+(z+83)*(first?2.02:1.88)];
 overview+=rect(66,y,1268,236,'#fffaf0',17);
 overview+=text(88,y+34,`WIJKEN ${first+1}–${last+1}`,{size:15,weight:700,fill:muted});
 for(const a of areas.slice(first,last+1)){
  overview+=drawBody(a,map);
  const [x,t]=map(a.spine[0][0]-13.5,-47);
  overview+=dot(x,t,10.3,paper)+text(x,t+4,a.index+1,{size:11,weight:700,anchor:'middle'});
  if(a.factory){
   const f=a.factory,[u,v]=map(f.doorX,f.front);
   overview+=rect(u-4,v-4,8,8,'#945640',1)+text(u,v+17,f.label,{size:13,weight:700,anchor:'middle',halo:true});
  }
 }
 if(!first){
  const [u,v]=map(areas[0].waterlint.x,areas[0].waterlint.z);
  overview+=dot(u,v,4,'#3a6556')+text(u+9,v+9,'Waterlint',{size:14,weight:700,halo:true});
  overview+=text(217,y+34,'Start: Bibliotheekstraat → Wijkpoort → Wisselplein → Lindengracht',{size:14});
 }
 overview+=text(1305,y+221,last===40?'→ De gracht loopt verder':'→ Ga verder op de volgende strook',{size:13,fill:muted,anchor:'end'});
}
overview+=text(69,1000,'Turkoois: water   ·   Bruin: straten   ·   Paars: stegen   ·   Groen: laan   ·   ■ Fabriek',{size:16,fill:muted});
overview+=text(69,1031,'De stad genereert verder langs de gracht. Dit blad toont de 41 buurten met het uitgewerkte fabriekstraject.',{size:16,fill:muted});
writeFileSync(resolve(dir,'Sleutelstad-stadskaart.svg'),svg(1400,1066,overview));

const a=areas[0],w=a.waterlint;
let detail=intro('Waterlint',
 'Alle straten, beide bruggen en de aansluiting bij het Appelpoortje · zonder de vindplekken prijs te geven');
const map=(x,z)=>[325+(-x-15.15)*24,223+(23.6-z)*17];
const path=(ps,c,width)=>poly(map,ps,c,width);
const name=(x,z,s,opts)=>{const [u,v]=map(x,z);return text(u,v,s,{size:16,weight:700,anchor:'middle',halo:true,...opts});};
const mapRect=(x,z,width,depth,fill,rx=0)=>{
 const [u,v]=map(x+width/2,z+depth/2);
 return rect(u,v,width*24,depth*17,fill,rx);
};
detail+=rect(285,194,658,621,'#eee9d9',18);
for(const h of w.parcels){
 detail+=mapRect(h.x,h.z+h.facing*2.15,2.18,1.30,'#a8b48a',3);
 detail+=mapRect(h.x,h.z,h.parcelWidth,h.parcelDepth,'#be8b71',3);
 detail+=mapRect(h.x,h.z,h.parcelWidth-.22,.13,'#986c55');
}
detail+=path(w.river,water,44);
for(const r of w.roads)detail+=path(r.points,'#8d765f',r.width*25+6)+path(r.points,'#d7b99b',r.width*25);
for(const b of w.bridges)detail+=path([[b.x,b.z-b.length/2],[b.x,b.z+b.length/2]],b.deck,36)+
 path([[b.x,b.z-b.length/2],[b.x,b.z+b.length/2]],'#f7e9d2',6);
for(const g of w.greens){
 const [x,z]=map(g.x,g.z);detail+=dot(x,z,g.kind==='riet'?4:12,g.kind==='riet'?'#7d906e':'#74926e');
}
const alley=a.network.at(-1),lowest=-11.2;
detail+=path(alley.points.map(([x,z])=>[x,Math.max(lowest,z)]),'#9d819e',20);
detail+=name(-27.9,-9.6,'Appelpoortje',{fill:'#634865',size:19});
detail+=name(-28.5,-12.0,'↓  Naar de Lindengracht en het Wisselplein',{size:15});
detail+=name(-27.2,17.1,'Woonstraat',{size:18});
detail+=name(-35.8,7.36,'Houten brug',{size:15});
detail+=name(-20.4,7.36,'Stenen brug',{size:15});
detail+=name(-28,6.85,'Waterlintgracht',{size:17});
detail+=name(-30.8,3.8,'Kade',{size:15});
detail+=name(-23.3,1.5,'Dwarsstraat',{size:14});
detail+=name(-35,1.5,'Dwarsstraat',{size:14});
const [boardX,boardY]=map(w.station.x,w.station.z);detail+=dot(boardX,boardY,7,'#406b59')+text(boardX+12,boardY-9,'Wijkbord',{size:15,weight:700,halo:true});
detail+=text(68,246,'ZO KOM JE ER',{size:17,weight:700,fill:'#477367'});
for(const [i,s] of ['Wijkpoort','Wisselplein','Lindengracht','Appelpoortje','Waterlint'].entries()){
 detail+=dot(81,287+i*37,9,'#7f9d83')+text(101,293+i*37,s,{size:17,weight:i===4?700:400});
}
detail+=text(68,520,'LEGENDA',{size:17,weight:700,fill:'#477367'});
for(const [i,[c,s]] of [[water,'Gracht'],['#d7b99b','Looproute'],['#be8b71','Huizen'],['#7d906e','Groen'],['#406b59','Wijkbord']].entries())
 detail+=rect(72,547+i*31,19,12,c,3)+text(103,558+i*31,s,{size:16});
detail+=text(68,866,'Je kunt via beide dwarsstraten terug. De verborgen voorwerpen en sleutel staan bewust niet op de kaart.',{size:15,fill:muted});
writeFileSync(resolve(dir,'Sleutelstad-Waterlint-kaart.svg'),svg(1000,910,detail));

let park=intro('Parklus, een dwarsverbinding',
 'Overgetrokken van jouw kaart rond Het Baken · straten, water en groen zijn verschaald voor het spel');
const parkPoint=(x,z)=>[92+(-x-48)*9.25,218+(z+5)*6.43];
park+=rect(66,193,1012,690,'#eee9d9',18);
const parkSlices=areas.flatMap(a=>a.parklus?[a.parklus]:[]);
const parks=parkSlices.flatMap(a=>a.surfaces).filter(s=>s.kind==='parkgras');
for(const s of parks)park+='<polygon points="'+s.points.map(a=>parkPoint(...a).map(round).join(',')).join(' ')+'" fill="#b5c2a0"/>';
for(const line of PARKLUS_WATER)park+=poly(parkPoint,line,water,16);
for(const line of PARKLUS_ROADS)park+=poly(parkPoint,line,'#9b806f',10)+poly(parkPoint,line,'#dbc3a8',7);
for(const line of PARKLUS_PARK_PATHS)park+=poly(parkPoint,line,'#f9f1d8',7)+poly(parkPoint,line,'#66815f',2.2);
for(const {x,z,parcelWidth,parcelDepth} of parkSlices.flatMap(a=>a.parcels)){
 const [u,v]=parkPoint(x+parcelWidth/2,z-parcelDepth/2);
 park+=rect(u,v,parcelWidth*9.25,parcelDepth*6.43,'#bb866f',1.8);
}
for(const {x,z,id} of parkSlices.flatMap(a=>a.plants)){
 const [u,v]=parkPoint(x,z);if(id==='linde'||id==='gras')park+=dot(u,v,id==='linde'?5:2.5,'#799871');
}
for(const [i,l] of PARKLUS_LINKS.entries()){
 park+=poly(parkPoint,l,'#426d60',5.5);
 const [x,z]=parkPoint(...l[0]);
 park+=dot(x,z,7,'#426d60')+text(x+i*8,z-13,i?'Naar de Sleutelgang':'Naar de Leessteeg',{size:17,weight:700,anchor:'start',halo:true});
}
for(const [kind,label] of [['school','Schoolplein'],['play','Speeltuin'],['club','Parkhuis'],['park','Groene hart']]){
 const [x,z]=parkPoint(...PARK_MARKS[kind]);
 park+=dot(x,z,6,'#426d60')+text(x+10,z-9,label,{size:17,weight:700,halo:true});
}
park+=text(73,924,'Turkoois: water   ·   Bruin: straten   ·   Groen: parkroute en dwarsverbindingen',{size:16,fill:muted});
writeFileSync(resolve(dir,'Sleutelstad-Parklus-kaart.svg'),svg(1140,963,park));

let paris=intro('Groot Parijs', 'De oude kaart vormt de kern. Daaromheen liggen zes nieuwe speelbuurten.');
const parisPoint=(x,z)=>[100+(PARIS_EXTENT.east-x)*5.85,229+(z-PARIS_EXTENT.north)*4.41];
paris+=rect(66,195,1042,744,'#f1e7d8',18);
for(const line of PARIS_ROADS)paris+=poly(parisPoint,line,'#b0927b',9);
paris+=poly(parisPoint,PARIS_SEINE,'#73a4a7',23)+poly(parisPoint,PARIS_NORTH_WATER,'#73a4a7',13);
for(const line of PARIS_ROADS)paris+=poly(parisPoint,line,'#e3cfb2',4.4);
for(const b of PARIS_BUILDINGS){
 const [x,z]=parisPoint(b.x,b.z);
 paris+=(b.kind==='maison'?rect(x-3.1,z-2.6,6.2,5.2,'#b88c73',1.2):dot(x,z,b.kind==='atelier'?6:8,b.kind==='atelier'?'#9c5e47':'#557267'));

}
for(const [kind,m] of Object.entries(PARIS_LANDMARKS)){
 const [x,z]=parisPoint(m.x,m.z);paris+=dot(x,z,5,'#4e725d')+text(x+12,z-10,m.label,{size:16,weight:700,halo:true});
}
for(const {name,center:{x,z}} of PARIS_DISTRICTS){
 const [u,v]=parisPoint(x,z);
 paris+=dot(u,v,6.5,'#4e725d')+text(u+9,v-12,name,{size:17,weight:700,halo:true});
}
for(const [i,l] of PARIS_LINKS.entries()){
 paris+=poly(parisPoint,l,'#567669',6);
 const [x,z]=parisPoint(...l[0]);paris+=text(x,z+19,i?'Naar de fabrieksbuurt':'Naar de Lindelaan',{size:14,weight:700,anchor:'middle',halo:true});
}
paris+=poly(parisPoint,PARIS_STAIR_ROUTE,'#426f5f',5);
const [lx,lz]=parisPoint(-161.61,-177);
paris+=text(lx+18,lz,'Trap naar Montmartre',{size:15,weight:700,halo:true});
for(const {x,z} of PARIS_SHOPS){
 const [u,v]=parisPoint(x,z);
 paris+='<path d="M'+u+','+(v-6)+' l6,6 -6,6 -6,-6 z" fill="#844c2b" stroke="#fff5da" stroke-width="1.5"/>';
}
paris+=text(76,980,'Turkoois: Seine en kanaal   ·   Groen: herkenningspunt   ·   Bruine stip: atelier   ·   Bruine ruit: De Steenwerf',{size:16,fill:muted});
writeFileSync(resolve(dir,'Sleutelstad-Parijs-kaart.svg'),svg(1160,1012,paris));
