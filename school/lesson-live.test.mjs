import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';

function memoryStore(seed=initialSchool()){
 let state=structuredClone(seed);
 return {
  read:async()=>structuredClone(state),
  update:async fn=>{const next=structuredClone(state),result=fn(next);state=next;return structuredClone(result);},
  snapshot:()=>structuredClone(state)
 };
}
function client(root){
 let cookie='';
 const call=async(action,body,expected=200)=>{
  const isPost=body!==undefined;
  const response=await fetch(root+'/school/api/'+action,{headers:{cookie,origin:root,'content-type':'application/json'},...(isPost?{method:'POST',body:JSON.stringify(body)}:{})});
  if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const data=await response.json();
  assert.equal(response.status,expected,`${action}: ${JSON.stringify(data)}`);
  return data;
 };
 call.cookie=()=>cookie;
 return call;
}

test('lesson live is group-scoped, snapshots roster, records only safe activity, and pause freezes pupil timer',async t=>{
 let clock=1_800_000_000_000;
 const db=memoryStore(),server=schoolServer({db,clock:()=>clock});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const head=client(root),teacher=client(root),pupil=client(root),other=client(root);
 await head('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await teacher('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await pupil('sign-in',{name:'Noor',code:'VLIEGER'});
 await other('sign-in',{name:'Meester Ben',code:'VLIEGER'});
 await db.update(s=>{s.questions.find(q=>q.id==='rekenen-getal').hint='Tel in stapjes.';return s;});

 const start=await teacher('lesson-start',{groupId:'g7',title:'Kleine rekenles',ids:['rekenen-getal'],minutes:5,hints:true,free:false});
 const lessonId=start.lessons.at(-1).id;
 assert.deepEqual(db.snapshot().lessons.at(-1).roster,[{id:'noor',name:'Noor'},{id:'sam',name:'Sam'}]);
 // A pupil added later is not silently inserted into an already-running class roster.
 await head('person',{name:'Nova',role:'student',groupIds:['g7']});
 let live=await teacher('lesson-live?lesson='+lessonId);
 assert.equal(live.students.length,2);
 assert.equal(live.summary.notStarted,2);
 await other('lesson-live?lesson='+lessonId,undefined,403);
 await other('lesson-pause',{id:lessonId},403);

 await pupil('request',{lessonId});
 let overview=await teacher('view');
 let request=overview.requests.find(x=>x.studentId==='noor');
 assert.equal(request.lessonId,lessonId);
 await teacher('approve',{id:request.id,minutes:3});
 overview=await teacher('view');request=overview.requests.find(x=>x.id===request.id);
 const pin=request.pin;assert.match(pin,/^\d{6}$/);
 await pupil('unlock',{pin});
 const started=await pupil('view');
 assert.equal(started.play.status,'playing');
 const initialEnd=started.play.endsAt;
 clock+=1_000;
 await pupil('hint',{id:'rekenen-getal'});
 clock+=20_000;
 await teacher('lesson-pause',{id:lessonId});
 live=await teacher('lesson-live?lesson='+lessonId);
 assert.equal(live.lesson.paused,true);
 assert.equal(live.students.find(x=>x.id==='noor').state,'paused');
 const pausedView=await pupil('view');
 assert.equal(pausedView.play.status,'paused');
 assert.equal(pausedView.play.remainingMs,159_000);
 await pupil('answer',{id:'rekenen-getal',answers:['18']},403);
 clock+=90_000; // Paused time must not consume the student's remaining 159 seconds.
 live=await teacher('lesson-live?lesson='+lessonId);
 assert.equal(live.students.find(x=>x.id==='noor').state,'paused');
 assert.equal(live.students.find(x=>x.id==='noor').endsAt,initialEnd);
 assert.equal(live.students.find(x=>x.id==='noor').answersLast2m,0);
 await teacher('lesson-resume',{id:lessonId});
 const resumed=await pupil('view');
 assert.equal(resumed.play.status,'playing');
 assert.equal(resumed.play.endsAt,clock+159_000);
 assert.equal(db.snapshot().lessons.at(-1).totalPausedMs,90_000);
 assert.equal(db.snapshot().requests[0].pausedTotalMs,90_000);

 await pupil('answer',{id:'rekenen-getal',answers:['19']});
 clock+=1;
 await pupil('answer',{id:'rekenen-getal',answers:['18']});
 live=await teacher('lesson-live?lesson='+lessonId);
 assert.equal(live.students.find(x=>x.id==='noor').state,'complete');
 assert.equal(live.students.find(x=>x.id==='noor').done,1);
 assert.equal(live.students.find(x=>x.id==='noor').points,10);
 assert.equal(live.summary.answersLast2m,2);
 assert.equal(live.summary.correctLast2m,1);
 assert.equal(live.summary.hintsLast2m,1);
 assert.equal(live.summary.pointsLast2m,10);
 assert.deepEqual(live.events.map(x=>x.kind),['answer','answer','hint']);
 assert.equal(live.events[0].correct,true); // newest first
 assert.ok(live.events.every(event=>!Object.hasOwn(event,'answers')&&!Object.hasOwn(event,'answer')));
 assert.deepEqual(live.students.map(x=>x.id),['noor','sam']);
 await teacher('lesson-stop',{id:lessonId});
 await teacher('person',{id:'noor',name:'Noor Nieuw',role:'student',groupIds:['g8']});
 const closed=await teacher('lesson-live?lesson='+lessonId);
 assert.equal(closed.lesson.open,false);
 assert.equal(closed.students.find(x=>x.id==='noor').name,'Noor');
 const reportResponse=await fetch(root+'/school/api/lesson-report?lessonId='+lessonId,{headers:{cookie:teacher.cookie()}});
 assert.equal(reportResponse.status,200);
 const report=await reportResponse.json();
 assert.equal(report.lesson.title,'Kleine rekenles');
 assert.equal(report.summary.correct,1);
 assert.equal(report.students.length,2);
 assert.equal(report.students.find(x=>x.id==='noor').name,'Noor');
 const xlsx=await fetch(root+'/school/api/lesson-report.xlsx?lessonId='+lessonId,{headers:{cookie:teacher.cookie()}});
 assert.equal(xlsx.status,200);assert.equal(xlsx.headers.get('content-type'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
 assert.equal((await xlsx.arrayBuffer()).byteLength>100,true);
 const pdf=await fetch(root+'/school/api/lesson-report.pdf?lessonId='+lessonId,{headers:{cookie:teacher.cookie()}});
 assert.equal(pdf.status,200);assert.match(Buffer.from(await pdf.arrayBuffer()).toString('ascii',0,8),/^%PDF-/);
 const csv=await fetch(root+'/school/api/lesson-report.csv?lessonId='+lessonId,{headers:{cookie:teacher.cookie()}});
 assert.equal(csv.status,200);assert.match(await csv.text(),/"Leerling";"Status"/);
 const deniedReport=await fetch(root+'/school/api/lesson-report?lessonId='+lessonId,{headers:{cookie:other.cookie()}});
 assert.equal(deniedReport.status,403);
});

test('fixed deadline is shared by late starters and never moves during a pause',async t=>{
 let clock=1_800_000_000_000;
 const db=memoryStore(),server=schoolServer({db,clock:()=>clock});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const teacher=client(root),early=client(root),late=client(root);
 await teacher('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await early('sign-in',{name:'Noor',code:'VLIEGER'});
 await late('sign-in',{name:'Sam',code:'VLIEGER'});
 const fields={title:'Vaste eindtijd',groupId:'g7',ids:['rekenen-getal'],hints:true,free:true};
 await teacher('lesson-start',{...fields,deadlineAt:clock},400);
 await teacher('lesson-start',{...fields,deadlineAt:clock+86_400_001},400);
 const end=clock+180_000;
 const {lessons}=await teacher('lesson-start',{...fields,deadlineAt:end});
 const id=lessons.at(-1).id;
 assert.equal((await early('view')).availableLessons[0].deadlineAt,end);
 const pinFor=async pupil=>{
  await pupil('request',{lessonId:id});
  const requests=(await teacher('view')).requests;
  const waiting=requests.find(r=>r.state==='waiting');
  const result=await teacher('approve',{id:waiting.id});
  return result.requests.find(r=>r.id===waiting.id).pin;
 };
 const firstPin=await pinFor(early);
 assert.equal((await early('unlock',{pin:firstPin})).play.endsAt,end);
 clock+=30_000;
 const secondPin=await pinFor(late);
 assert.equal((await late('unlock',{pin:secondPin})).play.endsAt,end);
 clock+=15_000;
 await teacher('lesson-pause',{id});
 clock+=45_000;
 await teacher('lesson-resume',{id});
 assert.equal((await early('view')).play.endsAt,end);
 assert.equal((await late('view')).play.endsAt,end);
 await teacher('lesson-pause',{id});
 clock=end;
 assert.equal((await early('view')).play.status,'ended');
 assert.deepEqual((await late('view')).availableLessons,[]);
 await early('answer',{id:'rekenen-getal',answers:['18']},403);
 await late('hint',{id:'rekenen-getal'},403);
 await teacher('lesson-resume',{id},400);
 const live=await teacher('lesson-live?lesson='+id);
 assert.equal(live.lesson.expired,true);
 assert.equal(live.summary.playing,0);
 clock+=1000;
 await teacher('lesson-stop',{id});
 assert.equal(db.snapshot().lessons.at(-1).closedAt,end);
});
