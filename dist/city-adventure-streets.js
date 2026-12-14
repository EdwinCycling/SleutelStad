import {generate} from './world-code.js';
import {curbRibbonFaces,roadRibbonFaces} from './world-junction.js';
import {curveSamples} from './bends.js';

const names=['Fietsenmakersstraat','Hanensteeg','Eikenlaan','Regenboogstraat','Koperbocht',
 'Havensteeg','Wilgenlaan','Korenstraat','Tegelsteeg','Smallepad','Rozemarijnlaan','Zwaluwsteeg',
 'Klokkenstraat','Groene Bocht','Metselaarsgang','Madelieflaan','Letterstraat','Kastanjebocht',
 'Muntsteeg','Appellaan','Waterpoortstraat','Vogeldreef','Kompassteeg','Dennenlaan','Sterrenpad'];
export const ADVENTURE_STREET_COUNT=names.length;
const profiles=[
 {shape:'recht',width:1.75,wall:'#bea58e',road:'#987f69',relief:[0,0,0]},
 {shape:'bochtig',width:.86,wall:'#aba395',road:'#8e8172',relief:[.2,2.4,-.4]},
 {shape:'bochtig',width:1.68,wall:'#aca18e',road:'#9a8463',relief:[1.1,-.60,1.35]},
 {shape:'recht',width:1.28,wall:'#c0b392',road:'#a08f6b',relief:[0,0,0]},
 {shape:'bochtig',width:1.12,wall:'#c9ae99',road:'#a48676',relief:[-.40,1.9,.7]},
];
const format=['Werkbord','Routekaart','Informatiebord','Buurtkiosk','Natuurbord'];
const levels=[1,2,2,3,1];
const topics=['Rekenen','Kaartlezen','Taal','Rekenen','Natuur'];
const compassDirection={noord:'noorden',oost:'oosten',zuid:'zuiden',west:'westen'};
const promptTemplates=[
 (a,b)=>[`De fietsenmaker heeft ${a} fietsen met elk ${b===3?3:2} wielen. Hoeveel wielen telt hij?`,[a*(b===3?3:2),a+(b===3?3:2),a*(b===3?3:2)+2],`Tel per fiets ${b===3?3:2} wielen.`],
 (a,b)=>{const compass=['noord','oost','zuid','west'],i=(a+b)%4;return [`Op de routekaart ligt het plein ten ${compassDirection[compass[i]]} van jou. Welke windrichting volg je terug vanaf het plein?`,[compass[(i+2)%4],compass[i],compass[(i+1)%4]],'Voor de terugweg kies je de tegenovergestelde richting.'];},
 (a,b)=>{const nouns=['bomen','banken','bloemen','vogels','huizen'];const verbs=['groeien','staan','bloeien','vliegen','staan'];const subjects=['De jonge','De houten','De rode','De kleine','De oude'];const i=(a+b)%nouns.length;return [`Welk woord is de persoonsvorm in: “${subjects[i]} ${nouns[i]} ${verbs[i]} hier”?`,[verbs[i],nouns[i],'hier'],'Maak de zin vragend. Welk werkwoord schuift naar voren?'];},
 (a,b)=>[`Voor een speurtocht liggen ${a*12} kaartjes klaar. Ze gaan in ${a} gelijke doosjes. Je haalt uit ieder doosje ${b} kaartjes. Hoeveel zitten er daarna in elk doosje?`,[12-b,12+b,a-b],'Deel het totaal eerst door het aantal doosjes en trek daarna af.'],
 (a,b)=>{const forms=[
  ['Een eend duikt onder. Waarmee beweegt hij goed door het water?',['Zwemvliezen','Snorharen','Voelsprieten'],'Kijk naar de huid tussen de tenen.'],
  ['In de herfst wordt het kouder. Wat doen veel loofbomen?',['Ze laten bladeren vallen','Ze krijgen extra bladeren','Ze stoppen met wortels hebben'],'Kijk naar de grond onder de boom.'],
  ['Welke bezoeker helpt de bloemen door stuifmeel van bloem naar bloem te brengen?',['Een bij','Een mol','Een stekelbaars'],'Zoek een insect dat op bloemen landt.'],
  ['Waarom zetten vogels hun veren op als het koud is?',['Er blijft warme lucht tussen zitten','De veren veranderen in vet','Ze kunnen zo beter zwemmen'],'Een laagje stilstaande lucht helpt warmte vasthouden.'],
  ['Wat doet een plant met zijn wortels?',['Water opnemen','Zonlicht opvangen','Stuifmeel maken'],'Welk deel van de plant zit in de grond?']];
  return forms[Math.floor((a-2)/2)%forms.length];},
];
function makeCase(index){
 const k=index%5,a=2+Math.floor(index/5)*2+(index%3===0?1:0),b=2+(index%4);
 const [brief,answers,hint]=promptTemplates[k](a,b);
 const correct=(index+Math.floor(index/5))%3;
 const choices=answers.map((_,i)=>String(answers[(i-correct+3)%3]));
 return {id:'stadsstraat-01-'+index,title:['Wielen tellen','Vind de terugweg','Woord op het bord','Speurkaartjes verdelen','Dieren en planten'][k],
  brief,answers:choices,correct,hint,subject:topics[k],level:levels[k],reward:levels[k]*10,explanation:'Goed: '+choices[correct]+'.'};
}
function polygon(x,z,rx,rz){return [[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]];}
export function adventureStreet(seed,index,spine,occupied){
 if(index<0||index>=ADVENTURE_STREET_COUNT)return null;
 const roll=generate(seed,index).houses,profile=profiles[index%profiles.length];
 const homes=occupied.filter(h=>h.facing===-1&&!h.street),width=profile.width+((roll[0].roof-1)*.06);
 const free=([x])=>Math.min(8,...homes.map(p=>Math.abs(p.x-x)));
 const gap=(first,last)=>spine.slice(first,last).sort((a,b)=>free(b)-free(a))[0];
 const [xA,kadeA]=gap(3,6),[xB,kadeB]=gap(25,26);
 const joinA=[xA,kadeA+3.3],joinB=[xB,kadeB+3.3];
 const zDeep=Math.max(...spine.map(p=>p[1]),...homes.map(h=>h.z+1.6))+12;
 const at=t=>xA+(xB-xA)*t;
 const centerControls=[[at(.10),zDeep],[at(.3),zDeep+profile.relief[0]],[at(.5),zDeep+profile.relief[1]],
  [at(.7),zDeep+profile.relief[2]],[at(.90),zDeep]];
 const center=curveSamples(centerControls,5);
 const controls=[joinA,[xA,zDeep-3],[at(.025),zDeep-1.6],[at(.060),zDeep-.55],...center,
  [at(.940),zDeep-.55],[at(.975),zDeep-1.6],[xB,zDeep-3],joinB];
 const steps=1,road=roadRibbonFaces(controls,width,.082,null,steps);
 const strip=(faces,y,color,layer)=>faces.map(face=>({kind:'achterstraat',color,y,layer,points:face.map(([x,,z])=>[x,z])}));
 const walkZone=(x,z,rx,rz,kind='achterstraat',color=profile.wall)=>({kind,color,y:.084,layer:9.1,points:polygon(x,z,rx,rz)});
 const [stationX,stationZ]=center[[4,7,10,13,16][index%5]];
 const padZ=stationZ+width+.54,station={id:'straat-'+index,x:stationX,z:padZ,approach:[stationX,padZ-.68],
  label:format[index%5],screen:names[index]+' · '+format[index%5].toLowerCase(),back:'Terug naar de straat',case:makeCase(index)};
 const patrol=index%3===0?{id:'straatdief-'+index,waypoints:centerControls,speed:.98+(roll[4].roof*.08)}:null;
 const surfaces=[
  ...strip(road.faces,.082,profile.wall,9.0),
  walkZone(stationX,padZ,.90,1.05),
  ...strip(roadRibbonFaces(controls,width*.75,.086,null,steps).faces,.086,profile.road,9.3),
  ...[-1,1].flatMap(d=>strip(curbRibbonFaces(controls,width*.77*d,.088,.07*d,null,steps),.088,profile.wall,9.6))
 ];
 return {kind:'avontuurstraat',id:'avontuur-'+index,name:names[index],shape:profile.shape,width,points:road.points,surfaces,joins:[joinA,joinB],
  station,patrol};
}
export function sideStreetTheft(state,id){
 if(!id||state.streetThefts?.includes(id))return null;
 const points=Math.min(5,Math.max(0,state.score));
 state.score-=points;
 state.streetThefts=[...(state.streetThefts||[]),id];
 return points;
}
