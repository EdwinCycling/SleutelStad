import test from 'node:test';
import assert from 'node:assert/strict';
import {PARKLUS_LINKS,PARKLUS_ROADS,PARKLUS_PARK_PATHS} from './dist/parklus.js';
import {canalChunk,canalCanWalk,canalQuarterAt} from './dist/canal-layout.js';
import {cityMapData} from './dist/city-world-map.js';

test('Parklus connects two existing streets and retains the traced shortcuts across chunk seams',()=>{
 const p=[1,2,3,4].map(i=>canalChunk(i).parklus);
 assert.ok(p.flatMap(c=>c.parcels).length>=40);
 assert.ok(p.flatMap(c=>c.plants).some(v=>v.id==='mus'));
 assert.ok(p.flatMap(c=>c.plants).some(v=>v.id==='atalanta'));
 for(const path of [...PARKLUS_LINKS,...PARKLUS_PARK_PATHS,...PARKLUS_ROADS])for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[x,z]=path[i],n=Math.ceil(Math.hypot(x-a,z-b)/.14);
  for(let k=0;k<=n;k++)assert.ok(canalCanWalk(a+(x-a)*k/n,b+(z-b)*k/n),[x,z,k]);
 }
 const sign=p.find(p=>p.station).station;
 assert.equal(canalQuarterAt(sign.x,sign.z).name,'Parklus');
 assert.ok(cityMapData(sign,{open:true}).landmarks.some(l=>l.label==='Parklus'));
});

test('Parklus keys fit only their own gates and a wrong answer never opens the shortcut',async()=>{
 const {PARKLUS_QUEST,parkBlocks,parkProgress,parkVisible,recordParkSchoolQuestion,useParkAction}=await import('./dist/parklus-quest.js');
 const {loadRouteSave,saveRouteGame}=await import('./dist/ui/mijn-stad.js');
 const {streetLesson}=await import('./dist/lessons.js');
 for(const o of PARKLUS_QUEST)assert.ok(canalCanWalk(o.x,o.z),o.id);
 const [work,park]=PARKLUS_QUEST.filter(o=>o.kind==='gate');
 const gates=[work,park];
 assert.ok(gates.every(g=>parkBlocks(gates,g.x,g.z,[])));
 assert.equal(useParkAction([],park.id).kind,'locked');
 let p=useParkAction([],'parklus-koper').next;
 assert.equal(useParkAction(p,park.id).kind,'locked');
 p=useParkAction(p,work.id).next;
 assert.ok(!parkBlocks(gates,work.x,work.z,p));
 assert.ok(parkBlocks(gates,park.x,park.z,p));
 const ballot=useParkAction(p,'parklus-postkast');
 assert.equal(ballot.kind,'quiz');
 assert.equal(useParkAction(p,ballot.object.id,{answer:(ballot.q.correct+1)%3}).kind,'wrong');
 assert.equal(useParkAction(p,ballot.object.id,{school:true}),null);
 p=useParkAction(p,ballot.object.id,{answer:ballot.q.correct}).next;
 assert.equal(useParkAction(p,ballot.object.id),null);
 p=useParkAction(p,park.id).next;
 assert.ok(!parkBlocks(gates,park.x,park.z,p));
 assert.ok(!parkVisible(park,p));assert.ok(parkVisible(ballot.object,p,true));
 const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 saveRouteGame(storage,streetLesson,new Set(),{score:60,parklus:p},0);
 assert.deepEqual(loadRouteSave(storage,streetLesson).game.parklus,p);
 assert.deepEqual(parkProgress([park.id]),[]);
 assert.deepEqual(recordParkSchoolQuestion([],ballot.object.id),['parklus-postkast']);
 // A player can always take the road back through the Leessteeg.
 for(const [x,z] of PARKLUS_LINKS[0])assert.ok(!parkBlocks(gates,x,z,[]));
});
