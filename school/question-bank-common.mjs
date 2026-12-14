// Question authoring helpers. The deterministic order is only for the stored
// catalog; individual pupils are dealt exercise instances by the lesson service.
export const lines = text => text.trim().split('\n').map(line => line.trim()).filter(Boolean).map(line => line.split('|').map(cell => cell.trim()));
const slug = text => text.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const rotate = (array,n) => [...array.slice(n % array.length),...array.slice(0,n % array.length)];
const idRoll = id => Array.from(id).reduce((n,c)=>(Math.imul(n,33)+c.charCodeAt(0))>>>0,5381);
const stableMix=(items,ref)=>{
 const result=[...items];let seed=idRoll(ref);
 for(let i=result.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=Math.floor(seed/2**32*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
};
export function maker(code,subject,defaultStation){
 const make=(ref,type,level,depth,title,choices,key,explanation,hint='',extra={})=>({id:`bank1-${code}-${slug(ref)}`,subject,type,level,depth,title,choices,key,explanation,hint,station:defaultStation,...extra});
 const choice=(ref,level,depth,title,right,wrong,why,hint='',extra={})=>{
  const choices=rotate([right,...wrong],idRoll(ref));
  return make(ref,'choice',level,depth,title,choices,[String(choices.indexOf(right))],why,hint,extra);
 };
 return {
  choice, raw:make,
  short:(ref,level,depth,title,right,why,hint='',extra={})=>make(ref,'short',level,depth,title,[],Array.isArray(right)?right:[String(right)],why,hint,extra),
  number:(ref,level,depth,title,right,why,hint='',extra={})=>make(ref,'number',level,depth,title,[],[String(right)],why,hint,extra),
  yesNo:(ref,level,depth,title,right,why,hint='',extra={})=>make(ref,'truth',level,depth,title,['Waar','Niet waar'],[right?'0':'1'],why,hint,extra),
  multi:(ref,level,depth,title,right,wrong,why,hint='',extra={})=>{
   const choices=rotate([...right,...wrong],idRoll(ref));
   return make(ref,'multi',level,depth,title,choices,right.map(x=>String(choices.indexOf(x))),why,hint,extra);
  },
  order:(ref,level,depth,title,right,why,hint='',extra={})=>{
   const mixed=stableMix(right,ref);
   const choices=mixed.every((value,i)=>value===right[i])?rotate(mixed,1):mixed;
   return make(ref,'order',level,depth,title,choices,right.map(x=>String(choices.indexOf(x))),why,hint,extra);
  },
  match:(ref,level,depth,title,pairs,why,hint='',extra={})=>{
   const choices=pairs.map(([a,b])=>`${a} — ${b}`);
   return make(ref,'match',level,depth,title,choices,choices.map((_,i)=>String(i)),why,hint,extra);
  },
  map:(ref,level,depth,title,right,why,hint='')=>make(ref,'map',level,depth,title,['A1','B1','C1','D1','A2','B2','C2','D2','A3','B3','C3','D3'],[right],why,hint,{visual:'kaart-vlieger'})
 };
}

// Compact authoring rows still get explicit, semantic IDs. Text changes and
// insertion/removal of other rows don't renumber records already in Firestore.
export const choiceTable=(builder,level,depth,text,hint='')=>lines(text).map(row=>{
 if(row.length<6||row.length>8)throw Error(`Ongeldige keuzerij: ${row[0]}`);
 const [id,title,right,wrong1,wrong2,why,otherHint='',wrong3]=row;
 return builder.choice(id,level,depth,title,right,[wrong1,wrong2,...(wrong3?[wrong3]:[])],why,otherHint||hint);
});
