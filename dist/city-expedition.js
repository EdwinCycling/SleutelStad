export const MARKET_CASES=Object.freeze([
 {id:'boekenmarkt-stapel-01',title:'Vul de boekenkist',subject:'Rekenen',level:1,reward:10,correct:1,
  brief:'Er liggen drie stapels in de kist. In elke stapel liggen vier boeken. Hoeveel boeken gaan er naar het Kaartenhuis?',
  answers:['7 boeken','12 boeken','16 boeken'],visual:'stacks',hint:'Tel vier boeken per stapel, en doe dat drie keer.',
  explanation:'Drie stapels van vier boeken: 4 + 4 + 4 = 12.'},
 {id:'boekenmarkt-brug-02',title:'Welke brug naar het Kaartenhuis?',subject:'Kaartlezen',level:2,reward:20,correct:2,
  brief:'Je begint bij de boekenkraam. Brug A is dicht. Brug B eindigt bij een hek. Via welke brug bereik je het Kaartenhuis?',
  answers:['Brug A','Brug B','Brug C'],visual:'bridges',hint:'Zoek een open brug met een pad dat doorloopt tot aan het huis.',
  explanation:'Via brug C loopt het pad helemaal tot aan het Kaartenhuis.'},
]);
export const foundMapKey=state=>MARKET_CASES.every(q=>state.cityCases?.includes(q.id));
export const marketNext=state=>MARKET_CASES.find(q=>!state.cityCases?.includes(q.id));
export const MAP_ROOM=Object.freeze({
 id:'maproom',label:'Kaartenhuis',doorName:'de deur van het Kaartenhuis',device:'kaarttafel',screen:'Kaartenhuis · oude stadskaart',back:'Terug naar het Kaartenhuis',
 door:{x:-78.55,z:-25.47,width:1.55,depth:.12},approach:{x:-81.05,z:-25.47},
 display:{x:-81.05,y:1.40,z:-27.01,w:.91,h:.52},
 bounds:{left:-86.15,right:-78.55,near:-23.25,far:-27.85},
 case:{id:'kaartenhuis-water-01',title:'Wonen aan het water',subject:'Aardrijkskunde',level:2,reward:20,correct:0,visual:'river',
  brief:'Bekijk de kaart. Waar kan de bewoner het makkelijkst een boot direct bij het huis aanleggen?',
  answers:['Bij huis A','Bij huis B','Bij huis C'],hint:'Een boot ligt aan de oever; zoek het huis dat daar direct naast staat.',
  explanation:'Huis A ligt direct aan het water. B en C liggen verder van de oever.'},
});
export const MAP_POCKET=Object.freeze([[-86.5,-33],[-76.6,-33],[-76.6,-22.55],[-86.5,-22.55]]);
export const mapDoorStatus=(address,state)=>address.id!=='maproom'||foundMapKey(state);
