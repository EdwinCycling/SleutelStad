export const families={gebouwen:'Gebouwen',gevels:'Gevels',daken:'Daken',straat:'Straat',binnen:'Interieur',groen:'Groen',dieren:'Dieren',personages:'Personages'};
export const filter=(items,q,f)=>items.filter(o=>(!f||o.family===f)&&
 [o.name,o.id,families[o.family]].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
export async function catalog(){
 const r=await fetch('./catalogus/index.json');
 if(!r.ok)throw Error('Bronindex ontbreekt');
 return r.json();
}
