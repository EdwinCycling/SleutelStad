import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {COMO_HILL,COMO_GATES,COMO_LAKE_Y,COMO_GATE_IDS,COMO_SHOPS,comoFerryPose,comoHeight,comoAllows} from './dist/como-layout.js';
import {creditComo,normalizeComo} from './dist/como-quests.js';
import {initialState,restoreState} from './dist/steenwerf-core.js';
import {cityMapMarkup} from './dist/city-world-map.js';
const at=(pts,i)=>{const [x,z]=pts[i];return {x,z};};
function walk(start,end,s={}){
 const q=[[Math.round(start.x*5),Math.round(start.z*5)]], endX=Math.round(end.x*5),endZ=Math.round(end.z*5),seen=new Set();
 for(let i=0;i<q.length;i++){const [x,z]=q[i],k=x+','+z;if(seen.has(k)||!comoAllows(x/5,z/5,s))continue;
  if(x===endX&&z===endZ)return true;seen.add(k);
  q.push([x-1,z],[x+1,z],[x,z-1],[x,z+1]);
 }return false;
}
test('promenades link to Porta Torre through both city branches without walking across the lake',()=>{
 for(const end of [{x:-11.4,z:43},{x:13,z:43},{x:0,z:58},{x:17,z:63}])assert(walk({x:0,z:12.4},end));
 assert(!comoAllows(0,68));assert.equal(COMO_LAKE_Y,-.2);assert(comoHeight(0,19)>comoHeight(0,58));
});
test('four question gates each block ascent without closed-gate bypass',()=>{
 const opened={};const start={x:24.6,z:49.6};const samples=[2,5,8,11];
 for(let i=0;i<4;i++){const end=at(COMO_HILL,samples[i]);assert(!walk(start,end,opened),'blocked '+i);opened[COMO_GATES[i].id]=true;assert(walk(start,end,opened),'opens '+i);assert(walk(end,start,opened),'returns '+i);}
 assert(walk(start,{x:37,z:86},opened));assert(comoHeight(37,84)-comoHeight(24.6,49.6)>7);
});
test('wallet keeps one reward per solved question and locks later puzzles',()=>{
 let w=initialState(),old=w.balance;assert.equal(creditComo(w,'ruine'),0);assert.equal(creditComo(w,COMO_GATE_IDS[2]),0);
 for(const id of COMO_GATE_IDS)assert.equal(creditComo(w,id),6);
 assert.equal(creditComo(w,'ruine'),24);w=restoreState(JSON.parse(JSON.stringify(w)));assert.equal(creditComo(w,'ruine'),0);assert.equal(w.balance,old+48);
 assert.deepEqual(normalizeComo({'como-bocht-4':true,ruine:true}),{});assert.match(cityMapMarkup({x:0,z:34},{}),/Piazza Cavour/);
});
test('school lessons apply their chosen subject at Como and keep gate progress per pupil',async t=>{
 const {schoolServer}=await import('./school/server.mjs');
 const {initialSchool}=await import('./school/model.mjs');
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
 const l=(await teacher('lesson-start',{groupId:'g7',title:'Como met alleen rekenen',math:[{type:'add',level:2,min:10,max:75,terms:3}],count:8,minutes:12,free:false})).lessons.at(-1);
 await student('request',{lessonId:l.id});
 const run=state.requests.at(-1);
 const approval=await teacher('approve',{id:run.id,minutes:4});
 await student('unlock',{pin:approval.requests.find(r=>r.id===run.id).pin});
 const q=run.questions;
 const at=(index,place,expected=200,answers=q[index].key)=>student('answer',{id:q[index].id,answers,place},expected);
 await student('como-puzzle',{id:'ruine',choice:0},409);
 await student('como-puzzle',{id:'steiger',choice:2},409);
 await at(0,COMO_GATE_IDS[1],409);
 assert.equal((await at(0,COMO_GATE_IDS[0],200,['-991'])).correct,false);
 assert.deepEqual((await student('view')).play.como,{});
 assert.equal(state.earned?.noor||0,0);
 const solved={};
 for(const [index,place] of ['como-haven-vraag',...COMO_GATE_IDS].entries()){
  assert.equal(q[index].subject,'Rekenen');
  solved[place==='como-haven-vraag'?'boothuis':place]=true;
  const result=await at(index,place);
  assert.equal(result.correct,true);assert.deepEqual(result.play.como,solved);
 }
 assert.deepEqual((await student('view')).play.como,solved);
 await at(5,COMO_GATE_IDS.at(-1),409);
 assert.equal(state.earned.noor,40);
 assert.equal((await student('como-puzzle',{id:'ruine',choice:1})).correct,false);
 assert.equal(state.earned.noor,40);
 await student('como-puzzle',{id:'ruine',choice:'0'},400);
 assert.equal((await student('como-puzzle',{id:'steiger',choice:2})).earned,14);
 assert.equal((await student('como-puzzle',{id:'ruine',choice:0})).earned,24);
 assert.deepEqual((await student('view')).play.como,{...solved,steiger:true,ruine:true});
 await student('como-puzzle',{id:'steiger',choice:2},409);
 await student('como-puzzle',{id:'ruine',choice:0},409);
 assert.equal(state.earned.noor,78);
 const other=client();await other('sign-in',{name:'Sam',code:'VLIEGER'});
 await other('request',{lessonId:l.id});
 const otherRun=state.requests.at(-1),otherApproval=await teacher('approve',{id:otherRun.id,minutes:4});
 await other('unlock',{pin:otherApproval.requests.find(r=>r.id===otherRun.id).pin});
 assert.deepEqual((await other('view')).play.como,{});
 await other('como-puzzle',{id:'ruine',choice:0},409);
 await teacher('lesson-pause',{id:l.id});
 await student('como-puzzle',{id:'ruine',choice:0},403);
 assert.equal(state.earned.noor,78);
});
test('shops have a walkable threshold and a floor; ferry stays in the lake',()=>{
 for(const s of COMO_SHOPS){
  const outside={x:s.street,z:s.z},inside={x:s.counterX,z:s.z};
  assert(walk(outside,inside),s.name);
  assert(walk(inside,outside),s.name);
 }
 const points=Array.from({length:200},(_,i)=>comoFerryPose(i*.5));
 assert.notDeepEqual(points[0],points[5]);
 assert(points.every(p=>p.x>-50&&p.x<20&&p.z>=74&&p.z<=78&&!comoAllows(p.x,p.z)));
});
