import {questions} from './questions.js';
export const subjects=['Aardrijkskunde','Rekenen','Taal','Geschiedenis'];
export const stations={pc:'Bibliotheek-pc',wall:'Wandscherm',bus:'Bushalte'};
const defaults=['pc','wall','wall'];
export const catalog=[...questions.map((q,i)=>({...q,station:defaults[i]})),
 {id:'bus-tijd-01',subject:'Rekenen',level:2,station:'bus',title:'Het is 14:08. Hoeveel minuten duurt het tot bus 12 vertrekt?',answers:['7 minuten','10 minuten','17 minuten'],correct:1,explanation:'Van 14:08 tot 14:18 is 10 minuten.',visual:'bus'},
 {id:'bus-tekst-01',subject:'Taal',level:1,station:'bus',title:'“Bus 12 rijdt vandaag via het station.” Wat betekent “via”?',answers:['Langs','Zonder','Pas na'],correct:0,explanation:'De bus rijdt langs het station.'},
 {id:'muur-geschiedenis-01',subject:'Geschiedenis',level:2,station:'wall',title:'Welk vervoermiddel gebruikten mensen al vóór de elektrische tram?',answers:['De elektrische step','De paardenkoets','De metro'],correct:1,explanation:'De paardenkoets werd al vóór de elektrische tram gebruikt.'},
 {id:'pc-rekenen-02',subject:'Rekenen',level:3,station:'pc',title:'De bibliotheek heeft 120 boeken. Een kwart is uitgeleend. Hoeveel boeken staan er nog?',answers:['30','60','90'],correct:2,explanation:'120 ÷ 4 = 30 uitgeleend. Dus 120 − 30 = 90 over.'},
 {id:'muur-kaart-01',subject:'Aardrijkskunde',level:1,station:'wall',title:'Op een kaart staat noord boven. Welke richting wijst rechts?',answers:['West','Zuid','Oost'],correct:2,explanation:'Met noord boven staat oost rechts.'}
];
const hintsById={
 'kaart-water-01':'Zoek de blauwe lijn. Welke letter raakt de oever?',
 'rekenen-breuk-01':'Tel eerst alle vakken. Dat aantal komt onder de streep.',
 'taal-signaal-01':'Zoek het verbindingswoord dat vertelt wat Noor doet door de dichte brug.',
 'bus-tijd-01':'Begin op 14:08. Tel in minuten tot de eerstvolgende vertrektijd.',
 'bus-tekst-01':'Denk aan de plekken die je onderweg tegenkomt.',
 'muur-geschiedenis-01':'Welk vervoermiddel heeft geen elektriciteit nodig?',
 'pc-rekenen-02':'Bereken eerst een kwart van 120, en trek dat aantal van 120 af.',
 'muur-kaart-01':'Denk aan een kompasroos. Ga vanaf noord een kwartslag met de klok mee.'
};
catalog.forEach(q=>q.hint=hintsById[q.id]);
const byId=new Map(catalog.map(q=>[q.id,q]));
const tidy=(x,max)=>{if(typeof x!=='string'||!x.trim()||x.length>max)throw Error('Controleer de lengte van de les en vragen.');return x.trim();};
export const selectQuestions=(list,min=1,max=3)=>catalog.filter(q=>list.includes(q.subject)&&q.level>=min&&q.level<=max);
function custom(q){
 if(!q||!subjects.includes(q.subject)||!Object.hasOwn(stations,q.station)||![1,2,3].includes(q.level)||!Array.isArray(q.answers)||q.answers.length!==3||![0,1,2].includes(q.correct))throw Error('Een vraag mist een geldig vak, vertrekpunt, antwoord of niveau.');
 const answers=q.answers.map(a=>tidy(a,100)); if(new Set(answers.map(a=>a.toLowerCase())).size!==3)throw Error('Gebruik drie verschillende antwoorden.');
 const item={subject:q.subject,level:q.level,station:q.station,title:tidy(q.title,220),answers,correct:q.correct,explanation:tidy(q.explanation,220)};
 if(typeof q.hint==='string'&&q.hint.trim())item.hint=tidy(q.hint,220);
 return item;
}
function prepare(raw){
 if(!raw||![6,7,8].includes(raw.group)||!Number.isInteger(raw.minutes)||raw.minutes<3||raw.minutes>45||!Array.isArray(raw.items)||raw.items.length<1||raw.items.length>12)throw Error('Kies groep 6–8, 3–45 minuten en 1–12 vragen.');
 const title=tidy(raw.title,60);
 const items=raw.items.map(q=>{if(typeof q==='string'){if(!byId.has(q))throw Error('Deze vraag zit niet in de bibliotheek.');return q;}return custom(q);});
 if(new Set(items.map(q=>JSON.stringify(q))).size!==items.length)throw Error('Een vraag staat twee keer in de route.');
 return {title,group:raw.group,minutes:raw.minutes,items,free:raw.free===true,hints:raw.hints===true};
}
export function normalizeLesson(raw){const p=prepare(raw);return {...p,questions:p.items.map((q,i)=>typeof q==='string'?byId.get(q):{...q,id:'eigen-'+i})};}
export function encodeLesson(raw){const bytes=new TextEncoder().encode(JSON.stringify(prepare(raw)));return 'SS2.'+btoa(Array.from(bytes,x=>String.fromCharCode(x)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');}
export function decodeLesson(code){
 if(typeof code!=='string'||code.trim().length>25000||!/^SS2\.[A-Za-z0-9_-]+$/.test(code.trim()))throw Error('Dit is geen geldige Sleutelstad-lescode.');
 try{const b=atob(code.trim().slice(4).replaceAll('-','+').replaceAll('_','/'));return normalizeLesson(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(b,x=>x.charCodeAt(0)))));}catch{throw Error('Deze lescode is beschadigd of bevat ongeldige vragen.');}
}
export const streetLesson=normalizeLesson({title:'Op weg naar de remise',group:7,minutes:8,free:true,hints:true,items:['kaart-water-01','bus-tijd-01','taal-signaal-01']});
export function stationAction(questions,step,at,done){
 const next=questions[step]?.station;
 if(done||!next)return {action:'done',next:null};
 return {action:next===at?'open':'route',next};
}

export function routeStops(questions,completed,free){
 const open=questions.filter(q=>!completed.has(q.id));
 return free?open:open.slice(0,1);
}
