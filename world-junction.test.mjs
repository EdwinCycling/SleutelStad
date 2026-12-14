import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,shortSave,loadSave} from './dist/world-code.js';
import {neighborhood} from './dist/bends.js';
import {curbRibbonFaces,PLAZA_JOIN_Y,reachesSquare,roadRibbonFaces,squareBoundary,targetSquareBoundary} from './dist/world-junction.js';

function inside(point,polygon,epsilon=1e-7){
 const signs=[];
 for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length];
  signs.push((b[0]-a[0])*(point[2]-a[2])-(b[2]-a[2])*(point[0]-a[0]));
 }
 return signs.every(v=>v>epsilon)||signs.every(v=>v< -epsilon);
}
function assertOutside(faces,polygon,label){
 assert.ok(faces.length,`${label} has geometry outside the plaza`);
 for(const face of faces){
  const points=[...face];
  for(let i=0;i<face.length;i++)points.push(face[i].map((v,k)=>(v+face[(i+1)%face.length][k])/2));
  points.push(face[0].map((v,k)=>face.reduce((sum,p)=>sum+p[k],0)/face.length));
  for(const point of points)assert.equal(inside(point,polygon),false,`${label} overlaps the plaza at ${point.join(',')}`);
 }
}
function touchesBoundary(faces,polygon){
 return faces.some(face=>face.some(p=>polygon.some((a,i)=>{
  const b=polygon[(i+1)%polygon.length],cross=(b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]);
  return Math.abs(cross)<1e-6&&p[0]>=Math.min(a[0],b[0])-1e-6&&p[0]<=Math.max(a[0],b[0])+1e-6&&p[2]>=Math.min(a[2],b[2])-1e-6&&p[2]<=Math.max(a[2],b[2])+1e-6;
 })));
}
function nearestBoundaryDistance(faces,polygon){
 let nearest=Infinity;
 for(const face of faces)for(const p of face)for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dz=b[2]-a[2],length=dx*dx+dz*dz||1;
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[2]-a[2])*dz)/length));
  nearest=Math.min(nearest,Math.hypot(p[0]-a[0]-t*dx,p[2]-a[2]-t*dz));
 }
 return nearest;
}

test('TUIN-01 source overlap: untrimmed branch road and raised curb extend beneath the plaza',()=>{
 const plan=generate('TUIN-01',0,3),n=neighborhood(plan),[x,z]=n.square,boundary=squareBoundary(x,z);
 assert.equal(targetSquareBoundary('TUIN-01',0,3,x,z).length,64);
 assert.equal(targetSquareBoundary('PLEIN-02',0,3,x,z),null);
 assert.equal(targetSquareBoundary('TUIN-01',1,3,x,z),null);
 assert.equal(targetSquareBoundary('TUIN-01',0,2,x,z),null);
 const raw=roadRibbonFaces(n.branchL,1.15,.054).faces;
 assert.ok(raw.some(face=>face.some(point=>inside(point,boundary))), 'branch road previously continued under the plaza surface');
 const curb=curbRibbonFaces(n.branchL,1.15-.18,.060).flatMap(face=>face);
 assert.ok(curb.some(point=>inside(point,boundary)), 'raised branch curb previously continued across the plaza edge');
});

test('road, underlay and raised curb meet the single square edge without overlapping its face',()=>{
 const plan=generate('TUIN-01',0,3),n=neighborhood(plan),[x,z]=n.square,boundary=squareBoundary(x,z);
 for(const [id,points,width] of [['branchL',n.branchL,1.15],['branchR',n.branchR,1.40],['depart',n.depart,1.36]]){
  assert.equal(reachesSquare(id),true);
  for(const [kind,faces] of [
   ['underlay',roadRibbonFaces(points,width+.15,.037,boundary).faces],
   ['road',roadRibbonFaces(points,width,.054,boundary).faces],
   ['left curb',curbRibbonFaces(points,width-.18,PLAZA_JOIN_Y,.083,boundary)],
   ['right curb',curbRibbonFaces(points,-width+.09,PLAZA_JOIN_Y,.083,boundary)]
  ]){
   assertOutside(faces,boundary,`${id} ${kind}`);
   if(kind==='underlay'||kind==='road')assert.ok(touchesBoundary(faces,boundary),`${id} ${kind} terminates at the plaza edge`);
   else assert.ok(nearestBoundaryDistance(faces,boundary)<.12,`${id} ${kind} stays joined to the plaza edge`);
  }
 }
 assert.equal(reachesSquare('arrival'),false);
 assert.equal(PLAZA_JOIN_Y,.060);
});

test('geometry work leaves TUIN-01 version and its saved world state compatible',()=>{
 const seed='TUIN-01',world=generate(seed,0,3),saved=shortSave(seed,{x:0,z:-8.4,floor:3,yaw:.3,key:true,gate:false},3);
 assert.equal(world.version,3);assert.equal(loadSave(saved,seed,3).key,true);assert.equal(loadSave(saved,seed,2),null);
});
