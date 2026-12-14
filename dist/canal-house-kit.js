// One source for seeded street silhouettes. Coordinates are normalized and
// attach at the same roofline as the existing 2.40 m façade modules.
export const GABLE_PROFILES=Object.freeze({
 trapgevel:[[-.5,0],[-.5,.20],[-.40,.20],[-.40,.42],[-.30,.42],[-.30,.65],[-.20,.65],[-.20,.88],[-.10,.88],[-.10,1],[.10,1],[.10,.88],[.20,.88],[.20,.65],[.30,.65],[.30,.42],[.40,.42],[.40,.20],[.50,.20],[.50,0]],
 halsgevel:[[-.5,0],[-.5,.20],[-.38,.22],[-.29,.29],[-.22,.44],[-.22,.78],[-.16,.85],[0,1],[.16,.85],[.22,.78],[.22,.44],[.29,.29],[.38,.22],[.5,.20],[.5,0]],
 klokgevel:[[-.5,0],[-.5,.14],[-.42,.19],[-.34,.27],[-.30,.40],[-.28,.55],[-.24,.68],[-.18,.78],[-.10,.84],[0,1],[.10,.84],[.18,.78],[.24,.68],[.28,.55],[.30,.40],[.34,.27],[.42,.19],[.5,.14],[.5,0]],
 tuitgevel:[[-.5,0],[-.5,.1],[-.11,.82],[-.11,1],[.11,1],[.11,.82],[.50,.1],[.50,0]],
 lijstgevel:[[-.5,0],[-.5,1],[.5,1],[.5,0]],
});
const kinds=Object.keys(GABLE_PROFILES);
export const ROW_STYLE=Object.freeze([
 {brick:'#a06350',roof:'dakpannen',door:'#536653',sill:'#b1a08a'},
 {brick:'#b38969',roof:'dakpannen',door:'#3f5963',sill:'#ceb99d'},
 {brick:'#886355',roof:'mansarde',door:'#764f47',sill:'#c1ac92'}
]);
export function canalHouseDesign(p,index){
 if(p.street==='woonstraat'||p.street==='parklus-woonrij')return {row:true,...ROW_STYLE[(p.rowSlot+index)%ROW_STYLE.length]};
 if(p.street)return null;
 const n=Number.isInteger(p.houseSlot)?p.houseSlot:p.facade;
 const kind=kinds[(n+index*2)%kinds.length];
 return {kind,roof:kind==='lijstgevel'?'platdak':p.roof===1?'mansarde':'dakpannen',
  rise:{trapgevel:1.88,halsgevel:1.91,klokgevel:1.95,tuitgevel:1.85,lijstgevel:.34}[kind],
  trim:kind==='trapgevel'?'#b29b82':'#d7c4a4'};
}
