import test from 'node:test';
import assert from 'node:assert/strict';
import {canalChunk,canalCanWalk,canalActiveIndexes} from './dist/canal-layout.js';
import {ALLEY_MISSIONS,findStage,useAlleyFind,normalizeFinds,alleyQuestion,alleyRevisitRemaining,noteOtherCityQuestion} from './dist/city-find-alleys.js';
import {findAssets} from './dist/city-find-models.js';
import {cityMapMarkup} from './dist/city-world-map.js';
import {loadRouteSave,saveRouteGame} from './dist/ui/mijn-stad.js';
import {streetLesson} from './dist/lessons.js';

test('25 named alleys join both sides of their existing street with reachable objects',()=>{
 assert.equal(ALLEY_MISSIONS.length,25);
 for(const field of ['id','name','clue'])assert.equal(new Set(ALLEY_MISSIONS.map(m=>m[field])).size,25);
 assert.equal(Object.keys(findAssets).length,13);
 for(const [index,mission] of ALLEY_MISSIONS.entries()){
  const chunk=canalChunk(index),alley=chunk.network.find(n=>n.mission),street=chunk.network.find(n=>n.station);
  assert.equal(alley.mission,mission);
  assert.ok(findAssets[mission.type]);
  assert.ok(alley.joins.every(j=>street.points.includes(j)));
  assert.equal(new Set(mission.labels).size,2);
  assert.ok(alley.joins[0][0]-alley.joins[1][0]>7);
  for(let i=1;i<alley.points.length;i++){
   const [x,z]=alley.points[i-1],[u,v]=alley.points[i];
   for(let f=0;f<=1;f+=.125)assert.ok(canalCanWalk(x+(u-x)*f,z+(v-z)*f),mission.name);
  }
  for(const a of [alley.find,...alley.drops]){
   const [x,z]=a.approach;
   assert.ok(canalCanWalk(x,z)&&canalCanWalk(x,z+.34),a.id);
   assert.ok(Math.hypot(a.x-x,a.z-z)<1.42,a.id);
   assert.ok(canalActiveIndexes(a.x).length<=3);
  }
 }
 assert.equal(canalChunk(25).network.find(r=>r.mission),undefined);
});

test('every find has a unique, levelled learning question with three choices and an explanation',()=>{
 assert.equal(new Set(ALLEY_MISSIONS.map(m=>m.quiz.prompt)).size,25);
 assert.deepEqual([...new Set(ALLEY_MISSIONS.map(m=>m.quiz.level))].sort(),[1,2,3]);
 for(const m of ALLEY_MISSIONS){
  const q=m.quiz, state={score:0}, right=String(m.correct);
  assert.match(q.subject,/^(Taal|Rekenen|Aardrijkskunde|Natuur) · /);
  assert.equal(q.answers.length,3);
  assert.equal(new Set(q.answers).size,3);
  assert.ok(q.answers[q.correct] && q.explanation.length>25);
  assert.equal(useAlleyFind(state,m,'item'),'picked');
  assert.equal(useAlleyFind(state,m,right),'quiz');
  for(const answer of [null, '0', ...q.answers.map((_,i)=>i).filter(i=>i!==q.correct)]){
   assert.equal(useAlleyFind(state,m,right,answer),'wrong-answer');
   assert.equal(state.score,0);
   assert.equal(findStage(state,m),1);
  }
  assert.equal(useAlleyFind(state,m,right,q.correct),'solved');
  assert.equal(state.score,m.reward);
  assert.equal(useAlleyFind(state,m,right,q.correct),'waiting');
 }
});

test('pick up, choose the right drop, persist across reloads and never score twice',()=>{
 const first=ALLEY_MISSIONS[0],other=ALLEY_MISSIONS[1],state={score:40,keys:2,open:true};
 const bad=String(1-first.correct),right=String(first.correct);
 assert.equal(useAlleyFind(state,first,right),'unavailable');
 assert.equal(useAlleyFind(state,first,'item'),'picked');
 assert.equal(useAlleyFind(state,other,'item'),'picked');
 assert.equal(useAlleyFind(state,first,bad),'wrong');
 assert.equal(state.score,40);
 assert.equal(findStage(state,first),1);
 const saves=new Map(),storage={getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)};
 assert.ok(saveRouteGame(storage,streetLesson,new Set(),state,0));
 const saved=loadRouteSave(storage,streetLesson).game;
 assert.equal(useAlleyFind(saved,first,right),'quiz');
 assert.equal(useAlleyFind(saved,first,right,first.quiz.correct),'solved');
 assert.equal(useAlleyFind(saved,first,right),'waiting');
 assert.equal(useAlleyFind(saved,first,'item'),'waiting');
 assert.equal(findStage(saved,other),1);
 assert.equal(saved.score,50);
 assert.equal(saved.keys,2);
 const position=canalChunk(0).network.find(r=>r.mission).find;
 assert.match(cityMapMarkup(position,state),/Appelpoortje · Boekenbalie/);
 assert.doesNotMatch(cityMapMarkup(position,saved),/Appelpoortje · Boekenbalie/);
 assert.deepEqual(normalizeFinds({[first.id]:2,[other.id]:58,'steegvondst-500':1}),{[first.id]:2});
 assert.equal(findStage({},first),0);
});

test('ten different completed places unlock a different quiz; repeat visits, wrong answers and reload do not shorten the wait',()=>{
 const state={score:0},first=ALLEY_MISSIONS[0],right=String(first.correct);
 const original=alleyQuestion(state,first);
 const finish=m=>{
  assert.equal(useAlleyFind(state,m,'item'),'picked');
  assert.equal(useAlleyFind(state,m,String(m.correct),alleyQuestion(state,m).correct),'solved');
 };
 finish(first);
 assert.equal(alleyRevisitRemaining(state,first),10);
 for(let i=0;i<20;i++)noteOtherCityQuestion(state,'pc');
 for(const m of ALLEY_MISSIONS.slice(1,9))finish(m);
 assert.equal(alleyRevisitRemaining(state,first),1);
 assert.equal(useAlleyFind(state,first,right),'waiting');
 const next=ALLEY_MISSIONS[9], k=String(next.correct);
 assert.equal(useAlleyFind(state,next,'item'),'picked');
 assert.equal(useAlleyFind(state,next,k,(next.quiz.correct+1)%3),'wrong-answer');
 assert.equal(alleyRevisitRemaining(state,first),1);
 const saves=new Map(),storage={getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)};
 assert.ok(saveRouteGame(storage,streetLesson,new Set(),state,0));
 const saved=loadRouteSave(storage,streetLesson).game;
 assert.equal(alleyRevisitRemaining(saved,first),1);
 assert.equal(useAlleyFind(saved,next,k,next.quiz.correct),'solved');
 assert.equal(alleyRevisitRemaining(saved,first),0);
 assert.equal(useAlleyFind(saved,first,right),'quiz');
 assert.notEqual(alleyQuestion(saved,first).prompt,original.prompt);
 assert.equal(useAlleyFind(saved,first,right,alleyQuestion(saved,first).correct),'solved');
 assert.equal(alleyRevisitRemaining(saved,first),10);
 assert.equal(useAlleyFind(saved,first,right),'waiting');
});

test('legacy saves can re-open and the question pool never immediately repeats',()=>{
 for(const m of ALLEY_MISSIONS){
  const legacy={score:0,alleyFinds:{[m.id]:2}};
  assert.equal(alleyRevisitRemaining(legacy,m),10);
  for(let i=0;i<10;i++)noteOtherCityQuestion(legacy,'straat-'+i);
  assert.equal(useAlleyFind(legacy,m,'item'),'picked');
  assert.notEqual(alleyQuestion(legacy,m).prompt,m.quiz.prompt);
  const seen=new Set();
  for(let i=0;i<40;i++){
   const q=alleyQuestion({alleyProgress:{counts:{[m.id]:i}}},m);
   assert.ok(!seen.has(q.prompt),q.prompt);
   assert.ok(q.answers[q.correct]&&q.explanation);
   assert.equal(new Set(q.answers).size,3);
   seen.add(q.prompt);
  }
 }
});
