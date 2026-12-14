// Fixed local address within the shared first district, not a loaded level.
const box=(x,z,a,c)=>Object.freeze({x,z,a,c});
export const OFFICE=Object.freeze({
 door:Object.freeze({x:-5.22,z:-13.34,width:1.42,depth:.11}),
 approach:Object.freeze({x:-8.05,z:-14.76}),
 display:Object.freeze({x:-8.05,y:1.28,z:-15.62,w:.93,h:.55}),
 bounds:Object.freeze({left:-11.17,right:-5.22,near:-10.64,far:-17.27}),
 walls:Object.freeze([
  box(-5.22,-11.635,.22,1.99),box(-5.22,-15.66,.22,3.22),
  box(-11.17,-13.955,.23,6.63),box(-8.195,-10.64,5.95,.22),box(-8.195,-17.27,5.95,.22)
 ])
});
export const OFFICE_CASE=Object.freeze({
 id:'stadsatelier-boekenkast-01',title:'Hoeveel planken moeten we bestellen?',reward:20,
 subject:'Rekenen',level:2,
 brief:'Het Stadsatelier maakt 4 boekenkasten voor de wijk. In iedere kast komen 6 planken. Er liggen al 8 planken in de werkplaats.',
 answers:['12 planken','16 planken','24 planken'],
 hint:'Reken eerst uit hoeveel planken in alle kasten samen komen. Trek daar de voorraad vanaf.',
 explanation:'4 × 6 = 24 planken. Er liggen er al 8, dus we bestellen er 16.',
});
