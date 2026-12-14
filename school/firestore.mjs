import {randomUUID} from 'node:crypto';
import {initialSchool,upgradeQuestionBank} from './model.mjs';
import {shardsFor,joinStored,splitStored,changedShards} from './question-storage.mjs';
const encode=v=>v===null?{nullValue:null}:typeof v==='string'?{stringValue:v}:typeof v==='boolean'?{booleanValue:v}:
 typeof v==='number'?(Number.isSafeInteger(v)?{integerValue:String(v)}:{doubleValue:v}):Array.isArray(v)?{arrayValue:{values:v.map(encode)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,encode(x)]))}};
const decode=v=>v.mapValue?decodeMap(v.mapValue.fields):v.arrayValue?(v.arrayValue.values||[]).map(decode):
 v.integerValue!==undefined?Number(v.integerValue):v.doubleValue??v.stringValue??v.booleanValue??null;
const decodeMap=(d={})=>Object.fromEntries(Object.entries(d).map(([k,v])=>[k,decode(v)]));
export function schoolStore({port=8184,schoolId='de-vlieger'}={}) {
 if(!Number.isInteger(port)||port<1||port>65535||!/^de-vlieger(?:-[a-z0-9]{1,30})?$/.test(schoolId))throw Error('Ongeldige emulatorconfiguratie.');
 // The emulator is the only destination: no production credentials or network fallback.
 const url=new URL(`http://127.0.0.1:${port}/v1/projects/demo-sleutelstad/databases/(default)/documents/schools/${schoolId}/demo/state`);
 const name=url.pathname.split('/v1/')[1],shardName=(key,i)=>{
  const spec=shardsFor[key];return name.replace(/demo\/state$/,spec.collection+'/'+spec.id(i));
 };
 const target=new URL('/v1/projects/demo-sleutelstad/databases/(default)/documents:commit',url);
 const shardUrl=(key,i)=>new URL('/v1/'+shardName(key,i),url);
 const cache={};
 async function request(target,opts={}){
  return fetch(target,{...opts,headers:{authorization:'Bearer owner','content-type':'application/json'},signal:AbortSignal.timeout(6000)});
 }
 async function readCore(){
  let r=await request(url);
  if(r.status===404){
   const core=initialSchool();upgradeQuestionBank(core);
   const shards=splitStored(core,'questions');
   core.questionBankRevision=randomUUID();
   const writes=[{update:{name,...encode(core).mapValue},currentDocument:{exists:false}},
    ...shards.map((slice,j)=>({update:{name:shardName('questions',j),...encode(slice).mapValue}}))];
   await request(target,{method:'POST',body:JSON.stringify({writes})});
   r=await request(url);

  }
  if(!r.ok)throw Error('De Firestore-testdatabase is niet bereikbaar.');
  const doc=await r.json();return {core:decodeMap(doc.fields),updateTime:doc.updateTime};
 }
 async function readDoc(bank=true){
  for(let i=0;i<5;i++){
   const {core,updateTime}=await readCore(),data={...core},keys=bank?['questions','requests']:['requests'],stored={};
   let verify=false;
   await Promise.all(keys.map(async key=>{
    const spec=shardsFor[key],count=core[spec.count];
    if(count===undefined){stored[key]=[];return;}
    if(!Number.isInteger(count)||count<0||count>spec.max)throw Error('Ongeldige schoolopslag.');
    if(cache[key]?.rev===core[spec.rev]&&cache[key]?.slices?.length===count){stored[key]=structuredClone(cache[key].slices);return;}
    verify=true;
    stored[key]=await Promise.all(Array.from({length:count},async(_,j)=>{
     const r=await request(shardUrl(key,j));return r.ok?decodeMap((await r.json()).fields):null;
    }));
   }));
   // An import cannot be observed half-written when another instance
   // commits between separate REST reads.
   if(verify&&keys.some(key=>core[shardsFor[key].rev]!==undefined)){
    const latest=(await readCore()).core;
    if(keys.some(key=>latest[shardsFor[key].rev]!==core[shardsFor[key].rev]))continue;
   }
   for(const key of keys){
    const spec=shardsFor[key];
    if(core[spec.count]===undefined)continue;
    data[key]=joinStored(core,key,stored[key]);
    cache[key]={rev:core[spec.rev],slices:structuredClone(stored[key])};
   }
   return {data,updateTime,stored,keys};
  }
  throw Error('De schoolgegevens zijn intussen veranderd. Probeer nog eens.');
 }
 return {
  read:async({bank=true}={})=>(await readDoc(bank)).data,
  async update(fn,{bank=true}={}){
   for(let i=0;i<5;i++){
    const {data,updateTime,stored,keys}=await readDoc(bank),before=structuredClone(stored);
    const result=fn(data),writes=[],next={},core={...data};
    for(const key of keys){
     const spec=shardsFor[key],after=splitStored(core,key),indexes=changedShards(before[key],after);
     if(indexes.length||before[key].length!==after.length||!core[spec.rev])core[spec.rev]=randomUUID();
     next[key]={rev:core[spec.rev],slices:after};
     for(const j of indexes)writes.push({update:{name:shardName(key,j),...encode(after[j]).mapValue}});
     for(let j=after.length;j<before[key].length;j++)writes.push({delete:shardName(key,j)});
    }
    writes.unshift({update:{name,...encode(core).mapValue},currentDocument:{updateTime}});
    const r=await request(target,{method:'POST',body:JSON.stringify({writes})});
    if(r.ok){Object.assign(cache,next);return result;}
    const err=await r.json().catch(()=>({}));
    if(!['FAILED_PRECONDITION','ABORTED'].includes(err.error?.status))throw Error('Wijziging opslaan in Firestore is niet gelukt.');
   }
   throw Error('De les is intussen veranderd. Probeer nog eens.');
  }
 };
}
