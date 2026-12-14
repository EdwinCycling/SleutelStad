import test from 'node:test';
import assert from 'node:assert/strict';
import {storedYard,applyYard,creditYard} from './yard.mjs';
test('kavel, aankopen, dubbele stappen en zeggenschap over saldo',()=>{
 let rec=storedYard();
 creditYard(rec,12);creditYard(rec,12);assert.equal(rec.state.balance,20);
 applyYard(rec,{type:'buy',partId:'vloer-vlonder'},0);assert.equal(rec.state.stock['vloer-vlonder'],3);
 assert.throws(()=>applyYard(rec,{type:'buy',partId:'vloer-vlonder'},0),/ander/);
 const item={type:'place',key:'p-test',partId:'vloer-vlonder',ix:0,iz:0,turn:2};
 applyYard(rec,item,1);
 assert.equal(rec.state.pieces[0].turn,2);
 assert.throws(()=>applyYard(rec,{...item,key:'p-second'},2));
 assert.throws(()=>applyYard(rec,{...item,partId:'geen'},2));
 assert.throws(()=>applyYard(rec,{type:'give-money',balance:9000},2));
 applyYard(rec,{type:'undo'},2);assert.equal(rec.state.pieces.length,0);
 assert.equal(rec.state.stock['vloer-vlonder'],3);
 assert.equal(rec.state.balance,20-3);
});
