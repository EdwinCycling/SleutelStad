import test from 'node:test';
import assert from 'node:assert/strict';
import {reportOptions,progressReport,recordAction,csvReport} from './progress.mjs';
const date=Date.parse('2026-12-14T11:00:00+01:00');
const Q=[{id:'q',title:'Hoeveel kwartieren?',type:'number',station:'pc',subject:'Rekenen',level:2,key:['4']},{id:'r',title:'Vertrek',type:'choice',station:'bus',subject:'Taal',level:1,key:['0']}];
function fixture(){
 const now=date,student={id:'noor',name:'Noor',role:'student',groupIds:['g7','g8']},coach={id:'ben',role:'teacher',groupIds:['g7']};
 const r={id:'new',studentId:'noor',lessonId:'l1',requestedAt:now-120000,startedAt:now-90000,endsAt:now+60000,done:['q'],points:20,trackingVersion:1};
 recordAction(r,'q','answer',now-20000,false);
 recordAction(r,'q','hint',now-15000);
 recordAction(r,'q','answer',now-10000,true);
 const state={school:{name:'Basisschool De Vlieger'},groups:[{id:'g7',name:'Groep 7'},{id:'g8',name:'Groep 8'}],people:[student,coach],
  lessons:[{id:'l1',title:'Rekenroute',open:true,groupId:'g7',questions:Q},{id:'l2',title:'Oude route',open:false,groupId:'g7',questions:[Q[1]]},{id:'l3',title:'Andere groep',open:true,groupId:'g8',questions:Q}],
  requests:[r,{id:'old',studentId:'noor',lessonId:'l2',requestedAt:now-90000000,startedAt:now-89900000,endsAt:now-89000000,done:['r'],points:10},
   {id:'private',studentId:'noor',lessonId:'l3',startedAt:now-85000,endsAt:now+90000,done:['q'],points:80,trackingVersion:1}]};
 return {state,coach,student,now};
}
test('resultaten worden per lesgroep afgeschermd, ook bij dubbel groepslidmaatschap',()=>{
 const {state,coach,student,now}=fixture();
 assert.deepEqual(reportOptions(state,coach).lessons.map(l=>l.id),['l1','l2']);
 assert.throws(()=>progressReport(state,student,{student:'noor'},now),e=>e.status===403);
 assert.throws(()=>progressReport(state,coach,{student:'noor',group:'g8'},now),e=>e.status===404);
 assert.throws(()=>progressReport(state,coach,{student:'noor',lesson:'l3'},now),e=>e.status===404);
 const p=progressReport(state,coach,{student:'noor'},now);
 assert.equal(p.summary.points,30);
 assert.equal(p.summary.solved,2);
 assert.equal(p.summary.total,3);
 assert.equal(p.summary.attempts,2);
 assert.equal(p.summary.hints,1);
 assert.equal(p.summary.noDetail,1);
 assert.equal(p.sessions[1].questions[0].attempts,null);
 assert.equal(p.sessions[0].questions[0].firstIndependent,false);
 assert.equal(p.sessions[0].questions[1].attempts,0);
 assert.ok(!JSON.stringify(p).includes('"key"'));
 assert.equal(progressReport(state,coach,{student:'noor',from:'2026-12-14',to:'2026-12-14'},now).sessions.length,1);
 assert.equal(progressReport(state,coach,{student:'noor',lesson:'l1'},now).sessions.length,1);
});
test('CSV is Excel-leesbaar en formulevelden worden onschadelijk gemaakt',()=>{
 const {state,coach,now}=fixture();
 state.people[0].name=' =2+2';
 state.lessons[0].title='@SOM(A1); "val"';
 const csv=csvReport(progressReport(state,coach,{student:'noor'},now));
 assert.equal(csv.charCodeAt(0),0xfeff);
 assert.match(csv,/"' =2\+2"/);
 assert.match(csv,/"'@SOM\(A1\); ""val"""/);
 assert.ok(csv.includes('Niet vastgelegd'));
 assert.ok(!csv.includes('Andere groep'));
});
test('rapport vult een ontbrekend snapshot-dieptelabel aan uit de actuele vragenbank',()=>{
 const {state,coach,now}=fixture();
 state.questions=[{...Q[0],depth:'apply'}];
 state.requests[0].questions=[{...Q[0]}];
 const report=progressReport(state,coach,{student:'noor'},now);
 assert.equal(report.sessions[0].questions[0].depth,'apply');
});
