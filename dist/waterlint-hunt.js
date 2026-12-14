const pickup=(id,label,type,x,z,y,prompt,clue,schoolLabel=null)=>Object.freeze({id:'waterlint-'+id,label,type,x,z,y,prompt,clue,schoolLabel});
export const WATERLINT_FINDS=Object.freeze([
 pickup('schetsboek','Schetsboek','book',-18.66,4.87,.56,'Bekijk het schetsboek',
  'Op de laatste bladzijde staat een koperkleurige sleutel naast bloemen. Het briefje erbij: “Niet langs het water zoeken. Kijk eens waar de huizen een bocht maken.”','Waterlint · gevonden schetsboek'),
 pickup('fietsbel','Fietsbel','bell',-36.76,10.94,.39,'Pak de fietsbel','Onder de bel staat een heel klein bruggetje gegraveerd. Die hoort bij de oude fiets van de brugwachter.'),
 pickup('sleutel','Koperen sleutel','keys',-28.78,18.86,.26,'Pak de koperen sleutel',
  'Aan het label zie je een golfje. Deze sleutel past op de brugwachterskist, ergens bij de waterkant.'),
 pickup('brief','Verloren brief','letter',-22.98,3.54,.48,'Lees de verloren brief',
  '“De brugwachter bewaart zijn penning in een houten kist. De kist staat aan het eind van een kade.”','Waterlint · gevonden brief')
]);
export const WATERLINT_CHEST=Object.freeze({id:'waterlint-brugwachterskist',label:'Brugwachterskist',x:-18.40,z:11.03,reward:20,schoolLabel:'Waterlint · brugwachterskist'});
const valid=new Set([...WATERLINT_FINDS.map(f=>f.id),WATERLINT_CHEST.id]);
export function waterlintProgress(raw){
 if(!Array.isArray(raw))return [];
 const list=[...new Set(raw.filter(id=>valid.has(id)))];
 return list.filter(id=>id!==WATERLINT_CHEST.id||list.includes('waterlint-sleutel'));
}
export function waterlintTargets(state,school=false){
 if(school)return [...WATERLINT_FINDS.filter(f=>f.schoolLabel),WATERLINT_CHEST];
 const have=waterlintProgress(state?.waterlint);
 return [...WATERLINT_FINDS,WATERLINT_CHEST].filter(f=>!have.includes(f.id));
}
export function waterlintChestQuestion(seed='Waterlint'){
 const n=Array.from(seed).reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,413);
 const count=3+n%4,each=4+(n>>>5)%5,extra=2+(n>>>8)%4,total=count*each+extra;
 const correct=(n>>>12)%3;
 const answers=[total+2,total-extra,total+each];
 answers[correct]=total;
 return {prompt:`De brugwachter telt ${count} volle zakjes met in elk zakje ${each} munten. Er liggen nog ${extra} losse munten. Hoeveel telt hij er in totaal?`,
  answers,correct,explanation:`${count} × ${each} + ${extra} = ${total} munten.`};
}
export function useWaterlintFind(state,id,answer,seed){
 const found=waterlintTargets(state).find(f=>f.id===id);
 if(!found)return null;
 if(found===WATERLINT_CHEST){
  if(!state.waterlint?.includes('waterlint-sleutel'))return {kind:'locked',found};
  const question=waterlintChestQuestion(seed);
  if(answer===undefined)return {kind:'quiz',found,question};
  if(answer!==question.correct)return {kind:'wrong',found,question};
 }
 state.waterlint=[...waterlintProgress(state.waterlint),id];
 if(found===WATERLINT_CHEST){state.score+=found.reward;return {kind:'open',found};}
 return {kind:'picked',found};
}
