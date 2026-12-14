import test from 'node:test';
import assert from 'node:assert/strict';
import {initialSchool} from './model.mjs';
import {schoolLookupKey,pupilMail} from './firebase-config.mjs';
import {schoolServer} from './server.mjs';

test('echte Firebase-emulators: Google-docent, leerlingcode, tenant-isolatie, plaatsing, saldo, rekenlesopslag en intrekking',
 {skip:!process.env.SLEUTELSTAD_RUN_AUTH},async t=>{
  const {createFirebaseSchool}=await import('./firebase.mjs');
  const tag=Date.now().toString(36);
  const a='noord-'+tag,b='zuid-'+tag;
  const codeA='NOORD-'+tag.toUpperCase(),codeB='ZUID-'+tag.toUpperCase();
  const host='127.0.0.1:18805',origin='http://'+host;
  const f=createFirebaseSchool({projectId:'demo-sleutelstad',origin,emulated:true,apiKey:'fake-api-key',authDomain:'localhost',authHost:process.env.FIREBASE_AUTH_EMULATOR_HOST});
  const cf=`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:`;
  let time=Date.now();
  const authRest=async(action,body)=>{
   const response=await fetch(cf+action+'?key=fake-api-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
   const r=await response.json();assert.equal(response.status,200,JSON.stringify(r));return r;
  };
  const teacher=(sid)=>authRest('signInWithIdp',{
   postBody:'providerId=google.com&id_token='+encodeURIComponent(JSON.stringify({sub:'teacher-'+sid,email:sid+'@example.invalid',email_verified:true,name:'Testdocent'})),
   requestUri:origin,returnSecureToken:true
  });
  const aTeacher=await teacher(a),bTeacher=await teacher(b);
  for(const [sid,c,name,id] of [[a,codeA,'School Noord',aTeacher.localId],[b,codeB,'School Zuid',bTeacher.localId]]){
   const state=initialSchool();state.school={id:sid,name};state.people[0].authUid=id;
   await f.firestore.doc('schoolJoin/'+schoolLookupKey(c)).set({schoolId:sid,active:true});
   await f.firestore.doc(`schools/${sid}/app/state`).set(state);
  }
  const server=schoolServer({firebase:f,clock:()=>time});
  await new Promise(resolve=>server.listen(18805,'127.0.0.1',resolve));
  t.after(()=>server.close());
  function client(){
   let cookies='';
   return async(action,body,status=200,override)=>{
    const r=await fetch(origin+'/school/api/'+action,{headers:{cookie:override?cookies.replace(/ss_schoolid=[^; ]+/,'ss_schoolid='+override):cookies,origin,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});
    if(r.headers.has('set-cookie'))cookies=r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
    const data=await r.json();assert.equal(r.status,status,JSON.stringify(data));return data;
   };
  }
  const lead=client(),pupil=client(),unknown=client();
  await unknown('sign-in',{code:codeA,name:'Juf Mara'},401); // No demo fallback.
  await unknown('sign-in',{code:codeB,idToken:aTeacher.idToken},403);
  const logged=await lead('sign-in',{code:codeA,idToken:aTeacher.idToken});
  assert.equal(logged.school.name,'School Noord');
  await lead('view',undefined,403,b); // A tampered school selector is not an entitlement.
  const pack=await lead('question-pack',{});
  assert.equal(pack.standard,1000);
  assert.equal((await lead('view')).questions.length,1000);
  assert.equal((await lead('question-pack',{})).added,0);
  const shards=await f.firestore.collection(`schools/${a}/questionBanks`).get();
  assert.equal(shards.size,13);
  assert.equal((await f.firestore.collection(`schools/${b}/questionBanks`).get()).empty,true);
  const directShard=await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-sleutelstad/databases/(default)/documents/schools/${a}/questionBanks/pack-000`,
   {headers:{authorization:'Bearer '+aTeacher.idToken}});
  assert.equal(directShard.status,403,'Ook een vraagset met antwoordsleutels blijft server-only');

  await lead('yard',undefined,403);
  const issued=await lead('pupil-access',{id:'noor'});
  assert.match(issued.access,/^[A-Za-z0-9_-]{20,}$/);
  await pupil('sign-in',{code:codeB,method:'student',alias:issued.alias,access:issued.access},403);
  const account=await pupil('sign-in',{code:codeA,method:'student',alias:issued.alias,access:issued.access});
  assert.equal(account.person.role,'student');
  await pupil('yard',undefined,403);
  const l=await lead('lesson-start',{groupId:'g7',title:'Vuurproef',ids:['rekenen-getal'],minutes:5,hints:false,free:false});
  await pupil('request',{lessonId:l.lessons[0].id});
  const req=(await lead('view')).requests[0];
  const pin=(await lead('approve',{id:req.id,minutes:4})).requests[0].pin;
  await pupil('unlock',{pin});
  const result=await pupil('answer',{id:'rekenen-getal',answers:['18']});
  assert.equal(result.play.points,10);
  let y=await pupil('yard');assert.equal(y.state.balance,12);
  y=await pupil('yard-write',{rev:y.rev,operation:{type:'buy',partId:'vloer-vlonder'}});
  y=await pupil('yard-write',{rev:y.rev,operation:{type:'place',key:'p-test-auth',partId:'vloer-vlonder',ix:0,iz:0,turn:0}});
  assert.equal(y.state.pieces.length,1);
  assert.equal((await pupil('yard')).state.balance,9);
  await pupil('yard-write',{rev:y.rev-1,operation:{type:'remove',key:'p-test-auth'}},409);
  await pupil('yard-write',{rev:y.rev,operation:{type:'money',balance:9000}},400);
  const direct=await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-sleutelstad/databases/(default)/documents/schools/${a}/app/state`,
   {headers:{authorization:'Bearer '+aTeacher.idToken}});
  assert.equal(direct.status,403,'The browser must not read school records using Firebase directly');
  const persisted=(await f.firestore.doc(`schools/${a}/yards/noor`).get()).data();
  assert.equal(persisted.state.pieces[0].key,'p-test-auth');
  assert.equal((await f.firestore.doc(`schools/${b}/yards/noor`).get()).exists,false);
  await lead('lesson-stop',{id:l.lessons[0].id});
  const math=[{type:'add',level:2,min:1,max:50,terms:5},{type:'mixed',level:2,min:5,max:20,terms:4}];
  const lessons=await lead('lesson-start',{groupId:'g7',title:'Rekenen op maat',math,count:4,minutes:5,hints:true,free:true});
  const mathLesson=lessons.lessons.find(x=>x.title==='Rekenen op maat');
  await pupil('request',{lessonId:mathLesson.id});
  const mathReq=(await lead('view')).requests.find(x=>x.lessonId===mathLesson.id||x.lesson==='Rekenen op maat');
  assert.ok(mathReq);
  const mathPin=(await lead('approve',{id:mathReq.id,minutes:4})).requests.find(x=>x.id===mathReq.id).pin;
  const mathPlay=(await pupil('unlock',{pin:mathPin})).play;
  assert.equal(mathPlay.questions.length,4);
  assert.ok(mathPlay.questions.every(q=>!('key' in q)));
  const docPath=`schools/${a}`;
  const core=(await f.firestore.doc(docPath+'/app/state').get()).data();
  assert.deepEqual(core.lessons.find(x=>x.id===mathLesson.id).math,math);
  const requestShards=await f.firestore.collection(docPath+'/lessonRequests').get();
  const mathRun=requestShards.docs.flatMap(d=>d.data().requests??[]).find(x=>x.id===mathReq.id);
  assert.deepEqual(mathRun.questions.map(q=>q.id),mathPlay.questions.map(q=>q.id));
  const mathShard=requestShards.docs.find(d=>d.data().requests?.some(x=>x.id===mathReq.id));
  const privateRun=await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/v1/projects/demo-sleutelstad/databases/(default)/documents/${mathShard.ref.path}`,
   {headers:{authorization:'Bearer '+aTeacher.idToken}});
  assert.equal(privateRun.status,403,'Ook gegenereerde antwoordsleutels blijven server-only');
  const generated=mathRun.questions[0];
  const marked=await pupil('answer',{id:generated.id,answers:generated.key});
  assert.equal(marked.correct,true);
  const updatedRuns=await f.firestore.collection(docPath+'/lessonRequests').get();
  assert.ok(updatedRuns.docs.flatMap(d=>d.data().requests??[]).find(x=>x.id===mathReq.id).done.includes(generated.id));
  const user=await f.auth.getUserByEmail(pupilMail(a,issued.alias));
  await f.auth.updateUser(user.uid,{disabled:true});
  await pupil('yard',undefined,401);
 });
