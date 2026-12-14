import {curveSamples} from './bends.js';

// Fictional extensions surround the traced historical center. Shared endpoint
// coordinates make junctions explicit; geometry never depends on load order.
const halles=[-147,-167],marais=[-206,-151],montmartre=[-153,-199];
const canal=[-214,-193],ateliers=[-253,-147],garden=[-145,-110];
const places=[
 ['halles','Les Halles',halles,'Marché aux livres','boek','#b3a68e',[
  [[-155.13,-150.213],[-154,-158],[-150,-164],halles],
  [halles,[-135,-167],[-127,-160],[-131,-149],[-141.18,-141.657]],
  [halles,[-160,-169],[-169.89,-145.191]],
  [halles,[-146,-181],[-145,-194],montmartre],
  [[-169.89,-145.191],[-174,-155],[-181,-159],[-193,-155],marais],
 ]],
 ['marais','Le Marais',marais,'Cour des Horlogers','telefoon','#bdae9b',[
  [[-198.42,-136.914],[-201,-144],marais],
  [marais,[-218,-151],[-223,-158],[-221,-169],[-210,-174]],
  [[-217.95,-134.496],[-226,-135],[-233,-144],[-229,-152],[-223,-158]],
  [marais,[-205,-166],[-210,-174],[-213,-184],canal],
  [[-229,-152],[-242,-147],ateliers],
 ]],
 ['montmartre','Montmartre',montmartre,'Place des Peintres','bord','#bfac95',[
  [[-146,-181],[-139,-184],[-138,-195],[-145,-201],montmartre],
  [montmartre,[-160,-206],[-172,-211],[-181,-207]],
  [montmartre,[-156,-216],[-165,-221],[-176,-217],[-181,-207]],
  [[-181,-207],[-181,-191],[-175,-175],[-179.43,-142.959]],
  [[-181,-207],[-191,-202],[-199,-191],canal],
 ]],
 ['canal','Canal Saint-Martin',canal,'Quai des Écluses','bord','#a4a497',[
  [canal,[-225,-198],[-232,-207],[-240,-213],[-250,-217]],
  [[-221,-169],[-233,-174],[-243,-182],[-249,-195],[-250,-217]],
  [[-225,-198],[-227,-188],[-233,-174]],
  [[-250,-217],[-260,-209],[-269,-194],[-266,-183]],
  [[-266,-183],[-257,-178],[-243,-182]],
 ]],
 ['ateliers','Faubourg des Ateliers',ateliers,'Cour des Mécaniciens','tablet','#ad9683',[
  [ateliers,[-261,-151],[-270,-160],[-272,-173],[-266,-183]],
  [ateliers,[-251,-163],[-246,-171],[-243,-182]],
  [[-233,-144],[-240,-132],[-251,-129],[-260,-135],ateliers],
  [[-260,-135],[-272,-134],[-281,-144],[-280,-156],[-270,-160]],
  [[-246,-171],[-255,-170],[-264,-173],[-272,-173]],
 ]],
 ['luxembourg','Jardin du Luxembourg',garden,'Jardin des Lecteurs','boek','#aaa88b',[
  [[-141.54,-89.856],[-136,-98],[-136,-106],garden],
  [garden,[-154,-113],[-157.65,-122.034]],
  [garden,[-146,-103],[-151,-96],[-159,-93],[-167,-95],[-167,-104]],
  [[-167,-104],[-165,-110],[-154,-113]],
  [[-159,-93],[-170,-89],[-183,-89],[-197.7,-90.414]],
 ]],
];
export const PARIS_DISTRICTS=places.map(([id,name,[x,z],title,device,stone,lines])=>({
 id,name,center:{x,z},title,device,stone,
 paths:lines.map(p=>curveSamples(p,4)),
}));
export const PARIS_NORTH_WATER=curveSamples([[-216,-204],[-222,-210],[-232,-215],[-242,-220],[-251,-224],[-261,-220],[-271,-210],[-278,-201],[-285,-192]],5);

const demo=[
 ['Boekenkraam','Rekenen',1,'Op de kraam liggen 5 stapels van 8 boeken. De verkoper haalt 7 boeken weg. Hoeveel blijven er over?',['33','35','40'],0,'Vijf keer acht is 40. Daar gaan 7 boeken van af.'],
 ['De stilstaande klok','Rekenen',2,'De klok stond stil op 9.40. Het is nu 11.15. Hoelang staat de klok al stil?',['1 uur en 25 minuten','1 uur en 35 minuten','2 uur en 25 minuten'],1,'Van 9.40 naar 10.00 is 20 minuten; daarna nog 1 uur en 15 minuten.'],
 ['Het straatportret','Taal',1,'Welk woord zegt iets over het portret in: “De schilder maakt een kleurig portret”?',['schilder','maakt','kleurig'],2,'Kleurig vertelt hoe het portret eruitziet.'],
 ['Twee waterstanden','Natuur',2,'Een boot moet van laag naar hoog water. Wat gebeurt er in een sluis om de boot hoger te brengen?',['Het water rond de boot stijgt','De sluis trekt de boot uit het water','De boot laat water weglopen'],0,'De sluis laat water binnen. De boot stijgt mee omdat hij drijft.'],
 ['Tandwielen tellen','Rekenen',3,'Een groot tandwiel heeft 48 tanden. Een klein tandwiel heeft er 12. Het grote wiel draait 3 keer rond. Hoe vaak draait het kleine wiel rond?',['4','9','12'],2,'Per grote ronde gaan er 48 tanden voorbij. Dat zijn 4 kleine rondes. Drie keer vier is twaalf.'],
 ['Een route door de stad','Aardrijkskunde',2,'Je loopt vanaf het park eerst naar het oosten en dan naar het noorden. Welke twee richtingen nemen je via dezelfde route terug?',['Noorden, dan westen','Zuiden, dan westen','Westen, dan zuiden'],1,'Je loopt de stukjes in omgekeerde volgorde én in omgekeerde richting.'],
];
const stationsOffset=[[-.95,1.58],[1.14,1.35],[1.75,1.14],[1.11,1.55],[1.30,1.56],[2.43,-.61]];
export const PARIS_STATIONS=PARIS_DISTRICTS.map((d,i)=>{
 const [title,subject,level,brief,answers,correct,explanation]=demo[i],offset=stationsOffset[i];
 return {
  id:'straat-parijs-'+d.id,x:d.center.x+offset[0],z:d.center.z+offset[1],label:d.title,device:d.device,
  screen:d.name+' · '+d.title,back:'Terug naar Parijs',
  case:{id:'parijs-proef-'+d.id,title,subject,level,brief,answers,correct,reward:level*10,explanation},
 };
});
const parisStationLabels=new Map(PARIS_STATIONS.map(s=>[s.id,s.screen]));
export const parisSchoolPlaceLabel=id=>parisStationLabels.get(id)??null;

// A recognizable branch in each district. Coordinates are the standing
// position at the counter, not the footprint behind it. No branch owns stock.
export const PARIS_SHOPS=Object.freeze(PARIS_DISTRICTS.map(d=>Object.freeze({
 id:'steenwerf-'+d.id,district:d.id,name:d.name,label:'De Steenwerf',x:d.center.x-2.08,z:d.center.z-1.10,
})));
