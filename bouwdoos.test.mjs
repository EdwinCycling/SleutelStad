import test from 'node:test';
import assert from 'node:assert/strict';
import * as guide from './dist/route-guidance.js';
import {initialState} from './dist/steenwerf-core.js';

test('Bouwdoos gebruikt beschikbare starters, eigendom, plaatsingen en het koopsaldo',()=>{
 const s=initialState();
 assert.match(guide.shopAdvice?.('how',s)?.text??'',/2 stukken klinkerpad/);
 assert.equal(guide.shopAdvice('buy',s,{canBuy:false}).items.length,0);
 s.stock['erf-klinkers']=0;s.stock['vloer-vlonder']=0;s.pieces=[{partId:'erf-klinkers'}];s.balance=4;
 const advice=guide.shopAdvice('buy',s,{canBuy:true});
 assert.ok(advice.items.length>0&&advice.items.length<=2);
 assert.ok(advice.items.every(i=>i.price<=4&&i.id!=='erf-klinkers'&&!(s.stock[i.id]>0)));
 assert.match(guide.shopAdvice('how',s).text,/al iets op je erf/);
 s.balance=0;assert.equal(guide.shopAdvice('buy',s,{canBuy:true}).items.length,0);
 assert.match(guide.shopAdvice('home',s).text,/Erfpoort.*terug/i);
});

test('Erfpoort bewaart de vertrekplek vóór vertrek, reist één keer en slaat beweging desgewenst over',()=>{
 const calls=[];let task;
 const go=guide.portalTravel?.({save:()=>{calls.push('save');return true;},open:()=>calls.push('open'),schedule:f=>{task=f;},navigate:url=>calls.push(url)});
 assert.equal(typeof go,'function');
 assert.equal(go('/erf'),true);assert.equal(go('/nooit'),false);assert.deepEqual(calls,['save','open']);
 task();assert.deepEqual(calls,['save','open','/erf']);
 const immediate=guide.portalTravel({reduce:()=>true,navigate:url=>calls.push(url)});
 assert.equal(immediate('/stad'),true);assert.equal(calls.at(-1),'/stad');
 assert.equal(guide.portalTravel({save:()=>false,navigate:()=>assert.fail()})('/erf'),false);
});
