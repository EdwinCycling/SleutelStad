import test from 'node:test';
import assert from 'node:assert/strict';
import {initialSchool,standardQuestionPack,question,score,depths,upgradeQuestionBank} from './model.mjs';
import {instantiateQuestion} from './question-rotation.mjs';

test('alle vragen hebben herleidbare niveaus, unieke titels met opties en een scorend antwoord',()=>{
 const rows=standardQuestionPack(),levels=[334,333,333];
 assert.equal(rows.length,1000);
 assert.equal(new Set(rows.map(q=>q.id)).size,rows.length);
 assert.equal(new Set(rows.map(q=>JSON.stringify([q.title,q.choices]))).size,rows.length);
 assert.deepEqual([1,2,3].map(n=>rows.filter(q=>q.level===n).length),levels);
 assert.equal(new Set(rows.map(q=>q.type)).size,8);
 assert.equal(new Set(rows.map(q=>q.station)).size,7);
 for(const q of rows){
  assert.ok(depths.includes(q.depth),q.id);question(q);
  if(q.variant){
   const f=instantiateQuestion(q,()=>0.5),s=instantiateQuestion(q,()=>0.5,[f.variantValues]);
   assert.notDeepEqual(f.variantValues,s.variantValues,q.id);
   assert.ok(!/[{}]/.test(f.title)&& !/[{}]/.test(f.key[0]),q.id);
   assert.ok(score(f,f.key),q.id);
   assert.ok(!score(f,[String(Number(f.key[0])+1)]),q.id);
  }else if(q.type==='short'){
   assert.ok(q.key.every(answer=>score(q,[answer])),q.id);
  }else assert.ok(score(q,q.key),q.id);
 }
});

test('uitbreiding laat eigen content, historische vraag-ID’s en score intact',()=>{
 const s=initialSchool(),first=s.questions[0].id;
 s.questions[0].title='Bewerkt door de leerkracht';
 s.questions.push({id:'rekenmaatwerk',subject:'Rekenen',type:'number',level:2,depth:'apply',title:'Lesgebonden maatwerk'});
 s.lessons.push({id:'les-oud',questions:[{id:first,title:'Vraag die de leerling toen zag'}]});
 s.requests.push({id:'aanvraag-oud',lessonId:'les-oud',done:[first],points:20});
 const before=structuredClone([s.lessons,s.requests]);
 assert.deepEqual(upgradeQuestionBank(s),{added:929,standard:1000,total:1001});
 assert.equal(s.questions[0].title,'Bewerkt door de leerkracht');
 assert.equal(s.questions[71].id,'rekenmaatwerk');
 assert.deepEqual([s.lessons,s.requests],before);
 assert.deepEqual(upgradeQuestionBank(s),{added:0,standard:1000,total:1001});
});
