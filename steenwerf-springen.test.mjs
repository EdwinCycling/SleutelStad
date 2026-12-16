import test from 'node:test';
import assert from 'node:assert/strict';
import * as courseModule from './dist/steenwerf-paarden-proef.js';

const {SPRING_COURSE}=courseModule;
const pick=()=>SPRING_COURSE?.[1];
const state=(jump=pick(),delta={})=>({...{x:(jump?.x??0)-1.5,z:jump?.z??0,yaw:Math.PI/2,radius:1.04},...delta});
const settings=extra=>({forward:1,trial:true,closed:true,canTraverse:()=>true,...extra});
const getSpring=async()=>{
  try{return await import('./dist/steenwerf-springen.js');}
  catch(error){assert.fail('Er is nog geen springlogica: '+error.code);}
};

test('Dezelfde oefenweide heeft drie genummerde, oplopende lage hindernissen',()=>{
  assert.equal(SPRING_COURSE?.length,3);
  assert.deepEqual(SPRING_COURSE.map(o=>o.number),[1,2,3]);
  assert.ok(SPRING_COURSE.every((o,i,a)=>o.height>0&&o.height<.8&&(!i||a[i-1].height<o.height)));
});

test('Spring alleen vooruit, gericht en binnen het afzetvenster; nooit vrij of met open poort',async()=>{
  const {planHorseJump}=await getSpring(),j=pick();
  assert.ok(planHorseJump(state(),[j],settings()));
  for(const opts of [{forward:undefined},{forward:0},{forward:-1},{trial:false},{closed:false},{visitor:true}]){
    assert.equal(planHorseJump(state(),[j],settings(opts)),null);
  }
  assert.equal(planHorseJump(state(j,{yaw:Math.PI}),[j],settings()),null);
  assert.equal(planHorseJump(state(j,{x:j.x-3}),[j],settings()),null);
  assert.equal(planHorseJump(state(j,{x:j.x-.4}),[j],settings()),null);
  assert.equal(planHorseJump(state(j,{z:j.z+.75}),[j],settings()),null);
});

test('Springbaan moet overal vrij zijn; de sprong mag alleen zijn eigen balk negeren',async()=>{
  const {planHorseJump,springCourseShapes}=await getSpring(),j=pick();
  const shapes=springCourseShapes([j]);
  assert.equal(shapes.filter(s=>s.kind==='spring-rail').length,1);
  assert.equal(shapes.filter(s=>s.kind==='spring-post').length,2);
  assert.equal(planHorseJump(state(),[j],settings({canTraverse:(x,z,ignoredRail)=>ignoredRail===j.id&&x<j.x+.75})),null);
  const visited=[];
  assert.ok(planHorseJump(state(),[j],settings({canTraverse:(x,z,ignoredRail)=>{visited.push({x,z,ignoredRail});return true;}})));
  assert.ok(visited.length>=10&&visited.every(p=>p.ignoredRail===j.id));
});

test('Een sprong neemt af, passeert boven de balk en eindigt stabiel op de grond',async()=>{
  const {planHorseJump,advanceHorseJump}=await getSpring();
  const j=pick(),s=state(),leap=planHorseJump(s,[j],settings());
  assert.ok(leap);
  const start=advanceHorseJump(leap,0),end=advanceHorseJump(leap,leap.duration),middle=advanceHorseJump(leap,leap.duration*.5);
  assert.equal(start.x,s.x);assert.equal(start.y,0);
  assert.ok(Math.abs(middle.x-j.x)<.2&&middle.y>j.height);
  assert.ok(end.x>j.x+1);assert.equal(end.y,0);assert.equal(end.done,true);
  assert.deepEqual(advanceHorseJump(leap,100),end);
});

test('Trek in de lucht de vier benen in en geef bij afzet en landing de gewone loopanimatie terug',async()=>{
  const {horseJumpTuck}=await getSpring();
  assert.equal(typeof horseJumpTuck,'function','Springpose ontbreekt');
  assert.deepEqual(horseJumpTuck(0),{front:0,rear:0});
  assert.deepEqual(horseJumpTuck(1),{front:0,rear:0});
  const apex=horseJumpTuck(.5);
  assert.ok(apex.front>.5&&apex.rear<-.2);
  assert.ok(horseJumpTuck(.98).front<.05);
});

test('Geen los paard of pony blokkeert de aanloop of landing van een parcoursbalk',async()=>{
  const {planHorseJump}=await getSpring();
  const loose=courseModule.makeHorseTrial().pieces.filter(p=>p.partId.startsWith('paard-')||p.partId.startsWith('pony-'));
  for(const jump of SPRING_COURSE){
    assert.ok(planHorseJump(state(jump,{x:jump.x+1.6,yaw:-Math.PI/2,radius:1.374}),[jump],settings({
      canTraverse:(x,z)=>loose.every(horse=>Math.hypot(x-horse.x,z-horse.z)>2.024)
    })),'Geblokkeerde route bij balk '+jump.number);
  }
});
