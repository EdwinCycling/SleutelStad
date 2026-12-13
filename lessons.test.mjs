import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,encodeLesson,decodeLesson,selectQuestions,normalizeLesson} from './dist/lessons.js';
import {fresh,earn} from './dist/rules.js';
const q={subject:'Rekenen',level:2,station:'bus',title:'Hoe laat? é 🚏',answers:['11:00','12:00','13:00'],correct:1,explanation:'Een uur later.'};
test('lescode werkt zonder lokale data, inclusief Unicode en eigen vragen',()=>{let x={title:'Breuken en tijd',group:7,minutes:12,items:['taal-signaal-01',q]};let y=decodeLesson(encodeLesson(x));assert.deepEqual(y,normalizeLesson(x));assert.equal(y.questions[1].station,'bus');});
test('selectie kan op vak en niveau filteren',()=>{let a=selectQuestions(['Rekenen','Taal'],2,3);assert.ok(a.length>1);assert.ok(a.every(q=>q.subject!=='Aardrijkskunde'&&q.level>=2));assert.ok(catalog.some(q=>q.station==='bus'));});
test('ongeldige en te lange codes worden afgewezen',()=>{for(const bad of ['xxx','SS2.0','SS2.'+'A'.repeat(25001)])assert.throws(()=>decodeLesson(bad));assert.throws(()=>encodeLesson({title:'x',group:7,minutes:15,items:[{...q,correct:8}]}));});
test('een route met één opdracht heeft ook een sleutel',()=>{let s=fresh();s.step=1;assert.ok(earn(s,1));assert.equal(s.keys,1);assert.equal(earn(s,1),false);});
test('a visit to the wall before its turn gives guidance rather than suggesting it can open',async()=>{
 const {stationAction,streetLesson}=await import('./dist/lessons.js');
 assert.deepEqual(stationAction(streetLesson.questions,0,'wall',false),{action:'route',next:'pc'});
 assert.deepEqual(stationAction(streetLesson.questions,1,'wall',false),{action:'route',next:'bus'});
 assert.deepEqual(stationAction(streetLesson.questions,2,'wall',false),{action:'open',next:'wall'});
 assert.deepEqual(stationAction(streetLesson.questions,3,'wall',true),{action:'done',next:null});
});
test('a free route exposes each unsolved station and preserves strict ordering if toggled',async()=>{
 const {routeStops}=await import('./dist/lessons.js');
 const qs=[catalog[0],catalog[2],catalog.find(q=>q.id==='bus-tijd-01')];const done=new Set([qs[2].id]);
 assert.deepEqual(routeStops(qs,new Set(),true).map(q=>q.station),['pc','wall','bus']);
 assert.deepEqual(routeStops(qs,done,true).map(q=>q.station),['pc','wall']);
 assert.deepEqual(routeStops(qs,done,false).map(q=>q.station),['pc']);
});
test('lescode bij instellingen vrij en hints aan; oudere lescodes blijven vast zonder antwoordhints',()=>{
 const old={title:'Oefenroute',group:7,minutes:12,items:['taal-signaal-01']};
 const open={...old,free:true,hints:true,items:[{...q,hint:'Kijk naar het verschil tussen de tijden.'}]};
 const a=decodeLesson(encodeLesson(old));assert.equal(a.free,false);assert.equal(a.hints,false);
 const b=decodeLesson(encodeLesson(open));assert.equal(b.free,true);assert.equal(b.hints,true);assert.equal(b.questions[0].hint,open.items[0].hint);
});
