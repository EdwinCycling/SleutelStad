import {WATERLINT_CHEST} from '../dist/waterlint-hunt.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolServer} from './server.mjs';
import {initialSchool} from './model.mjs';
import {schoolPlaceLabel,LETTERPERS_PC,LETTERPERS_BOOK,LETTERPERS_KEY,LETTERPERS_DOOR} from '../dist/school/city-places.js';

test('a maths-only lesson follows the pupil through the city and reopens a place after ten others',async t=>{
 const state=initialSchool(),db={read:async()=>structuredClone(state),update:async fn=>fn(state)};
 const server=schoolServer({db});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const root='http://127.0.0.1:'+server.address().port;
 const client=()=>{let cookie='';return async(action,body,expected=200)=>{
  const response=await fetch(root+'/school/api/'+action,{headers:{cookie,origin:root,'content-type':'application/json'},...(body===undefined?{}:{method:'POST',body:JSON.stringify(body)})});
  if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
  const value=await response.json();assert.equal(response.status,expected,JSON.stringify(value).slice(0,200));return value;
 };};
 const teacher=client(),student=client();
 await teacher('sign-in',{name:'Juf Mara',code:'VLIEGER'});
 await student('sign-in',{name:'Noor',code:'VLIEGER'});
 const l=(await teacher('lesson-start',{groupId:'g7',title:'Overal rekenen',math:[{type:'add',level:2,min:10,max:75,terms:3}],count:12,minutes:12,free:false})).lessons.at(-1);
 await student('request',{lessonId:l.id});
 const run=state.requests.at(-1);
 const approval=await teacher('approve',{id:run.id,minutes:4});
 await student('unlock',{pin:approval.requests.find(r=>r.id===run.id).pin});
 const questions=run.questions,visited=new Set();
 const work=(i,place,expected=200)=>student('answer',{id:questions[i].id,answers:questions[i].key,place},expected);
 await student('factory-action',{id:LETTERPERS_DOOR},409);
 await student('park-action',{id:'parklus-werkhek'},409);
 await student('park-action',{id:'parklus-parkhek'},409);
 await student('park-action',{id:'parklus-postkast'},409); // no quiz reward by interaction alone
 await student('park-action',{id:'parklus-koper'});
 assert.ok((await student('park-action',{id:'parklus-werkhek'})).play.parklus.includes('parklus-werkhek'));
 await work(0,LETTERPERS_BOOK,409);
 await work(0,'not-a-real-place',400);
 assert.ok((await work(0,LETTERPERS_PC)).correct);
 assert.equal((await student('view')).play.letterpers,'ready');
 await student('factory-action',{id:LETTERPERS_KEY});
 await student('factory-action',{id:LETTERPERS_DOOR});
 assert.equal((await student('view')).play.letterpers,'open');
 for(const [j,place] of [LETTERPERS_BOOK,'wall','bus','market','telefoon','straat-fabriek-keramiek','steegvondst-1:item',WATERLINT_CHEST.id,'parklus-postkast','straat-6'].entries()){
  assert.ok(schoolPlaceLabel(place));
  assert.equal(questions[j+1].subject,'Rekenen');
  const blocked=await work(j+1,LETTERPERS_PC,409);
  assert.equal(blocked.error,'Kom later terug voor een nieuwe vraag.');
  const result=await work(j+1,place);assert.ok(result.correct);visited.add(questions[j+1].title);
  if(place==='parklus-postkast')assert.ok((await student('park-action',{id:'parklus-parkhek'})).play.parklus.includes('parklus-parkhek'));
  if(place===WATERLINT_CHEST.id){assert.equal(result.play.waterlintChest,true);assert.equal((await student('view')).play.waterlintChest,true);assert.ok(state.earned.noor>0);}
 }
 assert.equal(visited.size,10);
 assert.notEqual(questions[0].title,questions[11].title);
 assert.equal((await work(11,LETTERPERS_PC)).play.status,'complete');
});
