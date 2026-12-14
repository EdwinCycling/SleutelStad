import test from 'node:test';
import assert from 'node:assert/strict';
import {streetLesson} from './dist/lessons.js';
import {fresh} from './dist/rules.js';
import {loadRouteSave,saveRouteGame,routeProgressKey} from './dist/ui/mijn-stad.js';
import {OFFICE} from './dist/city-office.js';
import {CITY_ADDRESSES,doorBlocks,pickAddress,solveAddress} from './dist/city-addresses.js';
const {case:officeCase}=CITY_ADDRESSES[0];

test('closed office door stops the player; opening it leaves a full entrance',()=>{
 const {x,z,width}=OFFICE.door;
 assert.equal(doorBlocks(OFFICE.door,x,z,false),true);
 assert.equal(doorBlocks(OFFICE.door,x,z,true),false);
 assert.equal(doorBlocks(OFFICE.door,x,z+width/2+.5,false),false);
 assert.equal(pickAddress(x,z,false,{}).action,'door');
 assert.equal(pickAddress(OFFICE.approach.x,OFFICE.approach.z,true,{}).action,'screen');
});
test('office assignment is scored once in the existing save without replacing the key route',()=>{
 const storage=new Map();storage.setItem=storage.set.bind(storage);storage.getItem=storage.get.bind(storage);
 const oldKey=routeProgressKey(streetLesson);
 const game={...fresh(),step:3,score:61,errors:1,open:true,done:true,keys:1};
 assert.equal(solveAddress(game,officeCase,0),'wrong');
 assert.equal(game.errors,2);assert.equal(game.score,56);
 assert.equal(solveAddress(game,officeCase,1),'correct');
 assert.equal(solveAddress(game,officeCase,1),'done');
 saveRouteGame(storage,streetLesson,new Set(streetLesson.questions.map(q=>q.id)),game,3);
 const saved=loadRouteSave(storage,streetLesson);
 assert.equal(storage.size,1);assert.ok(storage.has(oldKey));
 assert.equal(saved.game.score,76);assert.equal(saved.game.officeSolved,true);
 assert.equal(saved.game.keys,1);assert.equal(saved.game.open,true);assert.equal(saved.completed.size,3);
});

test('office walls and door use one continuous ground plan',()=>{
 const {x,z,width}=OFFICE.door;
 const spans=OFFICE.walls.filter(w=>w.x===x).map(w=>[w.z-w.c/2,w.z+w.c/2]);
 for(const edge of [z-width/2,z+width/2])assert.ok(spans.some(span=>span.some(p=>Math.abs(p-edge)<.002)));
 assert.ok(OFFICE.approach.x<x-1);
});
