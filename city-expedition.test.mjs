import test from 'node:test';
import assert from 'node:assert/strict';
import {MARKET_CASES,MAP_ROOM,foundMapKey,marketNext} from './dist/city-expedition.js';
import {solveAddress} from './dist/city-addresses.js';
import {canalCanWalk,CANAL,canalChunk,canalActiveIndexes} from './dist/canal-layout.js';
import {cityMapData} from './dist/city-world-map.js';

test('two different market puzzles earn one named key without consuming ordinary keys',()=>{
 const s={keys:0,score:61,errors:0,cityCases:[]};
 const [first,second]=MARKET_CASES;
 assert.equal(marketNext(s),first);assert.equal(foundMapKey(s),false);
 assert.equal(solveAddress(s,first,first.correct),'correct');
 assert.equal(foundMapKey(s),false);assert.equal(marketNext(s),second);
 assert.equal(solveAddress(s,second,(second.correct+1)%3),'wrong');
 assert.equal(solveAddress(s,second,second.correct),'correct');
 assert.equal(solveAddress(s,second,second.correct),'done');
 assert.equal(foundMapKey(s),true);assert.equal(s.keys,0);assert.equal(marketNext(s),undefined);
});
test('public map room is physically joined to the canal without shifting old points',()=>{
 for(const z of [-32.2,-30,-28,-26.1])assert.ok(canalCanWalk(MAP_ROOM.door.x+1.6,z));
 assert.ok(canalCanWalk(MAP_ROOM.approach.x,MAP_ROOM.approach.z));
 assert.equal(canalChunk(1).quarter.objects.find(x=>x.id==='boekenkraam').x,-54.528);
});
test('overview has real sampled bends and states bounds without materializing the full city',()=>{
 const map=cityMapData({x:-80,z:-29},{open:true});
 assert.equal(map.total,CANAL.last+1);assert.equal(map.kilometers,(CANAL.last+1)*CANAL.span/1000);
 assert.ok(map.segments.length<=5);assert.ok(map.segments[0].spine.length>10);
 assert.ok(map.landmarks.some(x=>x.label.includes('Kaartenhuis')));
 assert.equal(canalActiveIndexes(-80).length,3);
});
