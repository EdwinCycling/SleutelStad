import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {lessonReport,lessonXlsx,lessonPdf,lessonCsv} from './lesson-report.mjs';

const now=Date.parse('2026-12-14T11:00:00+01:00');
function fixture(){
 const group={id:'g7',name:'Groep 7'};
 const teacher={id:'teacher',name:'Juf Mara',role:'teacher',groupIds:['g7']};
 const leader={id:'lead',name:'Juf Mara',role:'lead',groupIds:[]};
 const child={id:'noor',name:'Noor',role:'student',groupIds:['g7']};
 const lesson={id:'l1',title:'De rekenroute',groupId:'g7',open:true,openedAt:now-600000,closedAt:null,minutes:10,hints:true,free:false,
  pausedAt:null,totalPausedMs:45000,roster:[{id:'noor',name:'Noor'},{id:'sam',name:'Sam'}],drawCount:4,questions:[{id:'q1',title:'Som',subject:'Rekenen',level:2}]};
 const run={id:'run1',studentId:'noor',lessonId:'l1',requestedAt:now-590000,startedAt:now-300000,endsAt:now+300000,minutes:10,
  done:['q1'],points:25,pausedAt:null,pausedTotalMs:30000,questions:[{id:'q1'},{id:'q2'},{id:'q3'}],
  liveEvents:[
   {id:'start',at:now-290000,kind:'started'},
   {id:'a1',at:now-200000,kind:'answer',correct:false,subject:'Rekenen',level:2,title:'Oude poging',pointsEarned:0},
   {id:'h1',at:now-130000,kind:'hint',correct:null,subject:'Rekenen',level:2,title:'Buiten venster',pointsEarned:0},
   {id:'a2',at:now-110000,kind:'answer',correct:true,subject:'Rekenen',level:2,title:'Tafelsom',pointsEarned:10},
   {id:'h2',at:now-30000,kind:'hint',correct:null,subject:'Taal',level:1,title:'Woordhint',pointsEarned:0},
   {id:'a3',at:now-20000,kind:'answer',correct:true,subject:'Taal',level:1,title:'Woordvraag',pointsEarned:5}
  ]};
 return {data:{school:{name:'Basisschool De Vlieger'},groups:[group,{id:'g8',name:'Groep 8'}],people:[teacher,child],lessons:[lesson,{id:'l2',title:'Andere les',groupId:'g8',open:false}],requests:[run]},teacher,leader,child};
}

test('lesson report snapshots the lesson roster and calculates per-pupil activity and pause-aware time',()=>{
 const {data,teacher}=fixture();
 data.people.push({id:'later',name:'Later toegevoegd',role:'student',groupIds:['g7']});
 const r=lessonReport(data,teacher,{lessonId:'l1'},now);
 assert.deepEqual(r.students.map(s=>s.id),['noor','sam']);
 assert.equal(r.students[0].status,'playing');
 assert.equal(r.students[0].questionCount,3);
 assert.equal(r.students[0].solved,1);
 assert.equal(r.students[0].answered,3);
 assert.equal(r.students[0].correct,2);
 assert.equal(r.students[0].incorrect,1);
 assert.equal(r.students[0].hints,2);
 assert.equal(r.students[0].accuracy,67);
 assert.equal(r.students[0].pausedTotalMs,30_000);
 assert.equal(r.students[0].elapsedMs,270_000);
 assert.equal(r.students[1].status,'unstarted');assert.equal(r.students[1].questionCount,1);
 assert.deepEqual(r.summary,{students:2,unstarted:1,waiting:0,approved:0,playing:1,paused:0,finished:0,expired:0,stopped:0,points:25,solved:1,questionSlots:4,answered:3,correct:2,incorrect:1,hints:2,elapsedMs:270_000,accuracy:67,solvedPercentage:25,recentEvents:3,studentsStarted:1});
 assert.deepEqual(r.recentActivity.map(e=>e.id),['a3','h2','a2']);
 assert.equal(r.summary.recentEvents,3); // event older than two minutes excluded
 assert.ok(!JSON.stringify(r).includes('secret-pin'));
 assert.ok(!JSON.stringify(r).includes('answerKey'));
});

test('a live pause stops elapsed time and reports the preserved remaining timer',()=>{
 const {data,teacher}=fixture(),run=data.requests[0],lesson=data.lessons[0];
 lesson.pausedAt=now-20_000;run.pausedAt=now-20_000;run.pausedTotalMs=30_000;run.pausedRemainingMs=185_000;
 const r=lessonReport(data,teacher,{lessonId:'l1'},now),p=r.students[0];
 assert.equal(p.status,'paused');assert.equal(p.remainingMs,185_000);
 assert.equal(p.pausedTotalMs,50_000);assert.equal(p.elapsedMs,250_000);
});

test('durable activity totals survive a capped event list; approvals and stopped requests have clear statuses',()=>{
 const {data,teacher}=fixture(),run=data.requests[0];
 run.activity={q1:{attempts:101,wrong:30,hintUsed:true,lastAt:now-5},q2:{attempts:49,wrong:10,hintUsed:true,lastAt:now-4}};
 const waiting={id:'wait',studentId:'sam',lessonId:'l1',requestedAt:now-1000,approvalUntil:now+60_000,questions:[],done:[],points:0};data.requests.push(waiting);
 const report=lessonReport(data,teacher,{lessonId:'l1'},now);
 const noor=report.students.find(s=>s.id==='noor'),sam=report.students.find(s=>s.id==='sam');
 assert.equal(noor.answered,150);assert.equal(noor.incorrect,40);assert.equal(noor.correct,110);assert.equal(noor.hints,2);
 assert.equal(sam.status,'approved');assert.equal(sam.statusLabel,'Goedgekeurd, nog niet gestart');
 data.lessons[0].open=false;data.lessons[0].closedAt=now;
 const stopped=lessonReport(data,teacher,{lessonId:'l1'},now).students.find(s=>s.id==='sam');
 assert.equal(stopped.status,'stopped');
});

test('lesson access is restricted to staff authorized for the lesson group',()=>{
 const {data,teacher,child}=fixture(),outsider={id:'x',role:'teacher',groupIds:['g8']};
 assert.throws(()=>lessonReport(data,child,{lessonId:'l1'},now),e=>e.status===403);
 assert.throws(()=>lessonReport(data,outsider,{lessonId:'l1'},now),e=>e.status===403);
 assert.throws(()=>lessonReport(data,teacher,{lessonId:'l2'},now),e=>e.status===403);
 assert.throws(()=>lessonReport(data,teacher,{lessonId:'missing'},now),e=>e.status===404);
 assert.throws(()=>lessonReport(data,teacher,{},now),e=>e.status===400);
});

test('Excel export is a valid multi-sheet XLSX and individual exports are roster-scoped',t=>{
 const {data,teacher}=fixture();data.lessons[0].roster[0].name='=2+2';
 const report=lessonReport(data,teacher,{lessonId:'l1'},now),all=lessonXlsx(report),one=lessonXlsx(report,'noor');
 assert.equal(all.subarray(0,2).toString(),'PK');assert.equal(one.subarray(0,2).toString(),'PK');
 const dir=mkdtempSync(join(tmpdir(),'sleutelstad-report-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const path=join(dir,'report.xlsx');writeFileSync(path,all);
 const listing=execFileSync('unzip',['-l',path],{encoding:'utf8'});
 assert.match(listing,/xl\/worksheets\/sheet5\.xml/);
 const workbook=execFileSync('unzip',['-p',path,'xl/workbook.xml'],{encoding:'utf8'});
 const overview=execFileSync('unzip',['-p',path,'xl/worksheets/sheet1.xml'],{encoding:'utf8'});
 const pupils=execFileSync('unzip',['-p',path,'xl/worksheets/sheet2.xml'],{encoding:'utf8'});
 const activity=execFileSync('unzip',['-p',path,'xl/worksheets/sheet3.xml'],{encoding:'utf8'});
 const questionSheet=execFileSync('unzip',['-p',path,'xl/worksheets/sheet5.xml'],{encoding:'utf8'});
 assert.match(overview,/Lesrapport Sleutelstad/);assert.match(pupils,/inlineStr/);assert.match(pupils,/<t xml:space="preserve">=2\+2<\/t>/);
 assert.ok(!pupils.includes('<f>'));
 assert.match(workbook,/Laatste 2 minuten/);assert.match(activity,/Woordhint/);assert.match(workbook,/Per opdracht/);assert.match(questionSheet,/Opdracht/);
 assert.throws(()=>lessonXlsx(report,'not-in-roster'),e=>e.status===404);
 const csv=lessonCsv(report,'noor');assert.equal(csv.charCodeAt(0),0xfeff);assert.match(csv,/"'=2\+2"/);
});

test('PDF export has a valid one-page tree and byte-accurate cross-reference table',()=>{
 const {data,teacher}=fixture();
 const report=lessonReport(data,teacher,{lessonId:'l1'},now);
 const pdf=lessonPdf(report,'noor').toString('latin1');
 assert.match(pdf,/^%PDF-1\.4\n/);
 const end=pdf.match(/startxref\n(\d+)\n%%EOF\n$/);
 assert.ok(end,'PDF footer must point to the cross-reference table');
 const table=pdf.slice(Number(end[1])).match(/^xref\n0 (\d+)\n0000000000 65535 f \n((?:\d{10} 00000 n \n)+)trailer\n<< \/Size \1 \/Root 1 0 R >>\n/);
 assert.ok(table,'PDF trailer must point to the catalog');
 const entries=table[2].trimEnd().split('\n');
 assert.equal(entries.length,Number(table[1])-1);
 const objects=entries.map((entry,i)=>{
  const offset=Number(entry.slice(0,10));
  const object=pdf.slice(offset).match(/^(\d+) 0 obj\n([\s\S]*?)\nendobj\n/);
  assert.equal(Number(object?.[1]),i+1,'Each xref offset must point to its numbered PDF object');
  return object[2];
 });
 assert.match(objects[0],/\/Type \/Catalog \/Pages 2 0 R/);
 const pages=objects[1].match(/\/Type \/Pages \/Count 1 \/Kids \[(\d+) 0 R\]/);
 assert.ok(pages,'A single pupil must have exactly one report page');
 assert.match(objects[Number(pages[1])-1],/\/Type \/Page \/Parent 2 0 R/);
});
