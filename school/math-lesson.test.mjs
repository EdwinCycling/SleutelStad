import test from 'node:test';
import assert from 'node:assert/strict';
import {generateMathLesson,normalizeMathLesson} from './math-lesson.mjs';
import {mathTypes} from '../dist/school/math-lesson-options.js';
import {schoolServer} from './server.mjs';
import {initialSchool,score} from './model.mjs';
const types=Object.keys(mathTypes);
const create=(type,level=2,min=2,max=20,terms=5)=>({type,level,min,max,terms});
const rng=()=>.3187;
test('all eleven types serve different, correctly scored questions at three levels',()=>{
 for(const level of [1,2,3]){
  const math=types.map(type=>create(type,level)),lesson={math,drawCount:12};
  const state={requests:[]},seen=new Set();
  for(let i=0;i<5;i++){
   const questions=generateMathLesson(state,lesson,'pupil',rng);
   assert.equal(questions.length,12);assert.equal(new Set(questions.map(q=>q.mathType)).size,types.length);
   for(const q of questions){
    assert.ok(!seen.has(q.title),q.title);seen.add(q.title);
    const v=Number(q.key[0]);assert.ok(Number.isFinite(v));
    assert.ok(score(q,[String(v).replace('.',',')]));
    assert.equal(score(q,[String(v+1)]),false);
    assert.equal(q.level,level);
    assert.ok(['pc','wall','bus'].includes(q.station));
    const numbers=q.title.match(/\d+/g).map(Number);
    if(['add','subtract','mixed'].includes(q.mathType)){
     const signs=[...q.title.matchAll(/([+−]) (\d+)/g)];
     assert.ok(numbers.length<6&&numbers.length>=(q.mathType==='mixed'?3:2));
     assert.ok(numbers.every(x=>x>=2&&x<=20));
     if(q.mathType==='mixed')assert.equal(new Set(signs.map(s=>s[1])).size,2);
     let n=numbers[0];for(const [,sign,num] of signs){n+=sign==='+'?+num:-num;if(level===1)assert.ok(n>=0);}assert.equal(n,v);
    }
    if(q.mathType==='fraction')assert.equal(numbers[0]/numbers[1]*numbers[2],v);
    if(q.mathType==='divide')assert.equal(numbers[0]/numbers[1],v);
    if(q.mathType==='tables')assert.equal(numbers[1]*numbers[2],v);
   }
   state.requests.push({studentId:'pupil',requestedAt:i,questions});
  }
 }
});
test('caps and narrow tables preserve the teacher’s settings',()=>{
 for(const terms of [2,3,4,5]){
  const lesson={math:[create('add',1,2,3,terms)],drawCount:3};
  const questions=generateMathLesson({},lesson,'new',()=>.1);
  assert.ok(questions.every(q=>q.title.match(/\d+/g).length<=terms));
 }
 const lesson={math:[create('tables',1,7,7)],drawCount:6};
 const first=generateMathLesson({},lesson,'noor',rng);
 assert.ok(first.every(q=>q.title.startsWith('Tafel van 7')));
 const repeated=generateMathLesson({requests:[{studentId:'noor',requestedAt:1,questions:first}]},lesson,'noor',rng);
 assert.notEqual(repeated[0].title,first.at(-1).title);
 assert.throws(()=>normalizeMathLesson([create('mixed',1,1,100,2)],1),/Controleer/);
 assert.throws(()=>normalizeMathLesson([create('divide'),create('add')],1),/minstens één per type/);
 assert.throws(()=>generateMathLesson({}, {...lesson,drawCount:7},'noor',rng),/te weinig verschillende/);
});
test('runtime stores math settings and stable private question snapshots; next lesson uses new variants',async t=>{
 const state=initialSchool(),db={read:async()=>structuredClone(state),update:async fn=>fn(state)};
 const server=schoolServer({db});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const client=()=>{let cookie='';return async(action,body,expected=200)=>{
  const response=await fetch(root+'/school/api/'+action,{headers:{cookie,origin:root,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});
  if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const value=await response.json();assert.equal(response.status,expected,JSON.stringify(value).slice(0,350));return value;
 }};
 const teacher=client(),student=client();
 await teacher('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await student('sign-in',{name:'Noor',code:'VLIEGER'});
 const math=[create('mixed',2,5,50,5),create('money',3,10,30)];
 const setup={groupId:'g7',title:'Middag rekenen',math,count:4,minutes:12,free:true};
 await teacher('lesson-start',{...setup,count:1},400);
 const titles=new Set();
 for(let i=0;i<2;i++){
  const l=(await teacher('lesson-start',setup)).lessons.at(-1);assert.equal(l.questionCount,4);
  assert.equal(state.lessons.at(-1).math[0].terms,5);
  await student('request',{lessonId:l.id});
  const run=state.requests.at(-1);
  const approved=await teacher('approve',{id:run.id,minutes:4});
  const pin=approved.requests.find(x=>x.id===run.id).pin;
  const play=(await student('unlock',{pin})).play;assert.equal(play.questions.length,4);
  assert.deepEqual((await student('view')).play.questions,play.questions);
  for(const q of play.questions){
   assert.ok(!('key' in q)&&!('mathType' in q)&&!titles.has(q.title),q.title);titles.add(q.title);
   const answer=state.requests.at(-1).questions.find(s=>s.id===q.id).key[0];
   assert.ok((await student('answer',{id:q.id,answers:[answer.replace('.',',')]})).correct);
  }
  await teacher('lesson-stop',{id:l.id});
 }
 assert.equal(titles.size,8);
});
