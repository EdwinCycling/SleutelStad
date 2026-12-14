import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listPeople} from './dist/school/people-roster.js';
const people = [
  {id:'1',name:'Juf Mara',role:'lead',groupIds:[]},
  {id:'2',name:'Meester Ben',role:'teacher',groupIds:['eight']},
  {id:'3',name:'Zoë K',role:'student',groupIds:['seven','club']},
  {id:'4',name:'Noor',role:'student',groupIds:['seven']},
  {id:'5',name:'Milo',role:'student',groupIds:[]},
];
const ids = filters => listPeople(people,filters).map(p=>p.id);
test('separates pupils from teachers and head teachers without changing the source order',()=>{
  assert.deepEqual(ids(),['5','4','3']);
  assert.deepEqual(ids({kind:'staff'}),['1','2']);
  assert.deepEqual(people.map(p=>p.id),['1','2','3','4','5']);
});
test('combines name, multiple group membership, role, and sorting',()=>{
  assert.deepEqual(ids({term:'  zoe k ',group:'club'}),['3']);
  assert.deepEqual(ids({term:'zoe',group:'eight'}),[]);
  assert.deepEqual(ids({group:'seven',sort:'za'}),['3','4']);
  assert.deepEqual(ids({kind:'staff',role:'teacher',group:'eight'}),['2']);
  assert.deepEqual(ids({kind:'staff',role:'lead',group:':none'}),['1']);
  assert.deepEqual(ids({group:':none'}),['5']);
});
