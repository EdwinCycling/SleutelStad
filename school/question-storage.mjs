// Fixed-size slices keep bulky school data below Firestore's 1 MiB per
// document. Stable slice names make committing a single attempt inexpensive.
export const QUESTION_SHARD_SIZE=80;
export const MAX_QUESTIONS=2400;
const REQUEST_SHARD_SIZE=25;
export const REQUEST_LIMIT=400;
export const shardsFor={
 questions:{size:QUESTION_SHARD_SIZE,max:Math.ceil(MAX_QUESTIONS/QUESTION_SHARD_SIZE),limit:MAX_QUESTIONS,count:'questionShardCount',rev:'questionBankRevision',collection:'questionBanks',id:i=>'pack-'+String(i).padStart(3,'0')},
 requests:{size:REQUEST_SHARD_SIZE,max:Math.ceil(REQUEST_LIMIT/REQUEST_SHARD_SIZE),limit:REQUEST_LIMIT,count:'requestShardCount',rev:'requestRevision',collection:'lessonRequests',id:i=>'requests-'+String(i).padStart(3,'0')},
};
export function joinStored(core,key,shards){
 if(core[shardsFor[key].count]!==shards.length||shards.some(s=>!Array.isArray(s?.[key])))throw Error('De schoolgegevens konden niet volledig worden gelezen.');
 return shards.flatMap(s=>s[key]);
}
export function splitStored(core,key){
 const spec=shardsFor[key],list=core[key];
 if(!Array.isArray(list)||list.length>spec.limit)throw Error('De opslaglimiet van deze testschool is bereikt.');
 const slices=[];
 for(let i=0;i<list.length;i+=spec.size)slices.push({[key]:list.slice(i,i+spec.size)});
 delete core[key];core[spec.count]=slices.length;
 return slices;
}
export function changedShards(before,after){
 return after.flatMap((shard,i)=>JSON.stringify(before[i])===JSON.stringify(shard)?[]:[i]);
}
