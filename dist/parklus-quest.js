import {PARKLUS_LINKS,PARKLUS_PARK_PATHS,PARKLUS_ROADS} from './parklus.js';

function anchor(line,index,side=0){
 const [x,z]=line[index],[a,b]=line[index-1],[c,d]=line[index+1],length=Math.hypot(c-a,d-b);
 const dx=(c-a)/length,dz=(d-b)/length;
 return {x:x-dz*side,z:z+dx*side,dx,dz};
}
const token=(id,label,p,extra)=>Object.freeze({id:'parklus-'+id,label,...p,...extra});
const copy={
 notebook:'“De koperen sleutel ligt bij de route van de Leessteeg. Hij past op het gestreepte hek richting Sleutelgang.”',
 postcard:'“Wil je de korte parkroute nemen? Los de opdracht bij de groene postkast op. Daar ligt de zilveren sleutel.”',
 copper:'De koperen sleutel past op het gestreepte hek richting Sleutelgang.',
};
const copper='parklus-koper',silver='parklus-postkast';
export const PARKLUS_QUEST=Object.freeze([
 token('schrift','Geheime notitie',anchor(PARKLUS_LINKS[0],4,-.78),{kind:'book',clue:copy.notebook}),
 token('koper','Koperen sleutel',anchor(PARKLUS_LINKS[0],11,.78),{kind:'keys',clue:copy.copper}),
 token('kaartje','Ansichtkaart',anchor(PARKLUS_ROADS[2],5,.76),{kind:'letter',clue:copy.postcard}),
 token('postkast','Groene postkast',anchor(PARKLUS_ROADS[0],15,.74),{kind:'mailbox',schoolLabel:'Parklus · groene postkast',reward:20}),
 token('kompas','Kompasproef',anchor(PARKLUS_PARK_PATHS[0],13,.64),{kind:'camera',schoolLabel:'Parklus · kompasproef',reward:10}),
 token('werkhek','Gestreept hek',anchor(PARKLUS_LINKS[1],9),{kind:'gate',key:copper,half:1.28,color:'#a96843',fallback:'Via de Leessteeg kun je ook de wijk uit.'}),
 token('parkhek','Groen parkhek',anchor(PARKLUS_PARK_PATHS[1],13),{kind:'gate',key:silver,half:1.00,color:'#486854',fallback:'Je kunt omlopen via de brede straat langs het park.'}),
]);
const ids=new Map(PARKLUS_QUEST.map(o=>[o.id,o]));
export function parkProgress(value){
 if(!Array.isArray(value))return [];
 const safe=[...new Set(value.filter(id=>ids.has(id)))];
 return safe.filter(id=>!ids.get(id).key||safe.includes(ids.get(id).key));
}
export function parkTarget(id){return ids.get(id);}
export function parkCaption(object,progress){
 const have=parkProgress(progress);
 if(object.kind==='gate')return have.includes(object.key)?'Open '+object.label.toLowerCase():'Bekijk '+object.label.toLowerCase();
 if(object.schoolLabel)return 'Open opdracht · '+object.label.toLowerCase();
 return 'Bekijk '+object.label.toLowerCase();
}
export function parkVisible(object,progress,school=false){
 return school&&Boolean(object.schoolLabel)||!parkProgress(progress).includes(object.id);
}
export function parkBlocks(objects,x,z,progress){
 for(const g of objects){
  if(g.kind!=='gate')continue;
  const u=x-g.x,v=z-g.z,t=u*g.dx+v*g.dz,n=-u*g.dz+v*g.dx;
  if((Math.abs(Math.abs(n)-g.half)<.21&&Math.abs(t)<.28)||
     (!parkProgress(progress).includes(g.id)&&Math.abs(n)<g.half+.14&&Math.abs(t)<.36))return true;
 }
 return false;
}
export function parkQuestion(object,seed='Parklus'){
 const n=Array.from(seed).reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,353),correct=n%3;
 const rotate=(right,wrong)=>{
  const answers=wrong.slice();answers.splice(correct,0,right);return answers;
 };
 if(object.kind==='mailbox'){
  const streets=3+n%3,letters=3+(n>>>4)%4,parcel=1+(n>>>8)%5,total=streets*letters+parcel;
  return {title:'Post voor de wijk',prompt:`De bezorger brengt in ${streets} straten telkens ${letters} brieven rond. In het park bezorgt hij nog ${parcel} kaartjes. Hoeveel stukken bezorgt hij samen?`,
   correct,answers:rotate(total,[total-parcel,total+1]),explanation:`${streets} × ${letters} + ${parcel} = ${total}. In het vak onder de postkast ligt de zilveren sleutel.`};
 }
 const points=['noord','oost','zuid','west'],start=(n>>>12)%4,turn=n%2===0?1:3,goal=points[(start+turn)%4];
 return {title:'Kompasproef',prompt:`Je kijkt naar het ${points[start]}. Je draait een kwartslag naar ${turn===1?'rechts':'links'}. Welke kant kijk je op?`,
  correct,answers:rotate(goal,[points[(start+2)%4],points[(start+4-turn)%4]]),
  explanation:`Draai je vanaf ${points[start]} een kwartslag naar ${turn===1?'rechts':'links'}, dan kijk je naar het ${goal}.`};
}
export function useParkAction(progress,id,{school=false,answer,seed}={}){
 const safe=parkProgress(progress),object=ids.get(id);
 if(!object||safe.includes(id))return null;
 if(object.key&&!safe.includes(object.key))return {kind:'locked',object};
 if(object.schoolLabel){
  if(school)return null; // in a school game only a scored assigned question grants progress
  const q=parkQuestion(object,seed);
  if(answer===undefined)return {kind:'quiz',object,q};
  if(answer!==q.correct)return {kind:'wrong',object,q};
  return {kind:'correct',object,q,next:[...safe,object.id]};
 }
 return {kind:object.key?'opened':'found',object,next:[...safe,object.id]};
}
export function recordParkSchoolQuestion(progress,id){
 const safe=parkProgress(progress);
 return ids.get(id)?.schoolLabel&&!safe.includes(id)?[...safe,id]:safe;
}
