import {canalGetChunk} from './canal-layout.js';
export const PHONE_HUNT=Object.freeze({
 id:'molenhof-telefoon-v1',reward:15,
 title:'De verloren telefoon',
 clue:'Op de telefoon staat: “Ik sta bij de boekenkraam op de Boekenmarkt.” Volg de kade voorbij de tweede brug en neem de steeg aan de overkant. Druk op R om de richting te zien.',
});
let cached;
export function fromPhoneHunt(){
 if(cached)return cached;
 const courtyard=canalGetChunk(0).quarter,market=canalGetChunk(1).quarter;
 const seat=courtyard.objects.find(o=>o.id==='bank'),stall=market.objects.find(o=>o.id==='boekenkraam');
 if(!seat||!stall)throw Error('De speurtocht mist een bank of boekenkraam.');
 cached=Object.freeze({
  phone:Object.freeze({x:seat.x,z:seat.z,y:.56,district:courtyard.name,id:'phone',label:'Bekijk de gevonden telefoon',yaw:seat.yaw}),
  stall:Object.freeze({x:stall.x,z:stall.z,district:market.name,id:stall.id,label:'Lever de telefoon in'}),
 });
 return cached;
}
export function phoneHuntTarget(state){
 return state.phoneHunt===1?fromPhoneHunt().stall:null;
}
export function phoneHuntStep(state,object){
 if(state.phoneHunt===2)return 'done';
 if(object==='phone'){
  if(state.phoneHunt===1)return 'reminder';
  state.phoneHunt=1;return 'found';
 }
 if(object!=='stall'||state.phoneHunt!==1)return 'locked';
 state.phoneHunt=2;state.score+=PHONE_HUNT.reward;return 'solved';
}
