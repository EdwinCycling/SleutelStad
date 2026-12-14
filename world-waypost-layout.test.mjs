import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from './dist/world-code.js';
import { neighborhood, curveSamples } from './dist/bends.js';
import { touchesFootprint } from './dist/street-assets-layout.js';
import { WAYPOST_BOARD, WAYPOST_POLE, waypostLayout } from './dist/world-waypost-layout.js';

function fixture(seed='TUIN-01', index=0) {
  const plan=generate(seed,index,2), n=neighborhood(plan);
  const paths=[
    {id:'arrival',points:n.arrival,width:1.42},
    {id:'branchL',points:n.branchL,width:1.15},
    {id:'branchR',points:n.branchR,width:1.40},
    {id:'depart',points:n.depart,width:1.36}
  ];
  const passageSide=plan.variant==='passage'?1:plan.variant==='tuin'?-1:plan.side;
  return {plan,paths,posts:waypostLayout(paths,{leftLabel:passageSide<0?'TUIN LINKS':'TUIN / PLEIN',rightLabel:passageSide>0?'PASSAGE RECHTS':'PLEIN RECHTS'})};
}

test('TUIN-01 wayposts use compact boards and collision only the visible poles',()=>{
 const {posts}=fixture();
 assert.deepEqual(posts.map(p=>p.label),['TUIN LINKS','PLEIN RECHTS']);
 for(const p of posts){
  assert.equal(p.board.width,WAYPOST_BOARD.width);assert.equal(p.board.height,WAYPOST_BOARD.height);
  assert.equal(p.pole.height, WAYPOST_POLE.height); assert.equal(p.pole.y * 2, p.pole.height);
  assert.deepEqual([p.blocker.w,p.blocker.d],[WAYPOST_POLE.width,WAYPOST_POLE.depth]);
  assert.ok(Math.abs(p.pole.x-p.board.x)<1e-9&&Math.abs(p.pole.z+WAYPOST_BOARD.forward-p.board.z)<1e-9);
  assert.ok(touchesFootprint(p.pole.x,p.pole.z,p.blocker,0));
 }
});

test('wayposts leave the TUIN-01 walking ribbons open and retain layout for other variants',()=>{
 const {paths,posts}=fixture();
 for(const path of paths){
  const samples=curveSamples(path.points,12);
  for(let i=1;i<samples.length-1;i++){
   const [x,z]=samples[i],[ax,az]=samples[i-1],[bx,bz]=samples[i+1],len=Math.hypot(bx-ax,bz-az)||1;
   const nx=(bz-az)/len,nz=-(bx-ax)/len;
   for(const offset of [0,-path.width*.65,path.width*.65])for(const p of posts)
    assert.equal(touchesFootprint(x+nx*offset,z+nz*offset,p.blocker,.22),false,`${path.id} walking ribbon blocked by ${p.label}`);
  }
 }
 const other=fixture('PLEIN-02');
 assert.equal(other.posts.length,2);
 assert.ok(other.posts.every(p=>p.label&&p.blocker.w===WAYPOST_POLE.width));
});
