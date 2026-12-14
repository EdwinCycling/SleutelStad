import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewGesture,questionAnswers} from './dist/school/question-review.js';
import {listQuestions} from './dist/school/question-list.js';

test('swipes must be deliberate and directionally unambiguous',()=>{
 for(const [x,y,a] of [[-90,12,'off'],[125,-14,'on'],[8,90,'edit'],[66,65,''],[0,-100,''],[-18,4,'']])assert.equal(reviewGesture(x,y),a);
});
test('review shows answers instead of indexes and supports dynamic variants',()=>{
 assert.deepEqual(questionAnswers({type:'order',choices:['A','B','C'],key:['2','0','1']}),['C','A','B']);
 assert.deepEqual(questionAnswers({type:'match',choices:['A — 1','B — 2'],key:['0','1']}),['A — 1','B — 2']);
 assert.deepEqual(questionAnswers({type:'truth',key:['1']}),['Niet waar']);
 assert.deepEqual(questionAnswers({type:'map',key:['B2']}),['B2']);
 assert.match(questionAnswers({variant:{},key:['{answer}']})[0],/per beurt/);
});
test('status filter composes with subject and treats legacy questions as active',()=>{
 const rows=[{id:'a',title:'a',subject:'Rekenen'},{id:'b',title:'b',subject:'Rekenen',active:false},{id:'c',title:'c',subject:'Taal',active:true}];
 const filter=(subject,status)=>listQuestions(rows,{subject,status}).map(r=>r.id);
 assert.deepEqual(filter('Rekenen',''),['a','b']);
 assert.deepEqual(filter('Rekenen','active'),['a']);
 assert.deepEqual(filter('Rekenen','inactive'),['b']);
 assert.deepEqual(filter('Taal','inactive'),[]);
});
