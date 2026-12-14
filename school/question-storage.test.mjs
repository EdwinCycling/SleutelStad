import test from 'node:test';
import assert from 'node:assert/strict';
import {shardsFor,splitStored,joinStored,changedShards} from './question-storage.mjs';
import {schoolStore} from './firestore.mjs';

test('een volle standaardbank en aanvragen worden los van de schoolkern opgeslagen',()=>{
 const questions=Array.from({length:1000},(_,i)=>({id:'voorbeeld-'+i,title:'Voorbeeldvraag '+i}));
 const requests=Array.from({length:140},(_,i)=>({id:'aanvraag-'+i}));
 const core={school:{name:'Voorbeeldschool'},questions,requests};
 const q=splitStored(core,'questions'),r=splitStored(core,'requests');
 assert.equal(q.length,13);
 assert.equal(r.length,6);
 assert.equal(core.questions,undefined);
 assert.equal(core.requests,undefined);
 assert.deepEqual(joinStored(core,'questions',q),questions);
 assert.deepEqual(joinStored(core,'requests',r),requests);
 assert.throws(()=>joinStored(core,'questions',q.slice(1)),/niet volledig/);
 const after=structuredClone(q);after[9].questions[3].title='Aangepast';
 assert.deepEqual(changedShards(q,after),[9]);
 assert.equal(shardsFor.questions.collection,'questionBanks');
});

test('Firestore herleest opgeslagen shards, behoudt geschiedenis en ziet schrijfsels van een tweede instantie',{skip:!process.env.SLEUTELSTAD_RUN_FIRESTORE},async()=>{
 const schoolId='de-vlieger-shard'+Date.now().toString(36);
 const a=schoolStore({schoolId}),b=schoolStore({schoolId});
 const st=await a.read(),first=st.questions[0].id;
 const initialCount=st.questions.length;
 assert.equal(initialCount,1000);
 await a.update(s=>{s.requests.push({id:'behoud',studentId:'noor',points:20});},{bank:false});
 const short=await b.read({bank:false});
 assert.ok(!short.questions);
 assert.equal(short.requests[0].points,20);
 await b.update(s=>{s.questions[0].explanation='Aangepaste uitleg voor de bewaartest.';});
 const final=await a.read();
 assert.equal(final.questions.length,1000);
 assert.equal(final.questions[0].id,first);
 assert.equal(final.questions[0].explanation,'Aangepaste uitleg voor de bewaartest.');
 assert.equal(final.requests[0].points,20);
});
