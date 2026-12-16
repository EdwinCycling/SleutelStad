import {COMO_GATE_IDS} from './como-layout.js';
export const COMO_REWARDS=Object.freeze({boothuis:8,'como-bocht-1':6,'como-bocht-2':6,'como-bocht-3':6,'como-bocht-4':6,steiger:14,ruine:24});
export const COMO_TASKS=Object.freeze({
 boothuis:{subject:'Rekenen',title:'Er zijn 24 zitplaatsen op de boot. 17 zijn bezet. Hoeveel zijn er nog vrij?',answers:['5','7','9'],correct:1},
 'como-bocht-1':{subject:'Kaartlezen',title:'Op de kaart wijst de bovenkant naar het noorden. Welke richting wijst naar rechts?',answers:['West','Zuid','Oost'],correct:2},
 'como-bocht-2':{subject:'Rekenen',title:'Elke haarspeldbocht is in de route één van vier delen. Je hebt er twee gehad. Welk deel heb je afgelegd?',answers:['Een kwart','De helft','Drie kwart'],correct:1},
 'como-bocht-3':{subject:'Taal',title:'‘Het pad is steil, daarom rusten we even uit.’ Welk woord geeft het gevolg aan?',answers:['Daarom','Steil','Even'],correct:0},
 'como-bocht-4':{subject:'Rekenen',title:'De toren stijgt 8 spelmeters boven het pad. Het bordes zit 3 meter boven het pad. Hoeveel hoger ligt de top dan het bordes?',answers:['3 meter','5 meter','11 meter'],correct:1},
 steiger:{subject:'Speurpuzzel',title:'De veerman zegt: langs het rode vlot, onder het bord met de vis. Je ziet drie aanlegplaatsen. Welke past bij beide aanwijzingen?',answers:['Links · bij het rode vlot en het vogelbord','Midden · bij het blauwe vlot en het vissenbord','Rechts · bij het rode vlot en het vissenbord'],correct:2},
 ruine:{subject:'Speurpuzzel',title:'De stenen vertellen: eerst het meer, daarna de route, als laatste de top. Welk symbooltrio hoort daarbij?',answers:['Golf → pad → klok','Pad → klok → golf','Klok → golf → pad'],correct:0}
});
export function normalizeComo(raw){
 const out={};for(const id of ['boothuis',...COMO_GATE_IDS,'steiger','ruine']){
  if(raw?.[id]!==true)continue;
  if(id==='steiger'&&!out.boothuis)continue;
  const i=COMO_GATE_IDS.indexOf(id);
  if(i>=0&&COMO_GATE_IDS.slice(0,i).some(k=>!out[k]))continue;
  if(id==='ruine'&&COMO_GATE_IDS.some(k=>!out[k]))continue;
  out[id]=true;
 }
 return out;
}
export function canDoComo(w,id){
 if(!Object.hasOwn(COMO_REWARDS,id)||w[id])return false;
 if(id==='steiger')return !!w.boothuis;
 if(id==='ruine')return COMO_GATE_IDS.every(k=>w[k]);
 const i=COMO_GATE_IDS.indexOf(id);
 return i<0||COMO_GATE_IDS.slice(0,i).every(k=>w[k]);
}
export function creditComo(wallet,id){
 const old=normalizeComo(wallet.como);if(!canDoComo(old,id))return 0;
 const previous=wallet.balance;wallet.balance=Math.min(9999,wallet.balance+COMO_REWARDS[id]);wallet.como={...old,[id]:true};return wallet.balance-previous;
}
