import {districtBranches,TRAM_BRANCH} from './bouwdoos-wijken.js';
import {COMO_ANCHORS,COMO_CITY_PATHS,COMO_HILL} from './como-layout.js';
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
 if(!start)landmarks.push({label:'De Bouwdoos / Mijn erf',...SHOP_APPROACH,kind:'workshop'},{...TRAM_BRANCH,label:'Bouwdoos · Tramremise',kind:'shop'},...Object.values(COMO_ANCHORS).map(a=>({...a,labelOffset:a.id==='como-broletto'?9:a.id==='como-fedele'?14:undefined})));
 if(segments.some(s=>s.index===2))landmarks.push({label:'Kaartenhuis',x:MAP_ROOM.door.x,z:MAP_ROOM.door.z,locked:!foundMapKey(state)});
 for(const {factory:f} of segments)if(f)landmarks.push({label:f.label,x:f.x,z:f.front,kind:'fabriek',labelOffset:14});
 for(const {paris:p} of segments)for(const l of p?.landmarks??[])landmarks.push({...l,kind:'wijk',labelOffset:-10});
 for(const {parklus:p} of segments)for(const [kind,[x,z]] of p?.marks??[])if(kind==='park')landmarks.push({label:'Parklus',x,z,kind:'wijk',labelOffset:14});
 for(const {waterlint:w} of segments)if(w)landmarks.push({label:w.name,x:w.x,z:w.z,kind:'waterlint'});
 for(const area of segments)for(const shop of districtBranches(area))landmarks.push({...shop,label:'Bouwdoos · '+shop.name,kind:'shop'});
 for(const {paris:p} of segments)for(const shop of p?.shops??[])landmarks.push({...shop,label:'Bouwdoos-filiaal · '+shop.name,kind:'shop'});
 for(const {paris:p} of segments)for(const a of p?.ateliers??[])landmarks.push({...a,label:'Open atelier · '+a.name,kind:'atelier'});
 const have=parkProgress(state.parklus);
 const barriers=PARKLUS_QUEST.filter(o=>o.key&&segments.some(s=>s.index===canalIndex(o.x)))
  .map(o=>({...o,open:have.includes(o.id)}));
 const links=segments.flatMap(s=>s.network);
 return {segments,landmarks,links,barriers,total:CANAL.last+1,kilometers:(CANAL.last+1)*CANAL.span/1000,here,hasKey:foundMapKey(state),start};
}
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function comoDetail(player){
 const coords=(x,z)=>[270+x*5.25,475-z*5.13];
 const poly=(ps,color,w)=>'<polyline points="'+ps.map(([x,z])=>coords(x,z).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const contact=(x,z,title,dx,dy)=>{
  const [px,py]=coords(x,z),tx=px+dx,ty=py+dy;
  return '<g><path d="M'+px+','+py+' L'+tx+','+(ty-4)+'" stroke="#887b66"/><circle cx="'+px+'" cy="'+py+'" r="3.5" fill="#204b43"/><text x="'+(tx+(dx<0?-4:4))+'" y="'+ty+'" text-anchor="'+(dx<0?'end':'start')+'" font-size="12" font-weight="760" paint-order="stroke" stroke="#f6ecd4" stroke-width="4" fill="#244741">'+xml(title)+'</text></g>';
 };
 const [sx,sy]=coords(player.x,player.z);
 const town=[
 [A.porta,'Porta Torre',-47,4],[A.fedele,'San Fedele',-52,4],[A.duomo,'Duomo',32,-5],[A.broletto,'Broletto',58,13],
 [A.cavour,'Piazza Cavour',-55,-6],[A.haven,'Boothuis',-44,2],[A.werf,'De Bouwdoos',42,19],
 [A.alimentari,'Alimentari',41,29],[A.libreria,'Libreria',-52,14],[A.ruine,'Ruïne',0,-16]
 ].map(([a,t,dx,dy])=>contact(a.x,a.z,t,dx,dy)).join('');
 const gateMarks=[1,4,7,10].map((j,i)=>{const [x,y]=coords(...COMO_HILL[j]);return '<g><circle cx="'+x+'" cy="'+y+'" r="6" fill="#9d5838" stroke="#fff4dd"/><text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" fill="#fff4dd" font-size="9">'+(i+1)+'</text></g>';}).join('');
 return '<section class="como-map-detail"><h3>Como en Monte del Campanile</h3><svg viewBox="25 0 535 430" role="img" aria-label="Detailkaart van Como">'+
 '<rect x="25" width="535" height="430" rx="14" fill="#f3e7cc"/><path d="M25 0H415L408 159L353 174L295 166L209 155L160 151L116 139L25 123Z" fill="#86b6bb"/>'+
 '<text x="74" y="46" fill="#205662" font-size="15" font-weight="760">LAGO DI COMO</text>'+
 '<path d="M408 0H560V248L493 273L440 214L398 191Z" fill="#c7cfa7"/>'+
 COMO_CITY_PATHS.map(p=>poly(p.points,'#977854',6)).join('')+COMO_CITY_PATHS.map(p=>poly(p.points,'#d7bd93',3.4)).join('')+
 poly(COMO_HILL,'#617c59',5)+gateMarks+town+
 (player.z>12&&player.x>=-26?'<circle cx="'+sx+'" cy="'+sy+'" r="5" fill="#c35a30" stroke="#fff9dc" stroke-width="2"/>':'')+
 '<text x="266" y="421" text-anchor="middle" font-size="11" fill="#4a5542">Van en naar de Bibliotheekstraat</text></svg><p><strong>1–4:</strong> vraaghekken op het slingerpad. De kade blijft vrij.</p></section>';
}
const A=COMO_ANCHORS;
export function cityMapMarkup(player,state){
 const {segments,landmarks,links,barriers,start,hasKey}=cityMapData(player,state);
 const regional=player.z>12&&player.x>=-26;
 const east=start===0?44:segments[0].spine[0][0]+2;
 const west=segments.length?segments.at(-1).spine.at(-1)[0]-3:-22;
 const depths=links.flatMap(l=>l.points.map(([,z])=>z));
 const zMin=Math.min(-38,...depths,...segments.flatMap(s=>s.paris?.surfaces.map(g=>Math.min(...g.points.map(p=>p[1])))??[]))-5,zMax=Math.max(start===0?91:9,...depths.map(z=>z+3),...segments.flatMap(s=>[s.factory?s.factory.back+3:-Infinity,s.waterlint?.extent[3]??-Infinity,...(s.parklus?.surfaces??[]).map(g=>Math.max(...g.points.map(p=>p[1]))+2)]));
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
 const como=start===0?'<polygon points="'+[[-27,65],[24,65],[24,91],[-27,91]].map(([x,z])=>point(x,z).join(',')).join(' ')+'" fill="#79acb5"/>'+
  COMO_CITY_PATHS.map(r=>poly(r.points,'#a78864',3.3)).join('')+poly(COMO_HILL,'#78835e',3.3):'';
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
 const note=regional?'Como sluit rechtstreeks aan op de Bibliotheekstraat. De wijkpoort naar andere delen behoudt zijn eigen sleutel.':state.open!==true?'Verdien in de Bibliotheekstraat eerst de sleutel voor de wijkpoort.':segments.some(s=>s.index===2)?
  'Kaartenhuis: '+(hasKey?'kaartsleutel op zak.':'verdien de kaartsleutel bij de leestafel op de Boekenmarkt.'):
  'De kaart draait niet mee: ‘Jij’ laat zien waar je bent.';

 return (regional?'<div class="como-map-grid"><section><h3>Aansluiting op de stad</h3>':'')+'<svg viewBox="0 0 655 360" role="img" aria-label="Kaart met straten, bruggen, buurten en jouw positie"><rect width="655" height="360" rx="14" fill="#f3e7cc"/><g font-family="system-ui" font-size="12" font-weight="750">'+entry+block+annex+como+park+route+stations+alleyPins+gateMarks+entryLabels+(streetLabel?label(streetLabel[0],streetLabel[1],currentStreet.name,false,'wijk',17):'')+(sideLabel?label(...sideLabel,nearestSide.name):'')+(laneLabel?label(...laneLabel,CITY_LANE):'')+landmarks.filter(a=>!regional||!a.id?.startsWith('como-')||['como-porta','como-ruine'].includes(a.id)).map(a=>label(a.x,a.z,(a.kind==='workshop'?'De Bouwdoos / Mijn erf':a.label)+(a.locked?' · dicht':''),false,a.kind,a.labelOffset)).join('')+label(player.x,player.z,'Jij',true)+'</g></svg><p><strong>'+xml(note)+'</strong></p><p>'+(hasLoops?'Doorsteken verbinden de woonstraat met de Lindelaan. ':links.length?'De Lindelaan verbindt de wijken achter de gracht. ':'Je ziet het deel van de stad rond je heen. ')+(streets.length?'Groen: opgave. ':'')+(alleys.length?'Goud: vondst. Blauw: bestemmingen voor je vondst. ':'')+(barriers.length?'Rood: hek op slot. Groen blokje: hek open. ':'')+(landmarks.some(l=>l.kind==='shop')?'Bruine ruit: Bouwdoos-filiaal. ':'')+(landmarks.some(l=>l.kind==='atelier')?'Blauwgrijs vierkant: open atelier. ':'')+'In De Bouwdoos staat de Erfpoort naar Mijn erf.</p>'+(regional?'</section>'+comoDetail(player)+'</div>':'');
}
