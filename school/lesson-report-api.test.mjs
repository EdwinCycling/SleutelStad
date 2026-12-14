import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';

function memoryStore(seed){let state=structuredClone(seed);return {read:async()=>structuredClone(state),update:async fn=>{const next=structuredClone(state),result=fn(next);state=next;return structuredClone(result);}};}
function client(root){let cookie='';const call=async(path,expect=200)=>{
 const response=await fetch(root+'/school/api/'+path,{headers:{cookie,origin:root}});
 const setCookie=response.headers.get('set-cookie');if(setCookie)cookie=setCookie.split(';')[0];
 assert.equal(response.status,expect,`${path}: ${await response.clone().text()}`);return response;
};call.setCookie=value=>{cookie=value;};return call;}

test('lesson report routes enforce group access and download lesson and pupil exports',async t=>{
 const now=Date.parse('2026-12-14T11:00:00+01:00'),seed=initialSchool();
 seed.lessons=[{id:'report-demo',title:'Kleine rekenroute',groupId:'g7',open:false,openedAt:now-600000,closedAt:now-1000,minutes:5,totalPausedMs:0,hints:true,free:false,
  roster:[{id:'noor',name:'Noor'},{id:'sam',name:'Sam'}],questions:[{id:'q',title:'Hoeveel kwartieren?',type:'number',station:'pc',subject:'Rekenen',level:2,key:['4']}]}];
 seed.requests=[{id:'run',studentId:'noor',lessonId:'report-demo',requestedAt:now-590000,startedAt:now-300000,endsAt:now-1000,finishedAt:now-1000,minutes:5,questions:seed.lessons[0].questions,done:['q'],points:10,activity:{q:{attempts:1,wrong:0,hintUsed:false,lastAt:now-2000}},liveEvents:[{id:'ans',at:now-2000,kind:'answer',correct:true,subject:'Rekenen',level:2,title:'Hoeveel kwartieren?',pointsEarned:10}]}];
 const server=schoolServer({db:memoryStore(seed),clock:()=>now});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const root=`http://127.0.0.1:${server.address().port}`,lead=client(root),teacher=client(root);
 const signin=await fetch(root+'/school/api/sign-in',{method:'POST',headers:{origin:root,'content-type':'application/json'},body:JSON.stringify({name:'Juf Mara',code:'VLIEGER'})});
 assert.equal(signin.status,200);const cookie=signin.headers.get('set-cookie').split(';')[0];
 // Set the verified lead session directly on the client helper without exposing it in the test result.
 lead.setCookie(cookie);
 const otherSignIn=await fetch(root+'/school/api/sign-in',{method:'POST',headers:{origin:root,'content-type':'application/json'},body:JSON.stringify({name:'Meester Ben',code:'VLIEGER'})});
 assert.equal(otherSignIn.status,200);teacher.setCookie(otherSignIn.headers.get('set-cookie').split(';')[0]);
 const json=await lead('lesson-report?lessonId=report-demo');const report=await json.json();
 assert.equal(report.summary.solved,1);assert.equal(report.students.length,2);assert.equal(report.students[1].status,'unstarted');
 assert.ok(!JSON.stringify(report).includes('"key"'));
 await teacher('lesson-report?lessonId=report-demo',403);
 const xlsx=await lead('lesson-report.xlsx?lessonId=report-demo&studentId=noor');
 assert.match(xlsx.headers.get('content-type'),/spreadsheetml/);assert.equal((await xlsx.arrayBuffer()).byteLength>100,true);
 const pdf=await lead('lesson-report.pdf?lessonId=report-demo&studentId=noor');
 assert.equal(pdf.headers.get('content-type'),'application/pdf');assert.equal((await pdf.arrayBuffer()).byteLength>100,true);
 const csv=await lead('lesson-report.csv?lessonId=report-demo');assert.match(csv.headers.get('content-type'),/text\/csv/);
});
