import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';
import {splitStored,joinStored} from './question-storage.mjs';

test('only lead can toggle a question, which affects new lessons without deleting history',async t=>{
 let state=initialSchool(),time=10000;
 const db={read:async()=>structuredClone(state),update:async fn=>{const before=structuredClone(state);const result=fn(before);const shards=splitStored(before,'questions');before.questions=joinStored(before,'questions',JSON.parse(JSON.stringify(shards)));state=before;return result;}};
 const server=schoolServer({db,clock:()=>time});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close());
 const origin='http://127.0.0.1:'+server.address().port;
 const use=()=>{let cookie='';return async(action,body,status=200)=>{
  const response=await fetch(origin+'/school/api/'+action,{headers:{cookie,origin,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});
  if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const value=await response.json();assert.equal(response.status,status,JSON.stringify(value).slice(0,200));return value;
 };};
 const lead=use(),teacher=use(),student=use();
 await lead('sign-in',{name:'Juf Mara',code:'VLIEGER'});await teacher('sign-in',{name:'Meester Ben',code:'VLIEGER'});await student('sign-in',{name:'Noor',code:'VLIEGER'});
 const q=state.questions[0],id=q.id,len=state.questions.length,lesson={groupId:'g7',title:'Vraagproef',ids:[id],minutes:4};
 const old=(await lead('lesson-start',lesson)).lessons.at(-1);
 await teacher('question-status',{id,active:false},403);
 await student('question-status',{id,active:false},403);
 await lead('question-status',{id,active:'false'},400);
 await lead('question-status',{id,active:false});
 const read=await lead('view');assert.equal(read.questions.length,len);assert.equal(read.questions[0].active,false);assert.equal(read.questions[0].updatedAt,time);assert.deepEqual(read.questions[0].key,q.key);
 await student('request',{lessonId:old.id});
 assert.equal(state.requests.at(-1).questions[0].id,id);
 await lead('lesson-stop',{id:old.id});
 await lead('lesson-start',lesson,400);
 await lead('lesson-start',{...lesson,count:1},400);
 time+=5000;await lead('question-status',{id,active:true});
 await lead('lesson-start',{...lesson,count:1});
 assert.equal((await lead('view')).questions[0].updatedAt,time);
});
