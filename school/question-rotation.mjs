// Server-only helpers for per-pupil question selection and arithmetic variants.
// A lesson may keep either its legacy fixed question snapshots or a bounded
// pool of ids. A student's assigned questions are frozen in that student's
// request so retries/reloads never generate a different answer.
const randIndex=(rng,n)=>Math.max(0,Math.min(n-1,Math.floor(rng()*n)));
export function shuffled(values,rng=Math.random){
 const out=[...values];
 for(let i=out.length-1;i>0;i--){const j=randIndex(rng,i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function validRange(v){return Number.isInteger(v)&&v>=0&&v<=20000;}
function pick(rng,min,max){return min+randIndex(rng,max-min+1);}
function pairsFor(spec){
 const pairs=[];
 for(let a=spec.minA;a<=spec.maxA;a++)for(let b=spec.minB;b<=spec.maxB;b++){
  if(spec.operation==='subtract'&&a<b)continue;
  if(spec.operation==='divide'&&(b===0||a%b!==0))continue;
  pairs.push([a,b]);
 }
 return pairs;
}
export function instantiateQuestion(question,rng=Math.random,usedPairs=[]){
 const spec=question?.variant;
 if(!spec)return {...question};
 if(question.type!=='number'||spec.kind!=='arithmetic'||
    !['add','subtract','multiply','divide'].includes(spec.operation)||
    !validRange(spec.minA)||!validRange(spec.maxA)||!validRange(spec.minB)||!validRange(spec.maxB)||
    spec.minA>spec.maxA||spec.minB>spec.maxB||(spec.maxA-spec.minA+1)*(spec.maxB-spec.minB+1)>30_000||question.key?.[0]!=='{answer}'||
    !question.title?.includes('{a}')||!question.title?.includes('{b}')){
  throw Error(`Ongeldige rekenvariant voor vraag ${question?.id||''}.`);
 }
 const pairs=pairsFor(spec);
 if(!pairs.length)throw Error(`Deze rekenvariant heeft geen geldige som: ${question.id||''}.`);
 const prior=new Set(usedPairs.map(p=>`${p.a}|${p.b}`));
 const fresh=pairs.filter(([a,b])=>!prior.has(`${a}|${b}`));
 // Once every operand pair has been seen, keep variation alive: avoid the
 // immediately preceding pair whenever at least one alternative exists.
 const last=usedPairs.at(-1);
 const exhausted=fresh.length===0&&pairs.length>1&&last
  ?pairs.filter(([a,b])=>a!==last.a||b!==last.b):pairs;
 const pool=fresh.length?fresh:exhausted;
 const [a,b]=pool[pick(rng,0,pool.length-1)];
 const answer=String(({add:()=>a+b,subtract:()=>a-b,multiply:()=>a*b,divide:()=>a/b})[spec.operation]());
 const tokens={a:String(a),b:String(b),answer};
 const render=value=>typeof value==='string'?value.replace(/\{(a|b|answer)\}/g,(_,name)=>tokens[name]):value;
 const result={...question};
 for(const field of ['title','explanation','hint'])if(typeof result[field]==='string')result[field]=render(result[field]);
 result.choices=(result.choices||[]).map(render);
 result.key=(result.key||[]).map(render);
 result.variantValues={a,b};
 delete result.variant;
 return result;
}
function questionHistory(state,studentId){
 const lessons=new Map((state.lessons||[]).map(l=>[l.id,l]));
 const lastSeen=new Map(),variants=new Map();
 const runs=(state.requests||[]).filter(r=>r.studentId===studentId).sort((a,b)=>(a.requestedAt||0)-(b.requestedAt||0));
 for(const r of runs){
  const assigned=Array.isArray(r.questions)?r.questions:lessons.get(r.lessonId)?.questions||[];
  for(const q of assigned)if(q?.id){
   lastSeen.set(q.id,r.requestedAt||0);
   if(q.variantValues&&Number.isInteger(q.variantValues.a)&&Number.isInteger(q.variantValues.b)){
    const prior=variants.get(q.id)||[];prior.push(q.variantValues);variants.set(q.id,prior);
   }
  }
 }
 return {lastSeen,variants};
}
export function assignQuestions(state,lesson,studentId,{rng=Math.random}={}){
 const bank=new Map((state.questions||[]).map(q=>[q.id,q]));
 const candidates=Array.isArray(lesson.poolIds)?lesson.poolIds.map(id=>bank.get(id)).filter(Boolean):lesson.questions||[];
 const pool=candidates.filter((q,i)=>q?.id&&candidates.findIndex(candidate=>candidate?.id===q.id)===i);
 const count=Number.isInteger(lesson.drawCount)?lesson.drawCount:pool.length;
 if(!pool.length||count<1||count>12||count>pool.length)throw Error('De gekozen vragenpool is niet groot genoeg voor deze les.');
 const history=questionHistory(state,studentId),seen=history.lastSeen;
 const lessonFrequency=new Map();
 const lessons=new Map((state.lessons||[]).map(l=>[l.id,l]));
 for(const r of state.requests||[])if(r.lessonId===lesson.id){
  const assigned=Array.isArray(r.questions)?r.questions:lessons.get(r.lessonId)?.questions||[];
  for(const q of assigned)lessonFrequency.set(q.id,(lessonFrequency.get(q.id)||0)+1);
 }
 // Give never/least-recently-used questions priority, randomizing ties. This
 // preserves teacher's candidate pool while giving each pupil a personal draw.
 const ranked=shuffled(pool,rng).sort((a,b)=>{
  const aLast=seen.has(a.id)?seen.get(a.id):Number.NEGATIVE_INFINITY;
  const bLast=seen.has(b.id)?seen.get(b.id):Number.NEGATIVE_INFINITY;
  if(aLast!==bLast)return aLast<bLast?-1:1;
  return (lessonFrequency.get(a.id)||0)-(lessonFrequency.get(b.id)||0);
 });
 let selected=ranked.slice(0,count);
 if(!lesson.free){const rank=new Map(pool.map((q,i)=>[q.id,i]));selected.sort((a,b)=>rank.get(a.id)-rank.get(b.id));}
 return selected.map(q=>instantiateQuestion(q,rng,history.variants.get(q.id)||[]));
}
