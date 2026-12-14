import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listQuestions,changedLabel} from './dist/school/question-list.js';

test('vraagfilters combineren met Nederlandse wijzigingsdag, zonder datum te verzinnen',()=>{
 const questions=[
  {id:'a',title:'Welke taal spreekt België?',subject:'Taal',type:'short',updatedAt:Date.parse('2026-12-13T23:59:59Z')},
  {id:'b',title:'Hoe heet de hoofdstad?',subject:'Aardrijkskunde',type:'choice'},
  {id:'c',title:'Hoe heet deze hoofdstad?',subject:'Aardrijkskunde',type:'choice',updatedAt:Date.parse('2026-12-14T20:00:00Z')},
  {id:'d',title:'Hoe heet die hoofdstad?',subject:'Aardrijkskunde',type:'choice',updatedAt:Date.parse('2026-12-14T23:00:00Z')},
 ];
 const ids=filters=>listQuestions(questions,filters).map(q=>q.id);
 assert.deepEqual(ids({}),['d','c','a','b']);
 assert.deepEqual(ids({sort:'oldest'}),['a','c','d','b']);
 assert.deepEqual(ids({term:'belgie taal',from:'2026-12-14',through:'2026-12-14'}),['a']);
 assert.deepEqual(ids({term:'hoofdstad',subject:'Aardrijkskunde',type:'choice',through:'2026-12-14'}),['c']);
 assert.equal(changedLabel(questions[0].updatedAt),'14-12-2026');
 assert.equal(changedLabel(undefined),'Onbekend');
});
