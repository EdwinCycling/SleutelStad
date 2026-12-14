import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {expandedQuestionPack} from './question-bank.mjs';
const assets=process.env.SLEUTELSTAD_DIST?pathToFileURL(resolve(process.env.SLEUTELSTAD_DIST)+ '/'):new URL('../dist/',import.meta.url);
const {catalog,subjects,stations}=await import(new URL('lessons.js',assets));
const {CITY_ADDRESSES}=await import(new URL('city-addresses.js',assets));
const {MARKET_CASES}=await import(new URL('city-expedition.js',assets));
export const types=['choice','truth','number','short','multi','order','match','map'];
export const depths=['recognize','apply','reason'];
export const fields={subjects:[...subjects,'Kaartlezen','Natuur & techniek','Algemene kennis'],stations:{...stations,office:'Stadsatelier',home:'Lindehuis',market:'Boekenmarkt',maproom:'Kaartenhuis'},types};
export const clean=(v,n=60)=>{
 if(typeof v!=='string'||!v.trim()||v.trim().length>n) throw Error('Vul de verplichte velden in en houd de tekst kort.');
 return v.trim();
};
const canon=v=>v.trim().toLocaleLowerCase('nl').replace(/\s+/g,' ');
const number=v=>/^-?\d+(?:[.,]\d+)?$/.test(v.trim())?Number(v.trim().replace(',','.')):NaN;
const seq=n=>Array.from({length:n},(_,i)=>String(i));
// The 71 original items predate depth metadata. Only these authored IDs
// are backfilled semantically; old teacher questions retain an explicit tag.
const legacyReason=new Set([
 'stadsatelier-boekenkast-01','lindehuis-tablet-bord-01','kaartenhuis-water-01','boekenmarkt-brug-02',
 'plus-kaart-plek','plus-rekenen-breuken-vergelijken','plus-logica-aandacht'
]);
const legacyApply=new Set([
 'kaart-water-01','rekenen-breuk-01','taal-signaal-01','bus-tijd-01','bus-tekst-01','pc-rekenen-02','muur-kaart-01','boekenmarkt-stapel-01',
 'rekenen-getal','rekenen-komma','taal-invul','taal-vormen','taal-alfabet','geschiedenis-volgorde','natuur-kringloop','rekenen-plat',
 'plus-kaart-kompas','plus-kaart-legenda','plus-kaart-schaal','plus-kaart-route','plus-aardrijkskunde-waterkring',
 'plus-rekenen-tafel7','plus-rekenen-breuk','plus-rekenen-tijd','plus-rekenen-geld','plus-rekenen-kommagetal','plus-rekenen-veelvoud',
 'plus-taal-alfabet','plus-taal-woordsoorten','plus-geschiedenis-tijdlijn','plus-natuur-voedselketen','plus-logica-patroon',
 'plus-rekenen-omtrek','plus-taal-leesteken','plus-kaart-schaal-rekenen','plus-taal-samengesteld'
]);
export function withQuestionDepth(q){
 if(depths.includes(q.depth))return q;
 const depth=legacyReason.has(q.id)?'reason':q.type==='map'||legacyApply.has(q.id)||['number','order'].includes(q.type)?'apply':'recognize';
 return {...q,depth};
}

function arithmeticVariant(raw,type,subject,title,explanation,hint,key){
 if(raw===undefined)return {};
 const {kind,operation,minA,maxA,minB,maxB}=raw||{};
 const width=(maxA-minA+1)*(maxB-minB+1);
 if(kind!=='arithmetic'||type!=='number'||!['Rekenen','Kaartlezen'].includes(subject)||
    !['add','subtract','multiply','divide'].includes(operation)||
    ![minA,maxA,minB,maxB].every(n=>Number.isSafeInteger(n)&&n>=1&&n<=20000)||
    maxA<minA||maxB<minB||width<2||width>30000||
    !title.includes('{a}')||!title.includes('{b}')||title.includes('{answer}')||hint.includes('{answer}')||
    [title,explanation,hint].some(text=>/[{}]/.test(text.replaceAll(/\{(?:a|b|answer)\}/g,'')))||
    key?.length!==1||key[0]!=='{answer}')throw Error('Ongeldig reken- of tafelsjabloon.');
 let feasible=0;
 for(let a=minA;a<=maxA&&feasible<2;a++)for(let b=minB;b<=maxB&&feasible<2;b++){
  if((operation!=='subtract'||a>=b)&&(operation!=='divide'||a%b===0))feasible++;
 }
 if(feasible<2)throw Error('Het rekensjabloon moet minstens twee verschillende sommen opleveren.');
 return {variant:{kind,operation,minA,maxA,minB,maxB}};
}

export function question(q) {
 const {type,subject,station,level}=q;
 if(q.depth!==undefined&&!depths.includes(q.depth))throw Error('Kies herkennen, toepassen of redeneren.');
 const depth=q.depth||withQuestionDepth(q).depth;
 if(!types.includes(type)||!fields.subjects.includes(subject)||!Object.hasOwn(fields.stations,station)||![1,2,3].includes(level))throw Error('Kies een vraagtype, vak, plek en niveau.');
 const title=clean(q.title,260),explanation=clean(q.explanation,400),hint=q.hint?.trim()?clean(q.hint,240):'';
 if(type==='map'){
  const key=Array.isArray(q.key)?q.key.map(x=>String(x).trim().toUpperCase()):[];
  if(key.length!==1||!/^([A-D][1-3])$/.test(key[0]))throw Error('Kies één juist vak op de kaart, bijvoorbeeld B2.');
  return {title,type,subject,station,level,depth,choices:['A1','B1','C1','D1','A2','B2','C2','D2','A3','B3','C3','D3'],key,explanation,hint,visual:'kaart-vlieger'};
 }
 const variant=arithmeticVariant(q.variant,type,subject,title,explanation,hint,q.key);
 const choices=(type==='truth'?['Waar','Niet waar']:['number','short'].includes(type)?[]:q.choices||[]).map(x=>clean(x,120));
 const key=(q.key||[]).map(x=>clean(x,120));
 const unique=a=>new Set(a.map(canon)).size===a.length;
 const full=seq(choices.length);
 if(choices.length>8||key.length>8||!unique(choices)||!unique(key)||key.length<1)throw Error('Gebruik verschillende keuzes en passende antwoorden.');
 if(type==='number'&&!variant.variant&&(key.length!==1||!Number.isFinite(number(key[0]))))throw Error('Geef één geldig getal als antwoord.');
 if(['choice','truth','multi','order','match'].includes(type)){
  if(choices.length<2||key.some(k=>!full.includes(k)))throw Error('Kies minstens twee opties en geldige antwoorden.');
  if(['choice','truth'].includes(type)&&key.length!==1 || type==='multi'&&key.length<2 ||
     ['match','order'].includes(type)&&key.length!==choices.length)throw Error('Geef voor dit vraagtype alle juiste opties op.');
  if(type==='match'&&choices.some(c=>c.split(' — ').length!==2||c.split(' — ').some(x=>!x.trim())))throw Error('Schrijf elk paar als begrip — antwoord.');
  if(type==='match'&&!unique(choices.map(c=>c.split(' — ')[1])))throw Error('Kies verschillende antwoorden om te koppelen.');
 }
 return {title,type,subject,station,level,depth,choices,key,explanation,hint,...variant};
}
export function score(q,answers){
 if(!Array.isArray(answers)||answers.length!==(['short','number'].includes(q.type)?1:q.key.length)||
    answers.some(x=>typeof x!=='string'||x.length>120))return false;
 if(q.type==='number')return number(answers[0])===number(q.key[0]);
 if(q.type==='map')return canon(answers[0]).toUpperCase()===q.key[0];
 if(q.type==='short')return q.key.some(k=>canon(k)===canon(answers[0]));
 if(q.type==='multi')return new Set(answers).size===answers.length&&answers.every(v=>q.key.includes(v));
 return q.key.every((k,i)=>k===answers[i]);
}
const make=(id,type,level,subject,title,choices,key,explanation,station='pc')=>({id,...question({id,type,level,subject,station,title,choices,key,explanation})});
// Small, teacher-reviewed expansion set. Stable IDs make importing this into
// an already-running demo safe; importing twice never creates duplicates.
export function extraQuestionPack(){
 const rows=[
  ['plus-kaart-kompas','choice',1,'Kaartlezen','Je kijkt op een kaart met het noorden bovenaan. In welke richting ligt de bibliotheek rechts van het plein?',['Oost','West','Zuid'],['0'],'Op een kaart met noord bovenaan is rechts oost.','maproom','Zoek eerst de bovenkant van de kaart.','river'],
  ['plus-kaart-legenda','match',2,'Kaartlezen','Koppel het kaartsymbool aan de plek.',['≈ — Water','▣ — Gebouw','✿ — Bloemenperk'],['0','1','2'],'Een legenda legt uit welke plek ieder symbool betekent.','maproom','Lees de legenda van boven naar beneden.','river'],
  ['plus-kaart-schaal','number',3,'Kaartlezen','Op de kaart is 1 centimeter gelijk aan 200 meter. Hoeveel meter is 4 centimeter?',[],['800'],'Vier keer 200 meter is 800 meter.','maproom','Vermenigvuldig de kaartafstand met 200.',''],
  ['plus-kaart-route','order',2,'Aardrijkskunde','Zet de route van school naar de brug in de juiste volgorde.',['Steek het plein over','Verlaat de school','Loop naar de brug'],['1','0','2'],'Eerst verlaat je de school, dan steek je het plein over en daarna loop je naar de brug.','maproom','Wat moet je doen voordat je het plein oversteekt?',''],
  ['plus-kaart-water','truth',2,'Aardrijkskunde','Een rivier stroomt meestal naar lager gelegen grond.',[],['0'],'Water stroomt door de zwaartekracht meestal naar lager gelegen gebieden.','maproom','Denk aan de richting waarin water vanzelf stroomt.',''],
  ['plus-aardrijkskunde-provincie','short',2,'Aardrijkskunde','In welke provincie ligt Delft?',[],['Zuid-Holland'],'Delft ligt in Zuid-Holland.','wall','Delft ligt in het westen van Nederland.',''],
  ['plus-aardrijkskunde-rivier','choice',1,'Aardrijkskunde','Welke rivier stroomt door Rotterdam?',['De Nieuwe Maas','De IJssel','De Vecht'],['0'],'De Nieuwe Maas stroomt door Rotterdam.','wall','De stad heeft een grote haven.',''],
  ['plus-aardrijkskunde-land','match',2,'Aardrijkskunde','Koppel het land aan de hoofdstad.',['Frankrijk — Parijs','Spanje — Madrid','Italië — Rome'],['0','1','2'],'Parijs, Madrid en Rome zijn de hoofdsteden van deze landen.','maproom','Kijk naar de eerste letter van de hoofdstad.',''],
  ['plus-aardrijkskunde-waterkring','order',2,'Natuur & techniek','Zet de waterkringloop in de juiste volgorde.',['Water valt als regen','De zon verwarmt water','Waterdamp vormt wolken'],['1','2','0'],'De zon verwarmt water, waterdamp vormt wolken en daarna valt neerslag.','wall','Wat gebeurt er met water als het warm wordt?',''],
  ['plus-rekenen-tafel7','number',1,'Rekenen','Er staan 7 banken met 4 plaatsen. Hoeveel plaatsen zijn dat?',[],['28'],'Zeven keer vier is 28.','home','Tel zeven groepjes van vier.',''],
  ['plus-rekenen-breuk','choice',1,'Rekenen','Welke breuk is even groot als de helft?',['2/4','1/3','3/4'],['0'],'Twee van vier gelijke stukken is de helft.','pc','Stel je een pizza met vier stukken voor.','fraction'],
  ['plus-rekenen-tijd','short',2,'Rekenen','De bus vertrekt om 14:18 en de rit duurt 27 minuten. Hoe laat komt de bus aan? Gebruik uu:mm.',[],['14:45'],'Van 14:18 tot 14:30 zijn het 12 minuten. Nog 15 minuten brengt je op 14:45.','bus','Tel eerst tot het volgende halve uur.','bus'],
  ['plus-rekenen-geld','number',1,'Rekenen','Een bouwdeel kost 35 dukaten. Je hebt 80 dukaten. Hoeveel houd je over?',[],['45'],'80 min 35 is 45 dukaten.','market','Trek eerst 30 en daarna 5 af.',''],
  ['plus-rekenen-kommagetal','number',3,'Rekenen','Een pad is 2,5 meter lang en wordt 1,25 meter langer. Hoe lang is het nu? Gebruik een komma.',[],['3.75'],'2,5 plus 1,25 is 3,75 meter.','office','Zet de komma’s onder elkaar.',''],
  ['plus-rekenen-veelvoud','multi',2,'Rekenen','Welke getallen zijn deelbaar door 5?',['12','25','40','33'],['1','2'],'Getallen die eindigen op 0 of 5 zijn deelbaar door 5.','pc','Kijk naar het laatste cijfer.',''],
  ['plus-taal-werkwoord','choice',1,'Taal','Welk woord is een werkwoord?',['De fiets','Fietsen','Blauw'],['1'],'Fietsen zegt wat iemand kan doen.','home','Een werkwoord vertelt vaak wat iemand doet.',''],
  ['plus-taal-tegenovergesteld','short',1,'Taal','Wat is het tegenovergestelde van ‘breed’?',['smal'],['smal'],'Smal betekent het tegenovergestelde van breed.','market','Denk aan een heel smal straatje.',''],
  ['plus-taal-alfabet','order',1,'Taal','Zet deze woorden op alfabetische volgorde.',['Lantaarn','Brug','Plein'],['1','0','2'],'Brug begint met B, lantaarn met L en plein met P.','pc','Vergelijk de eerste letter.',''],
  ['plus-taal-meervoud','choice',1,'Taal','Wat is het meervoud van ‘stad’?',['Staden','Steden','Stads'],['1'],'Het meervoud van stad is steden.','office','De a verandert in een e.',''],
  ['plus-taal-woordsoorten','multi',3,'Taal','Welke woorden zijn bijvoeglijke naamwoorden?',['Groen','Fietsen','Smalle','Morgen'],['0','2'],'Groen en smalle vertellen iets over een zelfstandig naamwoord.','home','Welk woord kan vertellen hoe iets eruitziet?',''],
  ['plus-taal-synoniem','match',2,'Taal','Koppel het woord aan een woord dat ongeveer hetzelfde betekent.',['Snel — Vlug','Blij — Vrolijk','Begin — Start'],['0','1','2'],'Deze woorden hebben ongeveer dezelfde betekenis.','wall','Zoek woorden met bijna dezelfde betekenis.',''],
  ['plus-geschiedenis-tijdlijn','order',2,'Geschiedenis','Zet deze manieren van vervoer van oud naar nieuw.',['Elektrische tram','Paardenwagen','Stoomtrein'],['1','2','0'],'Paardenwagens kwamen vóór stoomtreinen en elektrische trams.','maproom','Welke manier gebruikt geen motor?',''],
  ['plus-geschiedenis-eeuw','choice',2,'Geschiedenis','In welke eeuw leven we nu?',['21e eeuw','20e eeuw','22e eeuw'],['0'],'De jaren 2001 tot en met 2100 horen bij de 21e eeuw.','wall','We leven in de jaren 2000.',''],
  ['plus-geschiedenis-bron','truth',2,'Geschiedenis','Een oude foto kan een bron zijn waarmee je iets over vroeger ontdekt.',[],['0'],'Een foto kan laten zien hoe mensen of plekken er vroeger uitzagen.','maproom','Een bron helpt je informatie over vroeger te vinden.',''],
  ['plus-natuur-plant','match',1,'Natuur & techniek','Koppel het deel van de plant aan wat het vooral doet.',['Wortel — Neemt water op','Blad — Vangt licht op','Bloem — Kan zaden helpen vormen'],['0','1','2'],'Wortels nemen water op, bladeren vangen licht op en bloemen kunnen zaden vormen.','home','Denk aan wat een plant uit de grond haalt.',''],
  ['plus-natuur-voedselketen','order',2,'Natuur & techniek','Zet deze voedselketen in de juiste volgorde.',['Kikker','Insect','Plant'],['2','1','0'],'Een insect kan van een plant eten en een kikker kan een insect eten.','wall','Wat eet het insect?',''],
  ['plus-natuur-materiaal','multi',2,'Natuur & techniek','Welke materialen kunnen met een magneet worden aangetrokken?',['IJzer','Papier','Staal','Hout'],['0','2'],'IJzer en staal worden door een magneet aangetrokken.','office','Denk aan materialen waar veel spijkers van zijn gemaakt.',''],
  ['plus-natuur-weer','truth',1,'Natuur & techniek','Wolken bestaan uit heel kleine waterdruppeltjes of ijskristallen.',[],['0'],'Wolken bestaan uit kleine waterdruppeltjes en soms ijskristallen.','wall','Wolken zijn niet alleen waterdamp.',''],
  ['plus-natuur-licht','choice',2,'Natuur & techniek','Welk voorwerp geeft zelf licht?',['Een spiegel','Een lamp','Een witte muur'],['1'],'Een brandende lamp maakt zelf licht.','home','Welke kun je aan- en uitzetten om licht te maken?',''],
  ['plus-logica-patroon','short',2,'Rekenen','Welk getal komt hierna: 3, 6, 9, 12, …?',[],['15'],'Er komt telkens 3 bij: 12 plus 3 is 15.','pc','Zoek uit hoeveel er steeds bijkomt.',''],
  ['plus-logica-aandacht','truth',1,'Aardrijkskunde','Als je naar het noorden kijkt, ligt het oosten aan je rechterhand.',[],['0'],'Met noord voor je ligt oost rechts en west links.','maproom','Denk aan een gewone kaart met noord boven.','river'],
  ['plus-kaart-plek','choice',1,'Kaartlezen','Op een plattegrond staat de speeltuin ten zuiden van de school. Waar ligt de school vanaf de speeltuin?',['Ten noorden','Ten oosten','Ten zuiden'],['0'],'Als de speeltuin zuidelijk van school ligt, ligt school noordelijk van de speeltuin.','maproom','Keer de richting om.',''],
  ['plus-rekenen-omtrek','number',2,'Rekenen','Een vierkant plein heeft zijden van 8 meter. Hoeveel meter is de omtrek?',[],['32'],'Vier zijden van 8 meter is samen 32 meter.','office','Tel alle vier de zijden op.',''],
  ['plus-rekenen-breuken-vergelijken','choice',3,'Rekenen','Welke breuk is het grootst?',['1/2','3/4','2/3'],['1'],'Drie vierde is 0,75 en is groter dan de andere breuken.','pc','Vergelijk de breuken met dezelfde noemer.','fraction'],
  ['plus-taal-leesteken','choice',2,'Taal','Welk leesteken hoort achter deze vraag: “Waar is de brug”',['?','.','!'],['0'],'Een vraag eindigt met een vraagteken.','home','Kijk wat voor soort zin het is.',''],
  ['plus-geschiedenis-uitvinding','match',2,'Geschiedenis','Koppel de uitvinding aan wat die mogelijk maakte.',['Boekdrukkunst — Veel boeken maken','Kompas — Richting bepalen','Fiets — Jezelf op wielen verplaatsen'],['0','1','2'],'Deze uitvindingen maakten respectievelijk boeken, navigeren en vervoer makkelijker.','maproom','Waarmee kun je richting vinden?',''],
  ['plus-kaart-schaal-rekenen','number',3,'Aardrijkskunde','Op een plattegrond is de afstand 3 centimeter. 1 centimeter is 250 meter. Hoeveel meter is de echte afstand?',[],['750'],'Drie maal 250 meter is 750 meter.','maproom','Vermenigvuldig 3 met 250.',''],
  ['plus-natuur-diergroepen','multi',2,'Natuur & techniek','Welke dieren zijn zoogdieren?',['Kip','Konijn','Koe','Kikker'],['1','2'],'Konijnen en koeien zijn zoogdieren.','home','Zoogdieren voeden hun jongen met melk.',''],
  ['plus-taal-samengesteld','short',2,'Taal','Maak van ‘fiets’ en ‘bel’ één samengesteld woord.',[],['fietsbel'],'Fietsbel schrijf je als één woord.','market','Zet de twee woorden achter elkaar.','']
 ];
 const pack=rows.map(([id,type,level,subject,title,choices,key,explanation,station='pc',hint='',visual=''])=>{try{return {...make(id,type,level,subject,title,choices,key,explanation,station),hint,visual};}catch(e){throw Error(`${id}: ${e.message}`);}});
 const mapRows=[
  ['plus-kaartpunt-bibliotheek','De bibliotheek staat op vak B1. Je loopt vanaf daar één vak naar het zuiden. Op welk vak kom je?', 'B2','Vanaf B1 één vak naar het zuiden is B2, bij het plein.','Volg dezelfde kolom en ga één rij omlaag.'],
  ['plus-kaartpunt-school','Je staat bij de school op vak A3. Je loopt één vak naar het oosten. Op welk vak kom je?', 'B3','Vanaf A3 één vak naar het oosten is B3, bij het fietsenrek.','Oost is rechts op deze plattegrond.'],
  ['plus-kaartpunt-plein','Het plein staat op vak B2. Je gaat één vak naar het oosten. Op welk vak kom je?', 'C2','Vanaf B2 één vak naar het oosten is C2, bij de fontein.','Oost is rechts; blijf op rij 2.'],
  ['plus-kaartpunt-brug','Je staat op vak C3 bij de brug. Je loopt één vak naar het noorden. Op welk vak kom je?', 'C2','Vanaf C3 één vak naar het noorden is C2, bij de fontein.','Noord is boven op de plattegrond.']
 ].map(([id,title,answer,explanation,hint])=>({id,...question({type:'map',level:2,subject:'Kaartlezen',station:'maproom',title,choices:[],key:[answer],explanation,hint}),visual:'kaart-vlieger'}));
 return [...pack,...mapRows];
}
export function initialSchool(){
 const existing=[...catalog,...CITY_ADDRESSES.map(a=>({...a.case,station:a.id})),...MARKET_CASES.map(q=>({...q,station:'market'}))];
 const original=existing.map(q=>({...make(q.id,'choice',q.level,q.subject,q.brief?q.title+': '+q.brief:q.title,q.answers,[String(q.correct)],q.explanation||q.hint||q.answers[q.correct],Object.hasOwn(fields.stations,q.station)?q.station:'pc'),hint:q.hint||'',visual:q.visual||''}));
 const extra=[
 ['rekenen-getal','number',1,'Rekenen','In drie kratten zitten telkens zes appels. Hoeveel appels zijn het samen?',[],['18'],'Drie keer zes is achttien.'],
 ['rekenen-komma','number',3,'Rekenen','Hoeveel meter is 125 centimeter?',[],['1.25'],'Honderd centimeter is één meter.'],
 ['taal-invul','short',1,'Taal','Schrijf het meervoud van ‘boek’.',[],['boeken'],'Het meervoud is boeken.'],
 ['taal-vormen','multi',2,'Taal','Welke woorden zijn zelfstandige naamwoorden?', ['Tafel','Snel','Fiets','Lopen'],['0','2'],'Tafel en fiets geven een ding een naam.'],
 ['taal-alfabet','order',1,'Taal','Zet de woorden op alfabetische volgorde.',['Vos','Appel','Maan'],['1','2','0'],'A komt vóór M en V.'],
 ['geschiedenis-volgorde','order',2,'Geschiedenis','Zet de vervoermiddelen van oud naar nieuw.',['Elektrische trein','Paardenkoets','Stoomtrein'],['1','2','0'],'De paardenkoets kwam vóór de stoomtrein en elektrische trein.'],
 ['kaart-hoofdstad','match',2,'Aardrijkskunde','Koppel ieder land aan zijn hoofdstad.',['België — Brussel','Nederland — Amsterdam','Duitsland — Berlijn'],['0','1','2'],'Brussel, Amsterdam en Berlijn zijn de hoofdsteden.','wall'],
 ['kaart-rivieren','truth',1,'Aardrijkskunde','De Rijn stroomt door Nederland.',[],['0'],'De Rijn bereikt Nederland bij Lobith.','wall'],
 ['kaart-richtingen','multi',1,'Aardrijkskunde','Welke woorden zijn windrichtingen?',['Noordoost','Rondom','Zuid','Onderaan'],['0','2'],'Noordoost en zuid zijn windrichtingen.'],
 ['natuur-mengsel','choice',2,'Natuur & techniek','Welke stof lost op in water?',['Zout','Zand','IJzervijlsel'],['0'],'Zout kan oplossen in water.'],
 ['natuur-kringloop','order',3,'Natuur & techniek','Begin bij water in de zee. Wat gebeurt daarna?',['Neerslag','Verdamping','Wolkenvorming'],['1','2','0'],'Water verdampt, vormt wolken en valt als neerslag.'],
 ['natuur-waar','truth',2,'Natuur & techniek','Alle vogels kunnen vliegen.',[],['1'],'Een struisvogel en een pinguïn kunnen bijvoorbeeld niet vliegen.'],
 ['natuur-herkennen','match',2,'Natuur & techniek','Welk dier hoort bij welke omschrijving?',['Geit — Hoefdier','Kip — Vogel','Konijn — Haasachtige'],['0','1','2'],'De dieren behoren tot verschillende groepen.'],
 ['rekenen-plat','number',2,'Rekenen','Een tuin is vier meter breed en zeven meter lang. Hoeveel vierkante meter groot is hij?',[],['28'],'Vier keer zeven is 28.'],
 ['taal-synoniem','short',2,'Taal','Geef één ander woord voor ‘beginnen’.',[],['starten','aanvangen'],'Starten en aanvangen betekenen ook beginnen.']
 ].map(args=>make(...args));
 return {version:1,groups:[{id:'g7',name:'Groep 7 · Wolken',level:7},{id:'g8',name:'Groep 8 · Wind',level:8},{id:'lab',name:'Rekenclub',level:7}],
  people:[
   {id:'mara',name:'Juf Mara',role:'lead',groupIds:[]},{id:'ben',name:'Meester Ben',role:'teacher',groupIds:['g8']},
   {id:'noor',name:'Noor',role:'student',groupIds:['g7','lab']},{id:'sam',name:'Sam',role:'student',groupIds:['g7']},
   {id:'yara',name:'Yara',role:'student',groupIds:['g8']},{id:'milo',name:'Milo',role:'student',groupIds:['g8']}],
  questions:[...original,...extra,...extraQuestionPack()],lessons:[],requests:[]};
}

let standard;
export function standardQuestionPack(){
 if(!standard){
  // The legacy IDs remain intact so historical scores and lesson references
  // keep pointing at the same questions when an existing bank is upgraded.
  const legacy=initialSchool().questions;
  const extra=expandedQuestionPack().map(row=>{
   try{
    const {id,visual,source,topic}=row;
    if(typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{2,68}$/.test(id)||!depths.includes(row.depth))throw Error('Geen geldige ID of diepgang.');
    return {id,...question(row),...(visual?{visual}:{}),...(source?{source}:{}),...(topic?{topic}:{})};
   }catch(error){throw Error(`Vraag ${row.id}: ${error.message}`);}
  });
  standard=[...legacy,...extra];
  if(standard.length!==1000)throw Error('De standaardvragenbank moet 1.000 vragen bevatten.');
  if(new Set(standard.map(q=>q.id)).size!==standard.length)throw Error('Dubbele ID in de standaardvragen.');
 }
 return standard;
}
function correctLegacyDefault(q){
 if(q.id==='plus-aardrijkskunde-rivier'&&q.title==='Welke rivier stroomt door Rotterdam?'&&q.choices?.[0]==='De Maas'&&q.key?.[0]==='0'&&q.explanation==='De Nieuwe Maas stroomt door Rotterdam.'){
  return {...q,choices:['De Nieuwe Maas',...q.choices.slice(1)]};
 }
 if(q.id==='plus-rekenen-tijd'&&q.title==='De bus vertrekt om 14:18 en de rit duurt 27 minuten. Hoe laat komt de bus aan? Schrijf bijvoorbeeld 14:45.'&&q.key?.[0]==='14:45'){
  return {...q,title:q.title.replace('Schrijf bijvoorbeeld 14:45.','Gebruik uu:mm.'),explanation:'Van 14:18 tot 14:30 zijn het 12 minuten. Nog 15 minuten brengt je op 14:45.'};
 }
 return q;
}
export function upgradeQuestionBank(state){
 const pack=standardQuestionPack(),existing=new Set(state.questions.map(q=>q.id)),fresh=pack.filter(q=>!existing.has(q.id));
 state.questions=[...state.questions.map(q=>withQuestionDepth(correctLegacyDefault(q))),...structuredClone(fresh)];
 state.standardQuestionCount=pack.length;
 return {added:fresh.length,total:state.questions.length,standard:pack.length};
}
