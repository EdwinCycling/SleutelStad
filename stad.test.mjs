import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cell,windowAt,restore,encode,attempt,stops,guide,clear,saveKey,limit} from './dist/stad-plan.js';
import {loadSave} from './dist/world-code.js';
for(const seed of ['TUIN-01','PLEIN-02','LEIDEN-5']){
 test(seed+' shared streets, bounded streaming, reproducible after eviction',()=>{
  const g=restore(seed,7),home=g.city.get(0,0);
  for(let i=-limit;i<=limit;i++)for(let j=-limit;j<=limit;j++){
   const c=g.city.get(i,j);
   assert.deepEqual(c,cell(seed,i,j));assert(windowAt(c.x,c.z).length<=9);
   for(const {to,line} of c.links){
    const other=g.city.get(...to).links.find(l=>l.to.join()===c.key);
    assert.deepEqual(line.at(-1),other.line.at(-1));
    for(let k=1;k<line.length;k++)assert(clear(g.city.free,line[k-1],line[k]),JSON.stringify([i,j,to,line[k]]));
   }
  }
  assert.deepEqual(home,g.city.get(0,0));
 });
 test(seed+' both directions, reload at each stop and obstacles',()=>{
  for(const order of [['pc','bus','plein','wall','bieb'],['wall','bus','pc','bieb']]){
   let g=restore(seed,7);
   for(const id of order){
    const goal=stops[id].at, path=guide(g.city.free,g.pos,goal);
    assert(path.length,id);for(const p of path){assert(clear(g.city.free,g.pos,p));g.pos=p;}
    const data=encode(g);g=restore(seed,7,data);assert.deepEqual(g.pos,goal);
   }
   for(const p of [[-6,-9.6],[-4,-4],[-6,35],[19.8,-4.57],[5.35,28.62]])assert(!g.city.free(...p));
  }
 });
}
test('group 6 to 8, free order, hints, no repeat rewards or cross-version saves',()=>{
 for(const grade of [6,7,8]){
  let g=restore('TUIN-01',grade);
  assert(g.course.free&&g.course.hints);
  for(const q of g.course.questions.toReversed()){
   assert(q.hint);assert(attempt(g,q.station,q.correct));
   g=restore(g.seed,grade,encode(g));assert.equal(attempt(g,q.station,q.correct),null);
  }
  assert.equal(g.progress.keys,1);assert.equal(g.progress.score,g.course.questions.reduce((n,q)=>n+10*q.level,0));assert(encode(g).length<220);
  for(let v=1;v<=4;v++)assert.equal(loadSave(encode(g),g.seed,v),null);
  assert(saveKey(g.seed,grade).includes(':v5:'));
 }
});

import {profile,sections,surfaces} from './dist/straatprofiel.js';
test('same curb, footway and paving boundaries across every V5 tile seam',()=>{
 for(const seed of ['TUIN-01','PLEIN-02','LEIDEN-5']){
  const {city}=restore(seed,7);
  for(let i=-limit;i<=limit;i++)for(let j=-limit;j<=limit;j++){
   const c=city.get(i,j);
   for(const link of c.links){
    const other=city.get(...link.to);
    const reverse=other.links.find(edge=>edge.to.join()===c.key);
    const a=sections(c,link).at(-1),b=sections(other,reverse).at(-1);
    for(const side of [-1,1])for(const w of [0,1]){
     assert.deepEqual(a.at(side*(a.half+w*a.walk),a.top),b.at(-side*(b.half+w*b.walk),b.top));
    }
   }
  }
 }
});
test('street width, deterministic paving, lowered crossing, shelter clearance',()=>{
 const {city}=restore('TUIN-01',7);
 const a=profile([0,0],[1,0],7),b=profile([1,0],[0,0],19);
 assert(a.walk>0&&b.walk>a.walk&&b.half>a.half);
 const c=city.get(1,0),link=c.links.find(l=>l.to.join()==='0,0');
 const s=sections(c,link);
 assert(s[0].top<s[3].top&&s[1].top<s[3].top);
 assert(clear(city.free,[23.3,-3.15],[23.3,3.15]));
 assert(!clear(city.free,[19.8,0],[19.8,-4.57]));
 const f=surfaces(c);
 assert.deepEqual(f,surfaces(cell('TUIN-01',1,0)));
 assert(f.length<2000&&f.every(q=>q.pts.flat().every(Number.isFinite)));
});
