import {MAP_ROOM} from './city-expedition.js';
import {OFFICE,OFFICE_CASE} from './city-office.js';

export const HOUSE=Object.freeze({
 door:{x:-5.5,z:-22.03,width:1.26,depth:.11},
 approach:{x:-7.68,z:-22.98},
 display:{x:-7.68,y:1.07,z:-23.53,w:.43,h:.28},
 bounds:{left:-10.98,right:-5.5,near:-20.11,far:-24.71},
});
export const HOUSE_CASE=Object.freeze({
 id:'lindehuis-tablet-bord-01',title:'Welk bord hoort bij het plein?',reward:10,
 subject:'Taal',level:1,correct:2,
 brief:'Noor maakt een bord voor het Wisselplein. Ze wil dat bezoekers de bankjes naast de fontein kunnen vinden.',
 answers:['Pas op: gladde vloer','Hier eindigt de straat','Bankjes bij de fontein'],
 hint:'Zoek de tekst die precies zegt wat je kunt vinden én waar.',
 explanation:'Op “Bankjes bij de fontein” staat wat je vindt én waar.',
});
export const CITY_ADDRESSES=Object.freeze([
 {id:'office',label:'Stadsatelier',device:'pc',screen:'Stadsatelier · werkcomputer',back:'Terug naar het kantoor',...OFFICE,case:{...OFFICE_CASE,correct:1}},
 {id:'home',label:'Lindehuis',device:'tablet',screen:'Lindehuis · tablet',back:'Terug naar de woonkamer',...HOUSE,case:HOUSE_CASE},
 MAP_ROOM,
]);
export function assigned(state,q){
 return (q.id===OFFICE_CASE.id&&state.officeSolved===true)||Boolean(state.cityCases?.includes?.(q.id));
}
export function solveAddress(state,q,index){
 if(assigned(state,q))return 'done';
 if(!Number.isInteger(index)||index<0||index>=q.answers.length)return 'invalid';
 if(index!==q.correct){state.errors++;state.score=Math.max(0,state.score-5);return 'wrong';}
 state.score+=q.reward;
 if(q.id===OFFICE_CASE.id)state.officeSolved=true;
 else state.cityCases=[...(state.cityCases||[]),q.id];
 return 'correct';
}
export function doorBlocks(door,x,z,open,body=.24){
 return !open&&Math.abs(x-door.x)<door.depth/2+body&&Math.abs(z-door.z)<door.width/2+body;
}
export function pickAddress(x,z,standard,state){
 for(const address of CITY_ADDRESSES){
  if(address.id==='maproom'&&!standard)continue;
  const d=address.door,p=address.approach;
  if(Math.hypot(x-d.x,z-d.z)<1.32)return {address,action:'door'};
  if(standard&&x<d.x-.45&&Math.hypot(x-p.x,z-p.z)<1.33)
   return {address,action:assigned(state,address.case)?'done':'screen'};
 }
 return null;
}
