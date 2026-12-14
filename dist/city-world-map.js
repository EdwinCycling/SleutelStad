import {PARKLUS_QUEST,parkProgress} from './parklus-quest.js';
import {alleyRevisitRemaining,findStage} from './city-find-alleys.js';
import {CANAL,canalIndex,canalGetChunk} from './canal-layout.js';
import {foundMapKey,MAP_ROOM} from './city-expedition.js';
import {SHOP_APPROACH} from './neighborhood-frontage.js';
import {CITY_LANE} from './city-network.js';

export function cityMapData(player,state){
 const here=player.x<CANAL.entryX?canalIndex(player.x):0;
 const start=state.open===true?Math.max(0,here-2):0;
 const segments=state.open===true?Array.from({length:Math.min(5,CANAL.last-start+1)},(_,i)=>canalGetChunk(start+i)):[];
 const landmarks=segments.map(s=>({label:s.index<3?s.quarter.name:s.quarter.name+' · wijk '+(s.index+1),x:s.quarter.x,z:s.quarter.z,kind:'wijk',labelOffset:s.index>=3?(s.index%2?15:-23):(s.index%2?-23:-8)}));
 if(!start)landmarks.push({label:'Steenwerf / Bouwplaats',...SHOP_APPROACH,kind:'workshop'});
 if(segments.some(s=>s.index===2))landmarks.push({label:'Kaartenhuis',x:MAP_ROOM.door.x,z:MAP_ROOM.door.z,locked:!foundMapKey(state)});
 for(const {factory:f} of segments)if(f)landmarks.push({label:f.label,x:f.x,z:f.front,kind:'fabriek',labelOffset:14});
 for(const {paris:p} of segments)for(const l of p?.landmarks??[])landmarks.push({...l,kind:'wijk',labelOffset:-10});
 for(const {parklus:p} of segments)for(const [kind,[x,z]] of p?.marks??[])if(kind==='park')landmarks.push({label:'Parklus',x,z,kind:'wijk',labelOffset:14});
 for(const {waterlint:w} of segments)if(w)landmarks.push({label:w.name,x:w.x,z:w.z,kind:'waterlint'});
 for(const {paris:p} of segments)for(const shop of p?.shops??[])landmarks.push({...shop,label:'Steenwerf-filiaal · '+shop.name,kind:'shop'});
 for(const {paris:p} of segments)for(const a of p?.ateliers??[])landmarks.push({...a,label:'Open atelier · '+a.name,kind:'atelier'});
 const have=parkProgress(state.parklus);
 const barriers=PARKLUS_QUEST.filter(o=>o.key&&segments.some(s=>s.index===canalIndex(o.x)))
  .map(o=>({...o,open:have.includes(o.id)}));
 const links=segments.flatMap(s=>s.network);
 return {segments,landmarks,links,barriers,total:CANAL.last+1,kilometers:(CANAL.last+1)*CANAL.span/1000,here,hasKey:foundMapKey(state),start};
}
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function cityMapMarkup(player,state){
 const {segments,landmarks,links,barriers,start,hasKey}=cityMapData(player,state);
 const east=start===0?19:segments[0].spine[0][0]+2;
 const west=segments.length?segments.at(-1).spine.at(-1)[0]-3:-22;
 const depths=links.flatMap(l=>l.points.map(([,z])=>z));
 const zMin=Math.min(-38,...depths,...segments.flatMap(s=>s.paris?.surfaces.map(g=>Math.min(...g.points.map(p=>p[1])))??[]))-5,zMax=Math.max(9,...depths.map(z=>z+3),...segments.flatMap(s=>[s.factory?s.factory.back+3:-Infinity,s.waterlint?.extent[3]??-Infinity,...(s.parklus?.surfaces??[]).map(g=>Math.max(...g.points.map(p=>p[1]))+2)]));
 const scale=Math.min(11,575/(east-west),290/(zMax-zMin));
 const point=(x,z)=>[328+((east+west)*.5-x)*scale,180+(z-(zMin+zMax)*.5)*scale];
 const poly=(ps,color,width)=>'<polyline points="'+ps.map(([x,z])=>point(x,z).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const label=(x,z,name,selected=false,kind,offset)=>{
  const [px,py]=point(x,z);
  if(kind==='atelier')return '<g><title>'+xml(name)+'</title><rect x="'+(px-3.5)+'" y="'+(py-3.5)+'" width="7" height="7" rx="1.5" fill="#52696c" stroke="#fff5da"/></g>';
  if(kind==='shop')return '<g><title>'+xml(name)+'</title><path d="M'+px+','+(py-5)+' l5,5 -5,5 -5,-5 z" fill="#844c2b" stroke="#fff5da" stroke-width="1"/></g>';
  const marker=kind==='workshop'?'<rect x="'+(px-5)+'" y="'+(py-3.5)+'" width="10" height="7" rx="1" fill="#844c2b"/>':
   '<circle cx="'+px+'" cy="'+py+'" r="'+(selected?5:3.3)+'" fill="'+(selected?'#bf622c':'#183d37')+'"/>';
  const callout={workshop:[-13,18,'end'],gate:[15,5,'start'],square:[-13,-15,'end'],library:[15,5,'start'],waterlint:[-18,23,'end']}[kind];
  const [dx,dy,anchor]=callout??[0,offset??(selected?19:-8),'middle'];
  const lead=callout?'<path d="M'+px+','+py+' l'+(dx*.74)+','+((dy-4)*.77)+'" stroke="#847363" stroke-width="1" opacity=".8"/>':
   dy<-18?'<path d="M'+px+','+(py-5)+' V'+(py+dy+4)+'" stroke="#7c7769" opacity=".55"/>':'';
  return '<g>'+lead+marker+'<text x="'+(px+dx)+'" y="'+(py+dy)+'" font-size="'+(kind==='wijk'?11:12)+'" text-anchor="'+anchor+'" fill="'+(selected?'#883c20':'#183d37')+'" paint-order="stroke" stroke="#f8efd9" stroke-width="3">'+xml(name)+'</text></g>';

 };
 const block=segments.flatMap(s=>[
  poly(s.spine,'#6baab1',11),
  ...[-1,1].map(side=>poly(s.spine.map(([x,z])=>[x,z+side*3.3]),'#b79067',3.3)),
  ...s.bridges.map(b=>poly([[b.x,b.z-3.1],[b.x,b.z+3.1]],'#7f573f',4)),
  ...s.quarter.routes.map(r=>poly(r,'#b79067',3.2)),
  ...(s.waterlint?[poly(s.waterlint.river,'#6baab1',8),
   ...s.waterlint.roads.map(r=>poly(r.points,'#b79067',4)),
   ...s.waterlint.bridges.map(b=>poly([[b.x,b.z-b.length/2],[b.x,b.z+b.length/2]],'#7f573f',4))]:[]),
  ...(s.factory?[poly(s.factory.road,'#8c644b',3.4)]:[])
 ]).join('');
 const park=segments.flatMap(s=>[...(s.parklus?.surfaces??[]),...(s.paris?.surfaces??[])]).map(g=>{
  if(!['parkgras','parkwater','seine','parktuin','achterstraat','brug'].includes(g.kind))return '';
  const shape=g.points.map(([x,z])=>point(x,z).join(',')).join(' ');
  return '<polygon points="'+shape+'" fill="'+((g.kind==='parkwater'||g.kind==='seine')?'#6baab1':(g.kind==='parkgras'||g.kind==='parktuin')?'#aab88b':g.kind==='brug'?'#987859':'#c3a78a')+'"/>';
 }).join('');
 const route=links.map(l=>poly(l.points,l.kind==='zijhof'?'#607663':l.mission?'#756484':'#8a6150',l.kind==='laan'?7:5)+poly(l.points,l.kind==='zijhof'?'#c3c8a9':l.mission?'#d8c5dc':'#cfb397',l.kind==='laan'?5:3)).join('');
 const entry=start===0?poly([[7,-16.5],[1,-16.5],[0,-16.5]],'#b79067',4)+
  poly([[-1,7],[0,-8],[0,-18.7],[0,-33.5],[-.65,-34.65],[-1.85,-35.2],[-13.65,-35.2]],'#b79067',5)+
  poly([[-9,-35.2],[-9,-32.2]],'#b79067',3):'';
 const entryLabels=start===0?label(-1,4,'Bibliotheek',false,'library')+label(-.3,-18,'Wijkpoort',false,'gate')+label(-9,-32.2,'Wisselplein',false,'square'):'';
 const gateMarks=barriers.map(g=>{
  const [x,y]=point(g.x,g.z),c=g.open?'#478062':'#a14f39';
  return '<g><title>'+xml(g.label+(g.open?' · open':' · op slot'))+'</title><rect x="'+(x-4)+'" y="'+(y-3.5)+'" width="8" height="7" rx="1.5" stroke="#fff5da" fill="'+c+'"/></g>';
 }).join('');
 const annex=segments.some(s=>s.index===2)?poly([[-81.65,-32.85],[-79.35,-31.85],[-77.65,-29.3],[-77.45,-25.47],[-78.55,-25.47]],'#9c6f49',3.3):'';
 const hasLoops=links.some(l=>l.kind==='woonstraat');
 const lane=links.filter(l=>l.kind==='laan').at(Math.floor(links.filter(l=>l.kind==='laan').length/2));
 const laneLabel=lane?.points.at(Math.floor(lane.points.length/2));
 const nearestSide=segments.find(s=>s.index===canalIndex(player.x))?.network.find(l=>l.kind==='zijhof');
 const streets=links.filter(l=>l.station), currentStreet=streets.find(l=>l.station.id==='straat-'+canalIndex(player.x));
 const stations=streets.map(({station})=>{
  const [x,y]=point(station.x,station.z),done=state.cityCases?.includes(station.case.id);
  return '<circle cx="'+x+'" cy="'+y+'" r="3.1" fill="'+(done?'#888571':'#336749')+'" stroke="#fff5da" stroke-width="1"><title>'+xml(station.screen+(done?' · opgelost':''))+'</title></circle>';
 }).join('');
 const alleys=links.filter(l=>l.mission);
 const alleyPins=alleys.flatMap(a=>{
  const stage=findStage(state,a.mission);
  return (stage===2?(alleyRevisitRemaining(state,a.mission)?[]:[a.drops[a.mission.correct]]):stage===1?a.drops:[a.find]).map(t=>{
   const [x,y]=point(t.x,t.z);
   return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+(stage===1?'#407b9a':'#91662c')+'" stroke="#fff5da"><title>'+xml(a.name+' · '+t.label)+'</title></circle>';
  });
 }).join('');
 const streetLabel=currentStreet?.points.at(Math.floor(currentStreet.points.length*.5));
 const sideLabel=nearestSide?.points[Math.floor(nearestSide.points.length*.5)];
 const note=state.open!==true?'Verdien in de Bibliotheekstraat eerst de sleutel voor de wijkpoort.':segments.some(s=>s.index===2)?
  'Kaartenhuis: '+(hasKey?'kaartsleutel op zak.':'verdien de kaartsleutel bij de leestafel op de Boekenmarkt.'):
  'De kaart draait niet mee: ‘Jij’ laat zien waar je bent.';

 return '<svg viewBox="0 0 655 360" role="img" aria-label="Kaart met straten, bruggen, buurten en jouw positie"><rect width="655" height="360" rx="14" fill="#f3e7cc"/><g font-family="system-ui" font-size="12" font-weight="750">'+entry+block+annex+park+route+stations+alleyPins+gateMarks+entryLabels+(streetLabel?label(streetLabel[0],streetLabel[1],currentStreet.name,false,'wijk',17):'')+(sideLabel?label(...sideLabel,nearestSide.name):'')+(laneLabel?label(...laneLabel,CITY_LANE):'')+landmarks.map(a=>label(a.x,a.z,(a.kind==='workshop'?'Bouwplaats':a.label)+(a.locked?' · dicht':''),false,a.kind,a.labelOffset)).join('')+label(player.x,player.z,'Jij',true)+'</g></svg><p><strong>'+xml(note)+'</strong></p><p>'+(hasLoops?'Doorsteken verbinden de woonstraat met de Lindelaan. ':links.length?'De Lindelaan verbindt de wijken achter de gracht. ':'Je ziet het deel van de stad rond je heen. ')+(streets.length?'Groen: opgave. ':'')+(alleys.length?'Goud: vondst. Blauw: bestemmingen voor je vondst. ':'')+(barriers.length?'Rood: hek op slot. Groen blokje: hek open. ':'')+(landmarks.some(l=>l.kind==='shop')?'Bruine ruit: Steenwerf-filiaal. ':'')+(landmarks.some(l=>l.kind==='atelier')?'Blauwgrijs vierkant: open atelier. ':'')+'Je bouwplaats bereik je via De Steenwerf.</p>';
}
