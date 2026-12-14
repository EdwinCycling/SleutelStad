import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as bank from './question-bank.mjs';

const distribution={
 'Aardrijkskunde':[42,42,46], 'Rekenen':[43,39,44], 'Taal':[40,43,45],
 'Geschiedenis':[48,41,48], 'Kaartlezen':[45,42,47], 'Natuur & techniek':[46,40,46],
 'Algemene kennis':[47,47,48]
};

test('expanded bank adds 929 stable, distinct rows in the intended distribution', () => {
 assert.equal(typeof bank.expandedQuestionPack,'function','new bank module exports its loader');
 const rows=bank.expandedQuestionPack();
 assert.equal(rows.length,929);
 assert.equal(new Set(rows.map(q=>q.id)).size,rows.length);
 assert.equal(new Set(rows.map(q=>[q.title,...q.choices].join('\0'))).size,rows.length);
 assert.deepEqual(bank.expandedQuestionPack(),rows);
 for(const [subject,expected] of Object.entries(distribution)){
  const subjectRows=rows.filter(q=>q.subject===subject);
  assert.deepEqual([1,2,3].map(level=>subjectRows.filter(q=>q.level===level).length),expected,subject);
  assert.deepEqual(new Set(subjectRows.map(q=>q.depth)),new Set(['recognize','apply','reason']),subject);
 }
});

test('all expansion exercises pass the production validation and grade correctly',async()=>{
 const {question,score}=await import('./model.mjs');
 const {instantiateQuestion}=await import('./question-rotation.mjs');
 for(const entry of bank.expandedQuestionPack()){
  let item;
  assert.doesNotThrow(()=>{item={id:entry.id,...question(entry)};},entry.id);
  if(item.variant){
   const variant=item;
   const first=instantiateQuestion(variant,()=>0);
   const other=instantiateQuestion(variant,()=>0,[first.variantValues]);
   assert.notDeepEqual(first.variantValues,other.variantValues,item.id);
   assert.ok(!/\{(?:a|b|answer)\}/.test(first.title + first.explanation + first.hint),item.id);
   const ops={add:(a,b)=>a+b,subtract:(a,b)=>a-b,multiply:(a,b)=>a*b,divide:(a,b)=>a/b};
   const {a,b}=other.variantValues;
   assert.equal(other.key[0],String(ops[item.variant.operation](a,b)),item.id);
   assert.ok(score(first,first.key),item.id);
   assert.ok(!score(other,[String(Number(other.key[0])+1)]),item.id);
  }else{
   assert.ok(score(item,item.type==='short'?item.key.slice(0,1):item.key),item.id);
   assert.ok(!score(item,['⛔']),item.id);
  }
 }
});

test('distance estimates use rounded distances from the city coordinates, not routes',async()=>{
 const {asTheCrowFliesKm}=await import('./question-bank-geo.mjs');
 const near=asTheCrowFliesKm('Amsterdam','Rotterdam');
 const far=asTheCrowFliesKm('Londen','New York');
 assert.ok(near>55&&near<65);
 assert.ok(far>5500&&far<5650);
 assert.equal(near,asTheCrowFliesKm('Rotterdam','Amsterdam'));
 assert.equal(asTheCrowFliesKm('Amsterdam','Amsterdam'),0);
 const ranges=bank.expandedQuestionPack().filter(q=>q.id.startsWith('bank1-geo-schat-'));
 assert.equal(ranges.length,24);
 assert.ok(ranges.every(q=>q.title.includes('hemelsbreed')&&q.explanation.includes('rechte lijn')));
});
