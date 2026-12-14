import test from 'node:test';
import assert from 'node:assert/strict';
import {assignQuestions,instantiateQuestion} from './question-rotation.mjs';
const fixed=values=>{let i=0;return()=>values[i++%values.length];};
const question=(id,variant)=>({id,type:'number',title:variant?'Wat is {a} × {b}?':`Vraag ${id}`,subject:'Rekenen',station:'pc',level:1,choices:[],key:variant?['{answer}']:['1'],explanation:variant?'{a} × {b} = {answer}.':'Uitleg.',hint:variant?'Vermenigvuldig {a} met {b}.':'',...(variant?{variant}:{})});
test('arithmetic variants use fresh operands and calculate an exact answer',()=>{
 const q=question('table',{kind:'arithmetic',operation:'multiply',minA:2,maxA:12,minB:2,maxB:12});
 const a=instantiateQuestion(q,fixed([0.1,0.2]));
 const b=instantiateQuestion(q,fixed([0.7,0.8]));
 assert.notEqual(a.title,b.title);assert.equal(Number(a.key[0]),Number(a.title.match(/(\d+) × (\d+)/)[1])*Number(a.title.match(/(\d+) × (\d+)/)[2]));
 assert.match(a.hint,/\d/);assert.equal(a.variant,undefined);
});
test('subtraction and division variants never emit invalid operations',()=>{
 const sub=instantiateQuestion(question('sub',{kind:'arithmetic',operation:'subtract',minA:3,maxA:10,minB:8,maxB:9}),fixed([0.1]));
 assert.ok(Number(sub.key[0])>=0);
 const div=instantiateQuestion(question('div',{kind:'arithmetic',operation:'divide',minA:8,maxA:20,minB:2,maxB:5}),fixed([0.4]));
 const [a,b]=div.title.match(/\d+/g).map(Number);assert.equal(a%b,0);assert.equal(Number(div.key[0]),a/b);
});
test('per-pupil draws favor unseen questions, save stable snapshots and respect fixed order',()=>{
 const pool=Array.from({length:6},(_,i)=>question('q'+i));
 const lesson={id:'lesson',poolIds:pool.map(q=>q.id),drawCount:2,free:false,questions:[]};
 const state={questions:pool,lessons:[lesson],requests:[{studentId:'pupil-a',lessonId:'old',requestedAt:1,questions:[pool[0],pool[1]]}]};
 const a=assignQuestions(state,lesson,'pupil-a',{rng:fixed([0,0,0,0,0,0])});
 const b=assignQuestions(state,lesson,'pupil-b',{rng:fixed([.99,.99,.99,.99,.99,.99])});
 assert.deepEqual(a.map(q=>q.id),['q2','q3']);
 assert.ok(!b.some(q=>['q2','q3'].includes(q.id)));
 state.requests.push({studentId:'pupil-a',lessonId:'lesson',requestedAt:2,questions:a});
 const next=assignQuestions(state,lesson,'pupil-a',{rng:fixed([0,0,0,0,0,0])});
 assert.deepEqual(next.map(q=>q.id),['q4','q5']);
 assert.deepEqual(a.map(q=>q.title),['Vraag q2','Vraag q3']);
});
test('lesson draw frequency only breaks ties in an individual pupil history',()=>{
 const pool=[question('often'),question('rare')];
 const lesson={id:'lesson',poolIds:pool.map(q=>q.id),drawCount:1,free:true};
 const state={questions:pool,lessons:[lesson],requests:[
  {studentId:'other-a',lessonId:'lesson',requestedAt:1,questions:[pool[0]]},
  {studentId:'other-b',lessonId:'lesson',requestedAt:2,questions:[pool[0]]},
  {studentId:'new-pupil',lessonId:'lesson',requestedAt:3,questions:pool}
 ]};
 const assigned=assignQuestions(state,lesson,'new-pupil',{rng:fixed([0,0])});
 assert.deepEqual(assigned.map(q=>q.id),['rare']);
 // Once the pupil's records differ in recency, their own history beats
 // popularity: `often` was seen earlier even though other pupils got it more.
 state.requests.push({studentId:'new-pupil',lessonId:'lesson',requestedAt:4,questions:[pool[1]]});
 const next=assignQuestions(state,lesson,'new-pupil',{rng:fixed([0,0])});
 assert.deepEqual(next.map(q=>q.id),['often']);
});
test('a pupil does not repeat the same operand pair for one table template until variants are exhausted',()=>{
 const q=question('table',{kind:'arithmetic',operation:'multiply',minA:2,maxA:3,minB:2,maxB:3});
 const lesson={id:'lesson',poolIds:['table'],drawCount:1,free:false};
 const state={questions:[q],lessons:[lesson],requests:[]};
 const first=assignQuestions(state,lesson,'pupil',{rng:fixed([0,0])})[0];
 state.requests.push({studentId:'pupil',lessonId:'lesson',requestedAt:1,questions:[first]});
 const second=assignQuestions(state,lesson,'pupil',{rng:fixed([0,0])})[0];
 assert.notDeepEqual(first.variantValues,second.variantValues);
 assert.equal(Number(second.key[0]),Number(second.title.match(/(\d+) × (\d+)/)[1])*Number(second.title.match(/(\d+) × (\d+)/)[2]));
});
test('after exhausting operand pairs, the immediately previous pair is still avoided',()=>{
 const q=question('tiny-table',{kind:'arithmetic',operation:'multiply',minA:2,maxA:3,minB:2,maxB:2});
 const lesson={id:'lesson',poolIds:['tiny-table'],drawCount:1,free:false};
 const state={questions:[q],lessons:[lesson],requests:[]};
 const draws=[];
 for(let i=0;i<5;i++){
  const assigned=assignQuestions(state,lesson,'pupil',{rng:fixed([0,0])})[0];draws.push(assigned.variantValues);
  state.requests.push({studentId:'pupil',lessonId:'lesson',requestedAt:i+1,questions:[assigned]});
 }
 assert.deepEqual(draws.slice(0,4),[{a:2,b:2},{a:3,b:2},{a:2,b:2},{a:3,b:2}]);
 assert.notDeepEqual(draws[3],draws[4]);
});
test('free order adds a pupil-specific shuffle but never duplicates questions',()=>{
 const pool=Array.from({length:4},(_,i)=>question('q'+i));
 const lesson={poolIds:pool.map(q=>q.id),drawCount:4,free:true};
 const state={questions:pool,lessons:[],requests:[]};
 const a=assignQuestions(state,lesson,'a',{rng:fixed([.01,.1,.2,.3,.4,.5,.6,.7,.8,.9])});
 const b=assignQuestions(state,lesson,'b',{rng:fixed([.9,.8,.7,.6,.5,.4,.3,.2,.1,.01])});
 assert.equal(new Set(a.map(q=>q.id)).size,4);assert.notDeepEqual(a.map(q=>q.id),b.map(q=>q.id));
});
