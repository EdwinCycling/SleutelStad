import test from 'node:test';
import assert from 'node:assert/strict';
import { initialSchool, question, score, extraQuestionPack } from './model.mjs';

test('seed bevat alle bestaande vragen en zeven vraagvormen',()=>{
 const s=initialSchool();
 assert.ok(s.questions.length>=23);
 assert.equal(new Set(s.questions.map(q=>q.id)).size,s.questions.length);
 assert.equal(new Set(s.questions.map(q=>q.type)).size,8);
 assert.deepEqual([...new Set(s.questions.map(q=>q.level))].sort(),[1,2,3]);
 assert.ok(s.people.some(p=>p.groupIds.length===2));
});

test('server beoordeelt geheel getal, meerdere keuzes, volgorde en koppeling',()=>{
 const q=(type,choices,key)=>question({type,choices,key,title:'Een geldige vraag?',explanation:'Dit is de uitleg.',level:2,subject:'Rekenen',station:'pc'});
 assert.equal(score(q('number',[],['12.5']),['12,5']),true);
 assert.equal(score(q('number',[],['12.5']),['12,5abc']),false);
 assert.equal(score(q('multi',['a','b','c'],['0','2']),['2','0']),true);
 assert.equal(score(q('multi',['a','b','c'],['0','2']),['0','0']),false);
 assert.equal(score(q('order',['a','b','c'],['1','0','2']),['0','1','2']),false);
 assert.equal(score(q('match',['a — b','c — d','e — f'],['0','1','2']),['0','1','2']),true);
 assert.equal(score(q('short',[],['Den Haag']),[' den   haag ']),true);
 assert.throws(()=>q('order',['a','b','c'],['0','0','2']));
});

test('extra oefenset is valide, leeftijdsgericht, compleet en stabiel te importeren',()=>{
 const pack=extraQuestionPack();
 assert.equal(pack.length,43);
 assert.equal(new Set(pack.map(q=>q.id)).size,pack.length);
 assert.deepEqual(new Set(pack.map(q=>q.type)),new Set(['choice','truth','number','short','multi','order','match','map']));
 assert.deepEqual(new Set(pack.map(q=>q.level)),new Set([1,2,3]));
 assert.ok(pack.every(q=>q.hint&&q.explanation&&score(q,q.key)));
 assert.ok(pack.some(q=>q.subject==='Kaartlezen'&&q.visual==='river'));
 assert.ok(pack.some(q=>q.station==='bus'&&q.visual==='bus'));
 const map=pack.find(q=>q.type==='map');
 assert.equal(map.visual,'kaart-vlieger');assert.equal(map.key[0],'B2');
 assert.equal(score(map,['B2']),true);assert.equal(score(map,['B1']),false);
 assert.throws(()=>question({type:'map',level:2,subject:'Kaartlezen',station:'maproom',title:'Kies een plek',choices:[],key:['Z9'],explanation:'Dit is geen geldige plek.'}));
 assert.equal(new Set(extraQuestionPack().map(q=>q.id)).size,pack.length);
});
