import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';

test('question save stamps the server time and preserves unknown legacy dates',async t=>{
 let state=initialSchool(),time=Date.parse('2026-12-14T12:00:00Z');
 const db={read:async()=>structuredClone(state),update:async fn=>{const next=structuredClone(state),result=fn(next);state=next;return structuredClone(result);}};
 const server=schoolServer({db,clock:()=>time});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const post=(path,body,cookie='')=>fetch(root+'/school/api/'+path,{method:'POST',headers:{origin:root,cookie,'content-type':'application/json'},body:JSON.stringify(body)});
 const login=await post('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
 const q={title:'Wat is twaalf plus drie?',type:'number',subject:'Rekenen',station:'pc',level:1,depth:'apply',key:['15'],explanation:'Tel drie bij twaalf op.',updatedAt:1};
 const added=await post('question',q,cookie);assert.equal(added.status,200);
 const created=(await added.json()).questions.find(x=>x.title===q.title);
 assert.equal(created.updatedAt,time);
 assert.equal(state.questions[0].updatedAt,undefined);
 time+=1000;
 const changed=await post('question',{...q,id:created.id,hint:'Tel erbij.'},cookie);
 assert.equal(changed.status,200);
 const saved=await fetch(root+'/school/api/view',{headers:{cookie}});
 assert.equal((await saved.json()).questions.find(x=>x.id===created.id).updatedAt,time);
});
