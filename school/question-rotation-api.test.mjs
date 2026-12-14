import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';

test('lesson draws freeze a different numeric variant per pupil attempt and report its depth',async t=>{
 let now=Date.now();
 const state=initialSchool();
 state.questions.push({id:'dynamic-table-test',type:'number',subject:'Rekenen',station:'pc',level:1,depth:'apply',title:'Wat is {a} × {b}?',choices:[],key:['{answer}'],explanation:'{a} × {b} = {answer}.',hint:'Vermenigvuldig {a} en {b}.',variant:{kind:'arithmetic',operation:'multiply',minA:2,maxA:3,minB:2,maxB:3}});
 const db={read:async()=>structuredClone(state),update:async fn=>fn(state)};
 const server=schoolServer({db,clock:()=>now});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;
 const client=()=>{let cookie='';return async(action,body,expected=200)=>{
  const response=await fetch(origin+'/school/api/'+action,{headers:{cookie,origin,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});
  if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const value=await response.json();assert.equal(response.status,expected,JSON.stringify(value));return value;
 };};
 const teacher=client(),student=client();
 await teacher('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await student('sign-in',{name:'Noor',code:'VLIEGER'});
 const seen=new Set(),shown=[];
 for(let i=0;i<4;i++){
  const lesson=(await teacher('lesson-start',{groupId:'g7',title:'Tafels afwisselen '+i,ids:['dynamic-table-test'],count:1,minutes:3,hints:true,free:false})).lessons.at(-1);
  await student('request',{lessonId:lesson.id});
  const req=(await teacher('view')).requests.at(-1);
  const approved=await teacher('approve',{id:req.id,minutes:2});
  const pin=approved.requests.find(x=>x.id===req.id).pin;
  const play=(await student('unlock',{pin})).play;
  const question=play.questions[0];
  assert.equal(question.id,'dynamic-table-test');assert.equal(question.depth,'apply');assert.ok(!('key' in question));assert.ok(!('variantValues' in question));
  const values=question.title.match(/(\d+) × (\d+)/).slice(1).map(Number);
  const signature=values.join('|');assert.ok(!seen.has(signature),'Dezelfde leerling mag dit operandpaar nog niet opnieuw krijgen.');seen.add(signature);shown.push(question.title);
  const correct=await student('answer',{id:question.id,answers:[String(values[0]*values[1])]});
  assert.equal(correct.correct,true);
  await teacher('lesson-stop',{id:lesson.id});
 }
 assert.equal(seen.size,4);
 const report=await teacher('progress?student=noor');
 const questions=report.sessions.flatMap(x=>x.questions);
 assert.equal(questions.length,4);assert.ok(questions.every(x=>x.depth==='apply'));
 assert.deepEqual(new Set(questions.map(x=>x.title)).size,4);
 assert.equal(JSON.stringify(report).includes('variantValues'),false);
});

test('a draw-pool is capped and cannot exceed its candidate count',async t=>{
 const state=initialSchool();const db={read:async()=>structuredClone(state),update:async fn=>fn(state)};
 const server=schoolServer({db});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;let cookie='';
 const call=async(action,body,expected)=>{const response=await fetch(origin+'/school/api/'+action,{headers:{cookie,origin,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];const json=await response.json();assert.equal(response.status,expected,JSON.stringify(json).slice(0,300));return json;};
 await call('sign-in',{name:'Juf Mara',code:'VLIEGER'},200);
 const ids=state.questions.slice(0,2).map(q=>q.id);
 await call('lesson-start',{groupId:'g7',title:'Te kleine pool',ids,count:3,minutes:5},400);
 const oversized=Array.from({length:101},(_,i)=>({...state.questions[0],id:'cap-test-'+i,title:'Captest '+i}));
 state.questions.push(...oversized);
 await call('lesson-start',{groupId:'g7',title:'Te grote pool',ids:oversized.map(q=>q.id),count:1,minutes:5},400);
});
