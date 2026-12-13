import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questions} from './dist/questions.js';
import {fresh,answer,earn,theft,recover,unlock} from './dist/rules.js';
const win=s=>questions.forEach(q=>assert.ok(answer(s,q,q.correct)));
test('three distinct challenges and a single earn',()=>{let s=fresh();assert.equal(earn(s),false);win(s);assert.ok(earn(s));assert.equal(s.score,60);assert.equal(s.keys,1);assert.equal(earn(s),false);});
test('incorrect answer never advances',()=>{let s=fresh();assert.equal(answer(s,questions[0],1),false);assert.equal(s.errors,1);assert.equal(s.step,0);assert.equal(s.score,0);});
test('locked gate, stolen key and recovery cannot dead-end',()=>{let s=fresh();assert.equal(unlock(s),false);win(s);earn(s);assert.equal(theft(s),'key');assert.equal(theft(s),'none');assert.equal(unlock(s),false);assert.ok(recover(s));assert.equal(recover(s),false);assert.ok(unlock(s));assert.equal(s.open,true);});
test('losing points before earning the key cannot dead-end',()=>{let s=fresh();assert.equal(theft(s),'points');win(s);earn(s);assert.ok(unlock(s));});
