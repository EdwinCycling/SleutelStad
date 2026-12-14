import test from 'node:test';
import assert from 'node:assert/strict';
import {CITY_ADDRESSES,pickAddress,solveAddress,assigned} from './dist/city-addresses.js';
import {fresh} from './dist/rules.js';
import {streetLesson} from './dist/lessons.js';
import {saveRouteGame,loadRouteSave} from './dist/ui/mijn-stad.js';
import {cityAllowsPoint} from './dist/neighborhood-transition.js';
test('the next address lies behind the same key gate, with its own door and station',()=>{
 const [office,home]=CITY_ADDRESSES;
 assert.notEqual(home.id,office.id);
 assert.notEqual(home.case.id,office.case.id);
 assert.equal(cityAllowsPoint(home.door.x,home.door.z,false),false);
 assert.equal(cityAllowsPoint(home.door.x,home.door.z,true),true);
 assert.equal(pickAddress(home.door.x,home.door.z,true,{}).address.id,home.id);
 assert.equal(pickAddress(home.approach.x,home.approach.z,true,{}).action,'screen');
});
test('new tablet and earlier office completion both load in one old route',()=>{
 const [office,home]=CITY_ADDRESSES;
 const storage=new Map();storage.setItem=storage.set.bind(storage);storage.getItem=storage.get.bind(storage);
 const prior={...fresh(),step:3,score:61,open:true,keys:1,officeSolved:true};
 assert.equal(assigned(prior,office.case),true);
 assert.equal(assigned(prior,home.case),false);
 assert.equal(solveAddress(prior,home.case,home.case.correct),'correct');
 assert.equal(solveAddress(prior,home.case,home.case.correct),'done');
 saveRouteGame(storage,streetLesson,new Set(['kaart-water-01']),prior,0);
 const saved=loadRouteSave(storage,streetLesson).game;
 assert.equal(saved.keys,1);assert.equal(saved.open,true);assert.equal(storage.size,1);
 assert.equal(saved.score,71);assert.ok(assigned(saved,home.case));assert.ok(assigned(saved,office.case));
});
