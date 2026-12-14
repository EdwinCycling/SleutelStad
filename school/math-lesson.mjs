import {randomUUID} from 'node:crypto';
import {mathTypes,withTerms,minimumTerms,maxMathValue} from '../dist/school/math-lesson-options.js';
const fmt=(n,d=0)=>n.toLocaleString('nl-NL',{useGrouping:false,minimumFractionDigits:d,maximumFractionDigits:d});
const mod=(a,b)=>a%b;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const TIMETABLE=[2,5,10,3,4,6,7,8,9,11,12,13,14,15,16,17,18,19,20,1];
const decimalPlaces=level=>level===1?1:2;
const partner=(t,level)=>t==='tables'?TIMETABLE.slice(0,[6,10,20][level-1]):
 t==='fraction'?[2,3,4,5,6,8,10,12].slice(0,[4,6,8][level-1]):
 t==='percent'?(level===1?[10,25,50]:level===2?[5,10,15,20,25,40,50,75]:[1,2,5,7,12,15,18,30,35,65,75,90]):
 t==='measure'?(level===1?[100,1000]:[10,100,1000]):[];
export function normalizeMathLesson(raw,count){
 if(!Array.isArray(raw)||!raw.length||raw.length>Object.keys(mathTypes).length||
    !Number.isInteger(count)||count<raw.length||count>12)throw new Error('Kies minstens één rekentype en 1 tot 12 vragen, minstens één per type.');
 const used=new Set();
 return raw.map(item=>{
  const {type,level,min,max,terms}=item||{};
  if(!Object.hasOwn(mathTypes,type)||used.has(type)||![1,2,3].includes(level)||
     !Number.isInteger(min)||!Number.isInteger(max)||min<(type==='decimal'||type==='money'?0:1)||max<min||
     max>maxMathValue(type)||(min===max&&['add','subtract','mixed','multiply','divide'].includes(type))||
     (withTerms(type)&&(!Number.isInteger(terms)||terms<minimumTerms(type)||terms>5)))throw new Error('Controleer per rekentype het niveau, het getallenbereik en het aantal termen. Gebruik minstens twee basisgetallen voor gehele bewerkingen.');
  used.add(type);return {type,level,min,max,...(withTerms(type)?{terms}:{})};
 });
}
const specWidth=s=>BigInt(s.max-s.min+1);
const patterns=(type,len)=>type==='mixed'?BigInt(2**(len-1)-2):1n;
const decimalWidth=s=>BigInt(s.max-s.min)*BigInt(10**(s.type==='money'?2:decimalPlaces(s.level)))+1n;
const capacity=s=>{
 const n=specWidth(s);
 if(withTerms(s.type)){let cap=0n;for(let i=minimumTerms(s.type);i<=s.terms;i++)cap+=n**BigInt(i)*patterns(s.type,i);return cap;}
 if(s.type==='decimal'||s.type==='money')return decimalWidth(s)**2n;
 const p=partner(s.type,s.level).length;
 if(s.type==='fraction')return n*BigInt(s.level===1?p:partner(s.type,s.level).reduce((a,d)=>a+d-1,0));
 if(s.type==='time')return n*(s.level===1?288n:1440n);
 return n*(p?BigInt(p):n);
};
function materialize(s,rank){
 const {type,level,min}=s,n=specWidth(s);
 let q,answer,hint,why;
 const base=value=>min+Number(mod(value,n));
 if(withTerms(type)){
  let length=minimumTerms(type), block=n**BigInt(length)*patterns(type,length);
  for(;rank>=block;length++,block=n**BigInt(length)*patterns(type,length))rank-=block;
  const signs=patterns(type,length),pattern=Number(mod(rank,signs))+1;rank/=signs;
  const values=[];for(let i=0;i<length;i++){values.push(base(rank));rank/=n;}
  if(type==='add')values.sort((a,b)=>a-b);
  if(type!=='add'){const i=values.indexOf(Math.max(...values));[values[0],values[i]]=[values[i],values[0]];}
  answer=values[0];
  const steps=[String(answer)];let expression=steps[0];
  for(let i=1;i<length;i++){
   const minus=type==='subtract'||type==='mixed'&&Boolean(pattern&(1<<(i-1)));
   expression+=' '+(minus?'−':'+')+' '+values[i];answer+=minus?-values[i]:values[i];if(level===1&&answer<0)return null;steps.push(String(answer));
  }
  q='Wat is '+expression+'?';hint='Reken van links naar rechts.';why=expression+' = '+answer+'. Tussenuitkomsten: '+steps.join(' → ')+'.';
 }else if(type==='decimal'||type==='money'){
  const d=type==='money'?2:decimalPlaces(level),scale=10**d,width=decimalWidth(s);
  let a=min*scale+Number(mod(rank,width)),b=min*scale+Number(rank/width);
  const minus=level>1;if(minus?a<b:a>b)[a,b]=[b,a];
  answer=(minus?a-b:a+b)/scale;
  const show=x=>(type==='money'?'€ ':'')+fmt(x/scale,d);
  if(type==='money')q=minus?'Je hebt '+show(a)+' en betaalt '+show(b)+'. Hoeveel euro houd je over?':'Een boek kost '+show(a)+' en een spel kost '+show(b)+'. Hoeveel euro betaal je in totaal?';
  else q='Wat is '+show(a)+(minus?' − ':' + ')+show(b)+'?';
  hint=type==='money'?'Reken eerst in centen en zet daarna de komma terug.':'Zet de komma’s onder elkaar.';
  why=show(a)+(minus?' − ':' + ')+show(b)+' = '+(type==='money'?'€ ':'')+fmt(answer,d)+'.';
 }else{
  let a=base(rank),p=partner(type,level),b=p[Number(rank/n)]??base(rank/n);
  if(type==='multiply'||type==='tables'){
   if(type==='multiply'&&a>b)[a,b]=[b,a];
   answer=a*b;q=(type==='tables'?'Tafel van '+a+': wat is ':'Wat is ')+a+' × '+b+'?';hint='Denk aan '+b+' groepjes van '+a+'.';why=a+' × '+b+' = '+answer+'.';
  }else if(type==='divide'){
   answer=a;q='Wat is '+(a*b)+' ÷ '+b+'?';hint='Welk getal maal '+b+' geeft '+(a*b)+'?';why=a+' × '+b+' = '+(a*b)+'.';
  }else if(type==='fraction'){
   let i=Number(rank/n),num=1;
   if(level>1){let j=0;while(i>=p[j]-1){i-=p[j]-1;j++;}b=p[j];num=i+1;}
   const total=a*b;answer=a*num;q='Hoeveel is '+num+'/'+b+' van '+total+'?';
   hint='Deel het geheel eerst door '+b+'.';why=total+' ÷ '+b+' = '+a+'. Daarna '+num+' × '+a+' = '+answer+'.';
  }else if(type==='percent'){
   const total=a*(level===3?100:20);answer=(total*b)/100;q='Wat is '+b+'% van '+total+'?';
   hint='Vermenigvuldig het geheel met '+b+' en deel door 100.';why=total+' × '+b+' ÷ 100 = '+fmt(answer,Number.isInteger(answer)?0:1)+'.';
  }else if(type==='time'){
   const phase=Number(rank/n),start=level===1?(phase*5)%1440:phase,end=(start+a)%1440;
   const time=i=>String(Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
   answer=a;q='De rit start om '+time(start)+' en eindigt '+(start+a>=1440?'de volgende dag om ':'om ')+time(end)+'. Hoeveel minuten duurt de rit?';
   hint='Tel eerst door tot het eerstvolgende hele uur als dat ertussen ligt.';why='Van '+time(start)+' naar '+time(end)+' verstrijken '+a+' minuten.';
  }else{
   const [unit,to]=b===10?['centimeter','millimeter']:b===100?['meter','centimeter']:['liter','milliliter'];
   answer=a*b;q='Hoeveel '+to+' is '+a+' '+unit+'?';hint='Eén '+unit+' is '+b+' '+to+'.';why=a+' × '+b+' = '+answer+' '+to+'.';
  }
 }
 return {title:q,key:[String(answer)],explanation:why,hint};
}
export function generateMathLesson(state,lesson,studentId,rng=Math.random){
 const specs=normalizeMathLesson(lesson.math,lesson.drawCount);
 const past=new Set(),last=new Map();
 for(const request of (state.requests||[]).filter(r=>r.studentId===studentId).sort((a,b)=>a.requestedAt-b.requestedAt)){
  for(const q of request.questions||[]){if(q.subject==='Rekenen')past.add(q.title);if(q.mathType)last.set(q.mathType,q.title);}
 }
 const used=new Set(),result=[],stations=['pc','wall','bus'];
 const order=[...specs];
 for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 for(let i=0,attempt=0;result.length<lesson.drawCount&&attempt<lesson.drawCount*order.length;attempt++,i++){
  const s=order[i%order.length], size=capacity(s);
  const start=BigInt(Math.floor(rng()*Number(size<9007199254740991n?size:9007199254740991n)));
  let step=BigInt(Math.max(1,Math.floor(rng()*Number(size<100003n?size:100003n))));
  while(gcd(step,size)>1n)step++;
  let pick,spare;
  const alreadyDrawnForType=result.some(q=>q.mathType===s.type);
  for(let d=0n,rank=start;d<size&&d<10000n;d++,rank=(rank+step)%size){
   const q=materialize(s,rank);if(!q||used.has(q.title))continue;
   if(!past.has(q.title)){pick=q;break;}
   if(!spare&&(alreadyDrawnForType||q.title!==last.get(s.type)))spare=q;
  }
  pick??=spare;
  if(!pick)continue;
  const index=result.length;
  result.push({id:'reken-'+randomUUID(),type:'number',subject:'Rekenen',station:stations[index%stations.length],level:s.level,
   depth:s.level===3?'reason':'apply',choices:[],mathType:s.type,...pick});
  used.add(pick.title);
 }
 if(result.length!==lesson.drawCount||specs.some(s=>!result.some(q=>q.mathType===s.type)))throw new Error('Voor deze mix zijn er te weinig verschillende sommen. Kies een ruimer bereik of minder vragen.');
 return result;
}
