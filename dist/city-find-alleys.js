import {ALLEY_QUIZZES,questionForAlley} from './city-find-quizzes.js';
import {curveSamples} from './bends.js';
import {roadRibbonFaces} from './world-junction.js';

// [alley, 3D asset, item, clue, matching destination, decoy, action]
const stories=[
 ['Appelpoortje','phone','verloren iPhone','Op het vergrendelscherm staat: “Boeken ophalen”.','Boekenbalie','Fietswerkplaats','Breng terug'],
 ['Leessteeg','book','geleend verhalenboek','Binnenin zit een stempel: “Ruilkast”.','Ruilkast','Papierbak','Breng terug'],
 ['Sleutelgang','keys','sleutelbos','Aan de ring hangt een bordje met een fiets.','Fietsenstalling','Tuinhuis','Lever af'],
 ['Madeliefsteeg','seed','zakje bloemenzaad','Op de zak staat “zonnebloemen, volle zon”.','Zonnige plantenbak','Schaduwbak','Zaai'],
 ['Krijthofje','map','gevouwen kaart','Bij de route staat: “Start bij de pomp”.','Pomp','Lantaarn','Controleer de route'],
 ['Merelpoort','camera','fotocamera','Op de draagriem staat: “Vogelclub De Merel”.','Vogelclub','Krantenkiosk','Breng terug'],
 ['Dagboeksteeg','book','schetsboek','Op de laatste bladzijde staat een tekening van een tak met bladeren.','Tekenclub','Drukkerij','Lever af'],
 ['Koperen Gang','keys','koperen sleutel','Aan het label zie je een druppel en een tuinslang.','Pompberging','Boekenkast','Probeer de sleutel'],
 ['Wolkenpad','map','weerkaart','Het meetpunt staat aangeduid als “op het open plein”.','Weerpaal','Overdekte halte','Controleer de route'],
 ['Stempelsteeg','parcel','klein postpakket','Op het etiket staat huisnummer 8, niet 18.','Nummer 8','Nummer 18','Bezorg'],
 ['Rinkelgang','bell','fietsbel','Op het prijskaartje staat “reparatie”.','Reparatiebank','Verkooprek','Lever af'],
 ['Kastanjepoort','seed','zakje kastanjes','Op het zakje staat “voor de herfstles”.','Natuurtafel','Broodkraam','Lever af'],
 ['Vleugelsteeg','feather','grijze veer','Op het kaartje staat “Vergelijk met de vogelplaat”.','Vogelbord','Vissenbord','Vergelijk'],
 ['Muntgang','coin','speelpenning','In de rand staat “alleen voor de speurtocht”.','Speurtochtkist','Kassa','Leg terug'],
 ['Veerpoort','map','kaart van de kade','Een ster markeert de brug, niet de steiger.','Brugbord','Steigerbord','Controleer de route'],
 ['Lantaarnsteeg','tag','naamplaatje van Moos','Onder de naam staat een hondenpoot.','Hondenclub','Kattenopvang','Lever af'],
 ['Kopjesgang','bottle','rode drinkfles','Op de sticker staat “sportdag”.','Sportbalie','Theetuin','Breng terug'],
 ['Verhalenpoort','book','boek met ezelsoren','Het gele briefje zegt: “voorleesmiddag”.','Voorleestafel','Inname oud papier','Lever af'],
 ['Klimopsteeg','parcel','doosje met tegels','Op de doos staat “mozaïek”.','Mozaïekbank','Kapstok','Lever af'],
 ['Bellentuin','bell','koperen tuinbel','Op de voet staat “ingang van de tuin”.','Tuinpoort','Kadehek','Hang op'],
 ['Stille Gang','phone','blauwe iPhone','Op het vergrendelscherm staat: “Muziekles om vier uur”.','Muziekruimte','Sportloket','Breng terug'],
 ['Vingerhoedsteeg','tag','houten plantenlabel','Op het label staat: “munt”.','Kruidenbak','Bloemenbak','Plaats het label'],
 ['Brievenpoort','letter','verloren ansichtkaart','De kaart is gericht aan het Kaartenhuis, niet aan de Boekenmarkt.','Kaartenhuisbus','Boekenmarktbus','Post'],
 ['Zwaluwgang','feather','blauwgrijze veer','Het kaartje vraagt om de plaat met een gevorkte staart.','Zwaluwenbord','Eendenbord','Vergelijk'],
 ['Kleine Vossensteeg','letter','uitnodiging','Op de kaart staat: “Vertelavond bij de rode deur”.','Rode deur','Blauwe deur','Bezorg']
];
export const ALLEY_MISSIONS=Object.freeze(stories.map(([name,type,item,clue,match,other,verb],index)=>{
 const correct=(index%4===0||index%4===3)?1:0;
 return Object.freeze({id:'steegvondst-'+index,name,type,item,clue,verb,correct,quiz:ALLEY_QUIZZES['steegvondst-'+index],
  labels:Object.freeze(correct?[other,match]:[match,other]),reward:[10,15,20,15,10][index%5]});
}));
const profiles=[
 {width:.82,depth:7.7,bends:[0,0,0],stone:'#a69580',paving:'#8c7564'},
 {width:.68,depth:6.7,bends:[.3,1.9,-.15],stone:'#baa992',paving:'#937c6e'},
 {width:1.04,depth:8.7,bends:[1.2,-.4,.7],stone:'#a1a192',paving:'#8b8b73'},
 {width:.72,depth:6.1,bends:[0,0,0],stone:'#baac9b',paving:'#9d8a76'},
 {width:.90,depth:7.3,bends:[-.2,.7,1.4],stone:'#a99988',paving:'#8d8276'}
];
export function findAlley(index,street){
 const mission=ALLEY_MISSIONS[index];if(!mission||!street)return null;
 const p=profiles[index%profiles.length];
 // Separate openings on the existing promenade. Existing walk surfaces and saves stay unchanged.
 const pick=(first,last,preferred)=>street.points.slice(first,last)
  .sort((a,b)=>Math.abs(a[0]-street.points[preferred][0])-Math.abs(b[0]-street.points[preferred][0]))
  .find(([x])=>Math.abs(x-street.station.x)>p.width+.54);
 const start=pick(6,12,8+index%3),end=pick(18,24,20+index%3);
 const [a,e]=[start[0],end[0]],base=Math.max(...street.points.map(q=>q[1]))+p.depth;
 const at=t=>a+t*(e-a), central=curveSamples([[at(.14),base],[at(.32),base+p.bends[0]],[at(.50),base+p.bends[1]],
  [at(.68),base+p.bends[2]],[at(.86),base]],5);
 const controls=[start,[a,base-2.6],[at(.03),base-1.25],[at(.08),base-.42],...central,
  [at(.92),base-.42],[at(.97),base-1.25],[e,base-2.6],end];
 const road=roadRibbonFaces(controls,p.width,.080,null,1);
 const surfaces=[];
 const strip=(faces,y,color,layer)=>faces.forEach(face=>surfaces.push({kind:'achterstraat',color,y,layer,points:face.map(([x,,z])=>[x,z])}));
 strip(road.faces,.080,p.stone,8.94);
 strip(roadRibbonFaces(controls,p.width*.69,.086,null,1).faces,.086,p.paving,9.23);
 const point=(key,point,offset,label)=>{
  const [x,z]=point,y=z+offset,half=.46;
  surfaces.push({kind:'achterstraat',color:p.stone,y:.085,layer:9.12,points:[[x-half,z-.28],[x+half,z-.28],[x+half,y+.29],[x-half,y+.29]]});
  return {id:mission.id+':'+key,key,label,x,z:y,approach:[x,z],mission};
 };
 const find=point('item',central[10],p.width+.16,mission.item);
 const drops=[point('0',central[0],p.width+.23,mission.labels[0]),point('1',central[20],p.width+.23,mission.labels[1])];
 return {kind:'vondstensteeg',id:'steeg-'+index,name:mission.name,points:road.points,joins:[start,end],surfaces,mission,find,drops,width:p.width};
}
export function normalizeFinds(value){
 const result={};
 if(value&&typeof value==='object')for(const {id} of ALLEY_MISSIONS)if(value[id]===1||value[id]===2)result[id]=value[id];
 return result;
}
export const ALLEY_REVISIT_REQUIRED=10;
const missionIds=new Set(ALLEY_MISSIONS.map(m=>m.id));
const cityPlaces=new Set(['pc','wall','bus','office','home','maproom','market-desk',
 ...Array.from({length:25},(_,i)=>'straat-'+i)]);
export function noteOtherCityQuestion(state,id){
 if(!cityPlaces.has(id))return;
 const progress=normalizeAlleyProgress(state.alleyProgress);
 state.alleyProgress={...progress,
  recent:[id,...progress.recent.filter(x=>x!==id)].slice(0,ALLEY_REVISIT_REQUIRED+1)};
}
export function normalizeAlleyProgress(value){
 const counts={},recent=[];
 for(const id of missionIds){
  const n=value?.counts?.[id];
  if(Number.isSafeInteger(n)&&n>0)counts[id]=Math.min(n,1000000);
 }
 if(Array.isArray(value?.recent))for(const id of value.recent){
  if((Object.hasOwn(counts,id)||cityPlaces.has(id))&&!recent.includes(id))recent.push(id);
  if(recent.length===ALLEY_REVISIT_REQUIRED+1)break;
 }
 return {counts,recent};
}
export function findStage(state,mission){return state.alleyFinds?.[mission.id]??0;}
function timesCompleted(state,mission){
 return state.alleyProgress?.counts?.[mission.id]??(findStage(state,mission)===2?1:0);
}
export function alleyRevisitRemaining(state,mission){
 if(!timesCompleted(state,mission))return 0;
 const recent=state.alleyProgress?.recent??[];
 const place=recent.indexOf(mission.id);
 return Math.max(0,ALLEY_REVISIT_REQUIRED-(place<0?recent.length:place));
}
export function alleyQuestion(state,mission){
 return questionForAlley(mission.id,timesCompleted(state,mission));
}
export function useAlleyFind(state,mission,key,answer){
 const stage=findStage(state,mission);
 if(stage===2&&alleyRevisitRemaining(state,mission)>0){
  return key==='item'||key===String(mission.correct)?'waiting':'unavailable';
 }
 if(key==='item'&&(stage===0||stage===2)){
  if(stage===2&&!state.alleyProgress?.counts?.[mission.id]){
   const progress=normalizeAlleyProgress(state.alleyProgress);
   state.alleyProgress={...progress,counts:{...progress.counts,[mission.id]:1}};
  }
  state.alleyFinds={...state.alleyFinds,[mission.id]:1};return 'picked';
 }
 if((key==='0'||key==='1')&&(stage===1||stage===2)){
  if(Number(key)!==mission.correct)return 'wrong';
  if(answer===undefined)return 'quiz';
  if(!Number.isInteger(answer)||answer!==alleyQuestion(state,mission).correct)return 'wrong-answer';
  const progress=normalizeAlleyProgress(state.alleyProgress);
  state.alleyProgress={counts:{...progress.counts,[mission.id]:timesCompleted(state,mission)+1},
   recent:[mission.id,...progress.recent.filter(id=>id!==mission.id)].slice(0,ALLEY_REVISIT_REQUIRED+1)};
  state.alleyFinds={...state.alleyFinds,[mission.id]:2};state.score+=mission.reward;return 'solved';
 }
 return 'unavailable';
}
