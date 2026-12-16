import {normalizeComo,canDoComo,COMO_TASKS,COMO_REWARDS} from '../dist/como-quests.js';
import {COMO_GATE_IDS} from '../dist/como-layout.js';
import {parkProgress,useParkAction,recordParkSchoolQuestion} from '../dist/parklus-quest.js';
import {WATERLINT_CHEST} from '../dist/waterlint-hunt.js';
import {schoolPlaceLabel,cityPlaceWaiting,normalizeCityVisits,recordCityVisit,LETTERPERS_PC,LETTERPERS_BOOK,LETTERPERS_KEY,LETTERPERS_DOOR} from '../dist/school/city-places.js';
import {createServer} from 'node:http';
import {randomBytes,randomInt,randomUUID,timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {extname,resolve,sep} from 'node:path';
import {schoolStore} from './firestore.mjs';
import {storedYard,applyYard,creditYard,yardView} from './yard.mjs';
import {reportOptions,progressReport,recordAction,csvReport} from './progress.mjs';
import {MAX_QUESTIONS} from './question-storage.mjs';
import {generateMathLesson,normalizeMathLesson} from './math-lesson.mjs';
import {assignQuestions} from './question-rotation.mjs';
import {progressPdf} from './progress-pdf.mjs';
import {lessonReport,lessonXlsx,lessonCsv,lessonPdf} from './lesson-report.mjs';
import {clean,fields,question,score,upgradeQuestionBank,withQuestionDepth} from './model.mjs';
const root=process.env.SLEUTELSTAD_DIST?resolve(process.env.SLEUTELSTAD_DIST):fileURLToPath(new URL('../dist/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const assert=(ok,message,status=400)=>{if(!ok)throw Object.assign(Error(message),{status});};
const nameKey=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase('nl');
const publicPerson=({id,name,role,groupIds,alias})=>({id,name,role,groupIds,...(alias?{alias}:{})});
const nowFloor=()=>Date.now();
const demoSchool=Object.freeze({id:'de-vlieger',name:'Basisschool De Vlieger'});
const intersect=(a,b)=>a.some(x=>b.includes(x));
const teacherOf=(u,g)=>u.role==='lead'||u.role==='teacher'&&u.groupIds.includes(g);
const isStaff=u=>u.role==='lead'||u.role==='teacher';
const staff=u=>assert(isStaff(u),'Dit is voor docenten.',403);
const lead=u=>assert(u.role==='lead','Dit is voor de hoofddocent.',403);
const token=()=>randomBytes(24).toString('base64url');
function safePin(a,b){return /^\d{6}$/.test(a)&&/^\d{6}$/.test(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));}
function pushLiveEvent(run,event){
 const events=run.liveEvents??(run.liveEvents=[]);
 events.push({id:randomUUID(),...event,title:clean(event.title||'Activiteit',180),subject:clean(event.subject||'Algemeen',80)});
 if(events.length>100)events.splice(0,events.length-100);
}
const expired=(lesson,time)=>Boolean(lesson?.deadlineAt&&lesson.deadlineAt<=time);
const acceptsPlay=(lesson,time)=>lesson?.open&&!lesson.pausedAt&&!expired(lesson,time);
function statusOf(s,u,clock){
 const r=[...s.requests].reverse().find(x=>x.studentId===u.id);
 const lesson=r&&s.lessons.find(l=>l.id===r.lessonId);
 if(!lesson?.open||!u.groupIds.includes(lesson.groupId))return {status:r?'ended':'idle'};
 if(expired(lesson,clock))return {status:'ended',reason:'De eindtijd van deze les is bereikt.'};
 const assigned=Array.isArray(r.questions)&&r.questions.length?r.questions:lesson.questions||[];
 const done=r.done||[];
 if(r.finishedAt||assigned.length&&done.length>=assigned.length)return {status:'complete',lesson:lesson.title,endsAt:r.endsAt||null,serverNow:clock,done:done.length,total:assigned.length,points:r.points||0,cityVisits:normalizeCityVisits(r.cityVisits),letterpers:r.letterpers??null,waterlintChest:r.waterlintChest===true,parklus:parkProgress(r.parklus),como:normalizeComo(r.como),questions:[]};
 if(lesson.pausedAt)return {status:'paused',lesson:lesson.title,reason:'Je docent heeft de les gepauzeerd.',done:done.length,total:assigned.length||lesson.drawCount||0,points:r.points||0,remainingMs:r.startedAt?Math.max(0,r.pausedRemainingMs??((r.endsAt||clock)-clock)):null,serverNow:clock};
 if(!r.startedAt)return {status:r.approvalUntil>clock?'approved':'waiting',lesson:lesson.title,deadlineAt:lesson.deadlineAt||null};
 if(r.endsAt<=clock)return {status:'ended',reason:'De speeltijd is voorbij.'};
 const lookup=id=>assigned.find(q=>q.id===id);
 const remaining=assigned.filter(q=>!done.includes(q.id));
 const options=remaining.map(({id,title,station,subject,level,depth,type,choices,visual,hint})=>({id,title,station,subject,level,depth,type,choices: type==='match' ? choices.map(c=>c.split(' — ')[0]) : choices, ...(type==='match'?{matches:lookup(id).choices.map((c,i)=>({label:c.split(' — ')[1],code:String(i)})).sort((a,b)=>a.label.localeCompare(b.label,'nl'))}:{}),visual,canHint:!!hint&&lesson.hints}));
 return {status:remaining.length?'playing':'complete',lesson:lesson.title,endsAt:r.endsAt,deadlineAt:lesson.deadlineAt||null,serverNow:clock,
 done:done.length,total:assigned.length,points:r.points||0,cityVisits:normalizeCityVisits(r.cityVisits),letterpers:r.letterpers??null,waterlintChest:r.waterlintChest===true,parklus:parkProgress(r.parklus),como:normalizeComo(r.como),questions:lesson.free?options:options.slice(0,1)};
}
function overview(s,u,clock,{short=false}={}){
 const school=s.school?{id:s.school.id,name:s.school.name}:demoSchool;
 if(!isStaff(u))return {school,person:{name:u.name,role:u.role},groups:s.groups.filter(g=>u.groupIds.includes(g.id)),play:statusOf(s,u,clock),
  availableLessons:s.lessons.filter(l=>acceptsPlay(l,clock)&&u.groupIds.includes(l.groupId)).map(({id,title,groupId,minutes,deadlineAt})=>({id,title,groupId,minutes,deadlineAt:deadlineAt||null}))};
 const groups=s.groups.filter(g=>teacherOf(u,g.id));
 const visible=new Set(groups.map(g=>g.id));
 const lessons=s.lessons.filter(l=>visible.has(l.groupId)).map(({questions=[],poolIds,...l})=>({...l,expired:expired(l,clock),questionCount:l.drawCount||questions.length,poolSize:poolIds?.length||questions.length}));
 const lessonIds=new Set(lessons.map(l=>l.id));
 return {school,person:publicPerson(u),groups,lessons,...(!short?{questions:s.questions.map(withQuestionDepth),standardQuestionCount:s.standardQuestionCount||0}:{}),
  people:s.people.filter(p=>u.role==='lead'||p.role==='student'&&intersect(p.groupIds,u.groupIds)).map(publicPerson),
  requests:s.requests.filter(r=>{
   const lesson=s.lessons.find(l=>l.id===r.lessonId),student=s.people.find(p=>p.id===r.studentId);
   return lessonIds.has(r.lessonId)&&lesson?.open&&!expired(lesson,clock)&&(Array.isArray(lesson.roster)?lesson.roster.some(p=>p.id===r.studentId):student?.groupIds.includes(lesson?.groupId));
  }).map(r=>({
   id:r.id,lessonId:r.lessonId,studentId:r.studentId,student:s.lessons.find(l=>l.id===r.lessonId)?.roster?.find(p=>p.id===r.studentId)?.name||s.people.find(p=>p.id===r.studentId)?.name,lesson:lessons.find(l=>l.id===r.lessonId)?.title,
   pin:!r.startedAt&&r.approvalUntil>clock?r.pin:undefined,endsAt:r.endsAt||null,
   state:r.finishedAt||r.questions?.length&&r.done?.length>=r.questions.length?'complete':r.startedAt?(s.lessons.find(l=>l.id===r.lessonId)?.pausedAt?'paused':r.endsAt>clock?'playing':'ended'):(s.lessons.find(l=>l.id===r.lessonId)?.pausedAt?'paused':r.approvalUntil>clock?'approved':'waiting'),done:r.done?.length||0,points:r.points||0
  }))};
}
export function schoolServer({db: demoDb=schoolStore(),clock=nowFloor,firebase=null,yardPilot=null}={}){
 const sessions=new Map(),loginAttempts=new Map();
 return createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  const json=(status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(data));};
  try{
   const host=req.headers.host||'';
   const site=firebase?new URL(firebase.config.origin):null;
   assert(site?host===site.host:/^127\.0\.0\.1(?::\d+)?$|^localhost(?::\d+)?$/.test(host),'Deze server is niet voor dit adres ingesteld.',403);
   const full=new URL(req.url,site?.origin||'http://'+host),p=full.pathname;
   assert(full.host===host,'Ongeldig adres.',403);
   if(!p.startsWith('/school/api/')){
    assert(req.method==='GET'||req.method==='HEAD','Niet toegestaan.',405);
    const file=resolve(root,'.'+decodeURIComponent(p==='/'?'/school/index.html':p.endsWith('/')?p+'index.html':p));
    assert(file.startsWith(resolve(root)+sep),'Niet gevonden.',404);
    const data=await readFile(file).catch(()=>null);
    assert(data,'Niet gevonden.',404);
    res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});return res.end(req.method==='HEAD'?undefined:data);
   }
   const action=p.slice('/school/api/'.length);
   let body={};
   if(req.method==='POST'){
    assert(req.headers.origin===full.origin,'Open de school op deze computer.',403);
    assert(/^application\/json(?:;|$)/i.test(req.headers['content-type']||''),'Gebruik JSON.',415);
    const chunks=[];let size=0;
    for await(const chunk of req){size+=chunk.length;assert(size<32768,'Invoer is te groot.',413);chunks.push(chunk);}
    try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{assert(false,'Ongeldige invoer.');}
    assert(body&&typeof body==='object'&&!Array.isArray(body),'Ongeldige invoer.');
   }else assert(req.method==='GET'&&['view','config','yard','yard-gallery','yard-visit','progress-options','progress','progress.csv','progress.pdf','lesson-live','lesson-report','lesson-report.xlsx','lesson-report.csv','lesson-report.pdf'].includes(action),'Niet toegestaan.',405);
   if(action==='config')return json(200,firebase?.clientInfo??{mode:'demo'});
   const flags='HttpOnly; SameSite=Strict; Path=/school'+(firebase&&!firebase.config.emulated?'; Secure':'');
   const setCookie=(id,value,ttl)=>`${id}=${value}; ${flags}; Max-Age=${ttl}`;
   const cookie=req.headers.cookie?.match(/(?:^|; )ss_school=([A-Za-z0-9_-]{32})(?:;|$)/)?.[1];
   const session=sessions.get(cookie),time=clock();
   let db=demoDb;
   if(action==='sign-in'){
    const ip=req.socket.remoteAddress,limit=loginAttempts.get(ip);
    const t=limit&&time-limit.since<60_000?limit:{since:time,count:0};
    t.count++;loginAttempts.set(ip,t);assert(t.count<=45,'Wacht even voordat je opnieuw inlogt.',429);
    if(firebase){
     const result=await firebase.login(body);
     res.setHeader('Set-Cookie',[setCookie('ss_fba',result.session,result.ttl),setCookie('ss_schoolid',result.school,result.ttl)]);
     return json(200,{...overview(result.state,result.user,time),identityMode:'firebase'});
    }
    assert(nameKey(clean(body.code,16))==='vlieger','Die schoolcode klopt niet.');
    const data=await db.read({bank:false});
    const u=data.people.find(v=>nameKey(v.name)===nameKey(clean(body.name)));
    assert(u,'Deze testnaam is niet bekend bij De Vlieger.',404);
    for(const [key,value] of sessions)if(value.expires<=time)sessions.delete(key);
    if(cookie)sessions.delete(cookie);
    const id=token();sessions.set(id,{uid:u.id,expires:time+4*3600*1000});
    res.setHeader('Set-Cookie',`ss_school=${id}; HttpOnly; SameSite=Strict; Path=/school; Max-Age=14400`);
    return json(200,{...overview(isStaff(u)?await db.read():data,u,time),yardPilot:!!yardPilot});
   }
   if(action==='sign-out'){
    sessions.delete(cookie);
    res.setHeader('Set-Cookie',[setCookie('ss_school','',0),setCookie('ss_fba','',0),setCookie('ss_schoolid','',0)]);return json(200,{ok:true});
   }
   let authenticated;
   if(firebase){
    const cookies=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=',2)).filter(k=>k.length===2));
    authenticated=await firebase.session(cookies.ss_schoolid,cookies.ss_fba);
    assert(authenticated,'Log in via je school.',401);
    db=authenticated.db;
   }else assert(session&&session.expires>time,'Log in met een testnaam.',401);
   const who=s=>{const u=firebase?authenticated.who(s):s.people.find(x=>x.id===session.uid);assert(u,'Dit profiel heeft geen toegang meer tot deze school.',403);return u;};
   if(['lesson-report','lesson-report.xlsx','lesson-report.csv','lesson-report.pdf'].includes(action)){
    assert(req.method==='GET','Ongeldige actie.',405);
    const data=await db.read({bank:false}),u=who(data);staff(u);
    const report=lessonReport(data,u,Object.fromEntries(full.searchParams),time);
    if(action==='lesson-report')return json(200,report);
    const rawStudentId=full.searchParams.get('studentId'),studentId=rawStudentId?clean(rawStudentId,100):'';
    const formats={
     'lesson-report.xlsx':{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ext:'xlsx',payload:lessonXlsx(report,studentId)},
     'lesson-report.csv':{type:'text/csv; charset=utf-8',ext:'csv',payload:Buffer.from(lessonCsv(report,studentId),'utf8')},
     'lesson-report.pdf':{type:'application/pdf',ext:'pdf',payload:lessonPdf(report,studentId)}
    };
    const file=formats[action],slug=String(report.lesson.title||'lesrapport').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,48)||'lesrapport';
    const payload=file.payload;
    res.writeHead(200,{'content-type':file.type,'content-disposition':`attachment; filename="sleutelstad-${slug}${studentId?'-leerling':''}.${file.ext}"`,'cache-control':'no-store','content-length':payload.length});
    return res.end(payload);
   }
   if(['progress-options','progress','progress.csv','progress.pdf'].includes(action)){
    assert(req.method==='GET','Ongeldige actie.',405);
    const data=await db.read({bank:false}),u=who(data);
    if(action==='progress-options')return json(200,reportOptions(data,u));
    const result=progressReport(data,u,Object.fromEntries(full.searchParams),time);
    if(action==='progress')return json(200,result);
    const csv=action==='progress.csv',name='sleutelstad-voortgang.'+(csv?'csv':'pdf');
    const payload=csv?Buffer.from(csvReport(result),'utf8'):progressPdf(result);
    res.writeHead(200,{'content-type':csv?'text/csv; charset=utf-8':'application/pdf',
      'content-disposition':`attachment; filename="${name}"`,'cache-control':'no-store','content-length':payload.length});
    return res.end(payload);
   }
   if(action==='view'){
    const short=full.searchParams.get('kort')==='1',core=await db.read({bank:false});
    const data=!short&&isStaff(who(core))?await db.read():core;
    const result=overview(data,who(data),time,{short});
    return json(200,{...result,identityMode:firebase?'firebase':'demo',yardPilot:!!yardPilot&&!firebase});
   }
   if(action==='lesson-live'){
    assert(req.method==='GET','Ongeldige actie.',405);
    const data=await db.read({bank:false}),u=who(data);staff(u);
    const lessonId=clean(full.searchParams.get('lesson')||'',80);
    const lesson=data.lessons.find(x=>x.id===lessonId);
    assert(lesson&&teacherOf(u,lesson.groupId),'Je beheert deze les niet.',403);
    const group=data.groups.find(x=>x.id===lesson.groupId);
    const roster=Array.isArray(lesson.roster)?lesson.roster:data.people.filter(x=>x.role==='student'&&x.groupIds.includes(lesson.groupId)).map(({id,name})=>({id,name}));
    const rosterById=new Map(roster.map(student=>[student.id,student.name]));
    const requests=data.requests.filter(x=>x.lessonId===lesson.id);
    const byStudent=new Map(requests.map(x=>[x.studentId,x]));
    const students=roster.map(student=>{
     const run=byStudent.get(student.id),assigned=run?(run.questions?.length?run.questions:lesson.questions||[]):[];
     const done=run?.done?.length||0,finished=!!run?.finishedAt||!!(assigned.length&&done>=assigned.length);
     let state='notStarted';
     if(finished)state='complete';
     else if(expired(lesson,time)&&run)state='ended';
     else if(lesson.pausedAt&&run?.startedAt)state='paused';
     else if(run?.startedAt)state=run.endsAt>time?'playing':'ended';
     else if(run)state=run.approvalUntil>time?'approved':'waiting';
     const activity=run?.activity||{};
     const lastActivityAt=Object.values(activity).reduce((max,row)=>Math.max(max,row?.lastAt||0),run?.startedAt||0)||null;
     const events=(run?.liveEvents||[]).filter(event=>event.at>=time-120_000&&event.at<=time);
     return {id:student.id,name:student.name,state,done,total:assigned.length||lesson.drawCount||lesson.questions?.length||0,points:run?.points||0,
      startedAt:run?.startedAt||null,endsAt:run?.endsAt||null,approvedMinutes:run?.minutes||null,lastActivityAt,
      answersLast2m:events.filter(e=>e.kind==='answer').length,correctLast2m:events.filter(e=>e.kind==='answer'&&e.correct===true).length,
      hintsLast2m:events.filter(e=>e.kind==='hint').length};
    });
    const events=requests.flatMap(run=>(run.liveEvents||[]).filter(event=>event.at>=time-120_000&&event.at<=time).map(event=>({
     id:event.id,at:event.at,studentId:run.studentId,student:rosterById.get(run.studentId)||'Leerling',kind:event.kind,
     correct:event.kind==='answer'?event.correct:null,subject:event.subject,level:event.level,title:event.title,pointsEarned:event.pointsEarned||0
    }))).sort((a,b)=>b.at-a.at);
    return json(200,{serverNow:time,windowMs:120_000,lesson:{id:lesson.id,title:lesson.title,groupId:lesson.groupId,groupName:group?.name||'',open:lesson.open,
     paused:!!lesson.pausedAt,pausedAt:lesson.pausedAt||null,openedAt:lesson.openedAt,closedAt:lesson.closedAt||null,minutes:lesson.minutes,deadlineAt:lesson.deadlineAt||null,expired:expired(lesson,time)},
     summary:{students:students.length,playing:students.filter(x=>x.state==='playing').length,paused:students.filter(x=>x.state==='paused').length,
      waiting:students.filter(x=>x.state==='waiting').length,approved:students.filter(x=>x.state==='approved').length,ended:students.filter(x=>x.state==='ended').length,
      complete:students.filter(x=>x.state==='complete').length,notStarted:students.filter(x=>x.state==='notStarted').length,answersLast2m:events.filter(x=>x.kind==='answer').length,
      correctLast2m:events.filter(x=>x.kind==='answer'&&x.correct===true).length,hintsLast2m:events.filter(x=>x.kind==='hint').length,
      pointsLast2m:events.reduce((sum,x)=>sum+x.pointsEarned,0)},students,events});
   }
   if(action==='pupil-access'){
    assert(firebase,'Alleen beschikbaar met Firebase-aanmelding.',403);
    const before=await db.read();lead(who(before));
    const pupil=before.people.find(x=>x.id===body.id&&x.role==='student'&&x.active!==false);
    assert(pupil,'Deze leerling bestaat niet.',404);
    const issued=await firebase.issuePupil(before.school.id);
    try{
     await db.update(s=>{
      lead(who(s));const current=s.people.find(x=>x.id===pupil.id&&x.role==='student'&&x.active!==false);
      assert(current&&current.authUid===pupil.authUid,'De leerling is intussen aangepast.',409);
      current.authUid=issued.uid;current.alias=issued.alias;
     });
    }catch(error){await firebase.deleteUser(issued.uid).catch(()=>{});throw error;}
    if(pupil.authUid)await firebase.disableUser(pupil.authUid).catch(()=>{});
    return json(200,{alias:issued.alias,access:issued.access});
   }
   if(yardPilot&&!firebase&&['yard','yard-write','yard-gallery','yard-visit'].includes(action)){
    const write=action==='yard-write';
    assert(req.method===(write?'POST':'GET'),'Ongeldige actie.',405);
    const run=s=>yardPilot.route(action,s,who(s),{...body,target:full.searchParams.get('id')});
    return json(200,write?await db.update(run,{bank:false}):run(await db.read({bank:false})));
   }
   if(action==='yard'||action==='yard-write'){
    const write=action==='yard-write';
    assert(req.method===(write?'POST':'GET'),'Ongeldige actie.',405);
    const getId=s=>who(s).id;
    const run=(s,raw)=>{
     const u=who(s),play=statusOf(s,u,time);
     assert(u.role==='student'&&['playing','complete'].includes(play.status),'Start eerst een les met toestemming van je docent.',403);
     const next=storedYard(raw);
     creditYard(next,(s.earned||{})[u.id]||0);
     if(write)applyYard(next,body.operation,body.rev);
     return {value:yardView(next),next};
    };
    if(db.yard){
     const id=getId(await db.read({bank:false}));return json(200,await db.yard(id,run,write));
    }
    const playYard=s=>{
     const id=getId(s),result=run(s,s.yards?.[id]);
     if(write)(s.yards??={})[id]=result.next;
     return result.value;
    };
    return json(200,write?await db.update(playYard,{bank:false}):playYard(await db.read({bank:false})));
   }
   const r=await db.update(s=>{
    const u=who(s);
    if(action==='group'){
     lead(u);const name=clean(body.name);
     assert([6,7,8].includes(body.level),'Kies groep 6, 7 of 8.');
     let g=s.groups.find(x=>x.id===body.id);
     assert(!body.id||g,'Die groep bestaat niet.');
     assert(!s.groups.some(x=>x.id!==body.id&&nameKey(x.name)===nameKey(name)),'Die groepsnaam bestaat al.');
     if(g)Object.assign(g,{name,level:body.level});else{assert(s.groups.length<30,'Er zijn te veel groepen.');s.groups.push({id:randomUUID(),name,level:body.level});}
    }else if(action==='person'){
     lead(u);const name=clean(body.name);
     assert(!/[<>@]/.test(name),'Gebruik alleen een verzonnen naam, geen e-mailadres.');
     const groupIds=[...new Set(Array.isArray(body.groupIds)?body.groupIds:[])];
     assert(groupIds.every(id=>s.groups.some(g=>g.id===id)),'Een gekozen groep bestaat niet.');
     const role=body.role;
     assert(['teacher','student'].includes(role),'Kies leerling of docent.');
     assert(!s.people.some(p=>p.id!==body.id&&nameKey(p.name)===nameKey(name)),'Die naam bestaat al. Gebruik bijvoorbeeld een letter erbij.');
     const existing=s.people.find(x=>x.id===body.id);
     assert(!body.id||existing&&existing.role===role,'Je kunt die rol niet via deze bewerking wijzigen.',403);
     if(existing)Object.assign(existing,{name,groupIds});else{assert(s.people.length<100,'Er zijn te veel testpersonen.');s.people.push({id:randomUUID(),name,role,groupIds});}
    }else if(action==='question-pack'){
     lead(u);
     return upgradeQuestionBank(s);
    }else if(action==='question-status'){
     lead(u);
     const q=s.questions.find(x=>x.id===body.id);
     assert(q,'Deze vraag bestaat niet.',404);
     assert(typeof body.active==='boolean','Kies een geldige vraagstatus.');
     if((q.active!==false)!==body.active)Object.assign(q,{active:body.active,updatedAt:time});
    }else if(action==='question'){
     lead(u);
     const old=s.questions.find(x=>x.id===body.id);
     assert(!body.id||old,'Deze vraag bestaat niet.');
     const q={...question({...body,variant:old?.variant}),updatedAt:time};
     if(old)Object.assign(old,q,{visual:q.visual||old.visual||''});else{assert(s.questions.length<MAX_QUESTIONS,'De vragenbank is vol.');s.questions.push({id:randomUUID(),...q,visual:q.visual||''});}
    }else if(action==='lesson-start'){
     staff(u);assert(s.groups.some(g=>g.id===body.groupId)&&teacherOf(u,body.groupId),'Je beheert die groep niet.',403);
     const ids=[...new Set(Array.isArray(body.ids)?body.ids:[])];
     const draw=body.count!==undefined;
     let math;
     if(body.math!==undefined){
      try{
       assert(!ids.length,'Kies rekenen op maat óf vragen uit de bank.');
       math=normalizeMathLesson(body.math,body.count);
       generateMathLesson({requests:[]},{math,drawCount:body.count},'',()=>.5);
      }catch(err){assert(false,err.message);}
     }else{
     assert(ids.length>=1&&ids.every(id=>s.questions.some(q=>q.id===id&&q.active!==false)),'Kies actieve vragen voor de les.');
     if(draw){assert(ids.length<=100&&Number.isInteger(body.count)&&body.count>=1&&body.count<=12&&body.count<=ids.length,'Kies maximaal 100 vragen als pool en laat per leerling 1 t/m 12 vragen kiezen.');}
     else assert(ids.length<=12,'Kies maximaal 12 vragen, of maak een vragenpool voor afwisseling.');
     }
     const fixedTime=body.deadlineAt!==undefined;
     const deadlineAt=fixedTime?body.deadlineAt:0;
     if(fixedTime)assert(Number.isSafeInteger(deadlineAt)&&deadlineAt>time&&deadlineAt<=time+86_400_000,'Kies een geldige eindtijd die nog niet voorbij is.');
     else assert(Number.isInteger(body.minutes)&&body.minutes>=1&&body.minutes<=45,'Kies 1 t/m 45 minuten.');
     assert(!s.lessons.some(l=>l.groupId===body.groupId&&l.open&&!expired(l,time)),'Stop eerst de lopende les van deze groep.');
     assert(s.lessons.filter(l=>l.open&&!expired(l,time)).length<20,'Er zijn te veel open lessen.');
     assert(s.lessons.length<35,'Het lesarchief van deze proef is vol. Bestaande verslagen blijven bewaard.');
     const title=clean(body.title,80);
     const lesson={id:randomUUID(),title,open:true,openedAt:time,groupId:body.groupId,minutes:fixedTime?Math.ceil((deadlineAt-time)/60_000):body.minutes,...(fixedTime?{deadlineAt}:{}),hints:body.hints===true,free:body.free===true,pausedAt:0,totalPausedMs:0,roster:s.people.filter(p=>p.role==='student'&&p.groupIds.includes(body.groupId)).map(({id,name})=>({id,name}))};
     if(math){lesson.math=math;lesson.drawCount=body.count;lesson.questions=[];}
     else if(draw){lesson.poolIds=ids;lesson.drawCount=body.count;lesson.questions=[];}
     else lesson.questions=ids.map(id=>({...s.questions.find(q=>q.id===id)}));
     s.lessons.push(lesson);
    }else if(action==='lesson-pause'){
     staff(u);const l=s.lessons.find(v=>v.id===body.id);assert(l&&teacherOf(u,l.groupId),'Je beheert die les niet.',403);
     assert(acceptsPlay(l,time),'Deze les kan nu niet worden gepauzeerd.');
     l.pausedAt=time;l.totalPausedMs??=0;
     for(const run of s.requests.filter(x=>x.lessonId===l.id)){
      if(run.startedAt&&!run.finishedAt){run.pausedRemainingMs=Math.max(0,(run.endsAt||time)-time);run.pausedAt=time;run.pausedTotalMs??=0;}
      else if(!run.startedAt&&run.approvalUntil>time)run.pausedApprovalRemainingMs=run.approvalUntil-time;
     }
    }else if(action==='lesson-resume'){
     staff(u);const l=s.lessons.find(v=>v.id===body.id);assert(l&&teacherOf(u,l.groupId),'Je beheert die les niet.',403);
     assert(l.open&&l.pausedAt&&!expired(l,time),'Deze les is niet gepauzeerd of de eindtijd is voorbij.');
     const elapsed=Math.max(0,time-l.pausedAt);l.totalPausedMs=(l.totalPausedMs||0)+elapsed;l.pausedAt=0;
     for(const run of s.requests.filter(x=>x.lessonId===l.id)){
      if(run.startedAt&&!run.finishedAt&&run.pausedAt){
       const remaining=Math.max(0,run.pausedRemainingMs??((run.endsAt||time)-run.pausedAt));
       run.pausedTotalMs=(run.pausedTotalMs||0)+Math.max(0,time-run.pausedAt);
       run.endsAt=l.deadlineAt||time+remaining;run.pausedAt=0;run.pausedRemainingMs=null;
      }else if(!run.startedAt&&run.pausedApprovalRemainingMs!==undefined){
       run.approvalUntil=Math.min(l.deadlineAt||Infinity,time+Math.max(0,run.pausedApprovalRemainingMs));delete run.pausedApprovalRemainingMs;
      }
     }
    }else if(action==='lesson-stop'){
     staff(u);const l=s.lessons.find(v=>v.id===body.id);assert(l&&teacherOf(u,l.groupId),'Je beheert die les niet.',403);
     assert(l.open,'Deze les is al gestopt.');
     if(l.pausedAt){const stopAt=Math.min(l.deadlineAt||Infinity,time);const elapsed=Math.max(0,stopAt-l.pausedAt);l.totalPausedMs=(l.totalPausedMs||0)+elapsed;l.pausedAt=0;
      for(const run of s.requests.filter(x=>x.lessonId===l.id&&x.startedAt&&x.pausedAt)){run.pausedTotalMs=(run.pausedTotalMs||0)+Math.max(0,stopAt-run.pausedAt);run.pausedAt=0;run.pausedRemainingMs=null;}}
     l.open=false;l.closedAt=Math.min(l.deadlineAt||Infinity,time);
    }else if(action==='request'){
     assert(u.role==='student','Alleen leerlingen kunnen speeltijd aanvragen.',403);
     const l=s.lessons.find(l=>l.id===body.lessonId&&acceptsPlay(l,time)&&u.groupIds.includes(l.groupId));
     assert(l,'Er is geen open les voor die groep.');
     const prior=s.requests.find(x=>x.lessonId===l.id&&x.studentId===u.id);
     assert(!prior,'Je hebt al toegang gevraagd voor die les.');
     assert(!s.requests.some(x=>x.studentId===u.id&&s.lessons.some(l=>l.id===x.lessonId&&l.open&&!expired(l,time))&&(!x.startedAt||x.endsAt>time)),'Er staat al een aanvraag of les voor je open.');
     assert(s.requests.length<400,'Er zijn te veel aanvragen in dit testproject.');
     const rng=()=>randomInt(0,0x1000000)/0x1000000;
     let questions;
     try{questions=l.math?generateMathLesson(s,l,u.id,rng):assignQuestions(s,l,u.id,{rng});}
     catch(err){assert(false,err.message);}
     s.requests.push({id:randomUUID(),studentId:u.id,lessonId:l.id,requestedAt:time,questions,pin:'',approvalUntil:0,attempts:0,startedAt:0,endsAt:0,done:[],points:0,trackingVersion:1,pausedTotalMs:0,liveEvents:[]});
    }else if(action==='approve'){
     staff(u);const r=s.requests.find(x=>x.id===body.id);
     const l=r&&s.lessons.find(l=>l.id===r.lessonId&&acceptsPlay(l,time));
     const student=r&&s.people.find(p=>p.id===r.studentId&&p.groupIds.includes(l?.groupId));
     assert(l&&student&&teacherOf(u,l.groupId),'Je kunt deze aanvraag niet goedkeuren.',403);
     assert(!r.startedAt,'Deze les is al gestart.');
     if(!l.deadlineAt)assert(Number.isInteger(body.minutes)&&body.minutes>=1&&body.minutes<=l.minutes,'De speeltijd mag niet langer zijn dan de les.');
     Object.assign(r,{pin:String(randomInt(100000,1000000)),approvalUntil:Math.min(l.deadlineAt||Infinity,time+5*60_000),attempts:0,minutes:l.deadlineAt?Math.ceil((l.deadlineAt-time)/60_000):body.minutes});
    }else if(['unlock','answer','hint','factory-action','park-action','como-puzzle'].includes(action)){
     assert(u.role==='student','Alleen leerlingen kunnen spelen.',403);
     const r=[...s.requests].reverse().find(x=>x.studentId===u.id);
     const l=r&&s.lessons.find(l=>l.id===r.lessonId&&acceptsPlay(l,time));
     assert(l&&u.groupIds.includes(l.groupId),'Deze les is niet beschikbaar.',403);
     if(action==='unlock'){
      assert(!r.startedAt&&r.approvalUntil>time&&r.attempts<5,'Vraag je docent om een nieuwe startcode.',403);
      if(!safePin(String(body.pin||''),r.pin)){r.attempts++;return {denied:'De startcode klopt niet.'};}
      Object.assign(r,{startedAt:time,endsAt:l.deadlineAt||time+r.minutes*60_000,minutes:l.deadlineAt?Math.ceil((l.deadlineAt-time)/60_000):r.minutes,pin:'',approvalUntil:0,pausedTotalMs:0,pausedAt:0,pausedRemainingMs:null,liveEvents:[]});
     }else{
      assert(!l.pausedAt&&r.startedAt&&r.endsAt>time,'De les staat stil, de speeltijd is voorbij of je bent nog niet gestart.',403);
      if(action==='como-puzzle'){
       const {id,choice}=body;
       assert(id==='steiger'||id==='ruine','Onbekende Como-puzzel.');
       assert(canDoComo(normalizeComo(r.como),id),'Deze puzzel is al opgelost of nog op slot.',409);
       const puzzle=COMO_TASKS[id], earnedAmount=COMO_REWARDS[id];
       assert(Number.isInteger(choice)&&choice>=0&&choice<puzzle.answers.length,'Kies een zichtbaar antwoord.');
       const correct=choice===puzzle.correct;
       pushLiveEvent(r,{at:time,kind:'answer',correct,subject:'Speurpuzzel',level:0,title:puzzle.title,pointsEarned:0});
       if(!correct)return {correct:false,feedback:'Nog niet. Bekijk beide aanwijzingen en probeer het opnieuw.'};
       r.como={...normalizeComo(r.como),[id]:true};
       const earned=s.earned??={}, previous=earned[u.id]||0;
       earned[u.id]=Math.min(1_000_000,previous+earnedAmount);
       return {correct:true,earned:earned[u.id]-previous,play:statusOf(s,u,time)};
      }
      if(action==='park-action'){
       const result=useParkAction(r.parklus,body.id,{school:true});
       assert(result,'Dit voorwerp is niet beschikbaar.',409);
       assert(result.kind!=='locked','Je hebt nog niet de juiste sleutel.',409);
       r.parklus=result.next;
       return {play:statusOf(s,u,time)};
      }
      if(action==='factory-action'){
       const next=body.id===LETTERPERS_KEY&&r.letterpers==='ready'?'key':body.id===LETTERPERS_DOOR&&r.letterpers==='key'?'open':null;
       assert(next,'Het archief is op slot. Kijk bij de oude computer.',409);
       r.letterpers=next;
       return {play:statusOf(s,u,time)};
      }
      const place=Object.hasOwn(body,'place')?body.place:null;
      if(place!==null){
       assert(schoolPlaceLabel(place),'Onbekende opdrachtplek.');
       assert(place!==LETTERPERS_BOOK||r.letterpers==='open','Het archief is nog op slot.',409);
       assert(!cityPlaceWaiting(r.cityVisits,place),'Kom later terug voor een nieuwe vraag.',409);
       if(place==='como-haven-vraag'||COMO_GATE_IDS.includes(place))assert(canDoComo(normalizeComo(r.como),place==='como-haven-vraag'?'boothuis':place),'Dit hek is al geopend of nog niet aan de beurt.',409);
      }
      const assigned=Array.isArray(r.questions)&&r.questions.length?r.questions:l.questions||[];
      const q=assigned.find(q=>q.id===body.id);
      assert(q&&!r.done.includes(q.id)&&(l.free||assigned.find(q=>!r.done.includes(q.id))?.id===q.id),'Die vraag is nu niet aan de beurt.',403);
      if(action==='hint'){assert(l.hints&&q.hint,'Voor deze vraag staat geen hint aan.',403);recordAction(r,q.id,'hint',time);pushLiveEvent(r,{at:time,kind:'hint',correct:null,subject:q.subject,level:q.level,title:q.title,pointsEarned:0});return {hint:q.hint};}
      const correct=score(q,body.answers);
      recordAction(r,q.id,'answer',time,correct);
      pushLiveEvent(r,{at:time,kind:'answer',correct,subject:q.subject,level:q.level,title:q.title,pointsEarned:correct?q.level*10:0});
      if(!correct)return {correct:false,feedback:'Nog niet. Probeer het nog een keer.'};
      r.done.push(q.id);r.points+=q.level*10;
      if(place){
       r.cityVisits=recordCityVisit(r.cityVisits,place);
       const park=recordParkSchoolQuestion(r.parklus,place);if(park.length)r.parklus=park;
       if(place==='como-haven-vraag'||COMO_GATE_IDS.includes(place))r.como={...normalizeComo(r.como),[place==='como-haven-vraag'?'boothuis':place]:true};
       if(place===WATERLINT_CHEST.id)r.waterlintChest=true;
       if(place===LETTERPERS_PC&&!r.letterpers)r.letterpers='ready';
      }
      if(r.done.length===assigned.length)r.finishedAt=time;
      const earned=s.earned??={};earned[u.id]=Math.min(1_000_000,(earned[u.id]||0)+q.level*4);
      return {correct:true,feedback:q.explanation,play:statusOf(s,u,time)};
     }
    }else assert(false,'Deze actie bestaat niet.',404);
    return overview(s,u,time);
   },{bank:!['unlock','answer','hint','factory-action','park-action','como-puzzle'].includes(action)});
   if(r.denied)return json(400,{error:r.denied});
   json(200,r.person?{...r,identityMode:firebase?'firebase':'demo'}:r);
  }catch(e){if(!e.status)console.warn(e.message);
   json(e.status||(/Firestore|fetch failed|timeout/i.test(e.message)?503:400),{error:e.message==='fetch failed'?'De Firestore-testdatabase is niet bereikbaar.':e.message});}
 });
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 schoolServer().listen(18770,'127.0.0.1',()=>console.log('De Vlieger draait op http://127.0.0.1:18770/school/'));
}
