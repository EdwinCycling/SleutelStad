import test from 'node:test';
import assert from 'node:assert/strict';
import { streetLesson } from './dist/lessons.js';
import { fresh } from './dist/rules.js';
import { chooseCityPosition } from './dist/city-resume.js';
import { saveRouteGame, loadRouteSave, routeProgressKey, hasResumableProgress } from './dist/ui/mijn-stad.js';
const mark={x:-31.25,z:-41.125,yaw:.34,pitch:-.2};
test('checkpoint keeps finite planar coordinates only and never trusts saved elevation',()=>{
 assert.deepEqual(chooseCityPosition({...mark,y:80},()=>true),mark);
 for(const x of [undefined,Infinity,'-31',1e7])assert.equal(chooseCityPosition({...mark,x},()=>true),null);
 assert.equal(chooseCityPosition(mark,()=>false),null);
});
test('checkpoint uses existing route and storage namespace, without touching older saves',()=>{
 const store=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
 const a=store(),b=store(), legacy=store();
 const ids=new Set();
 assert.ok(saveRouteGame(a,streetLesson,ids,{...fresh(),open:true},0,mark));
 assert.deepEqual(loadRouteSave(a,streetLesson).position,mark);
 assert.equal(loadRouteSave(b,streetLesson).position,undefined);
 assert.ok(hasResumableProgress({position:mark}));
 legacy.setItem(routeProgressKey(streetLesson),JSON.stringify([streetLesson.questions[0].id]));
 assert.equal(loadRouteSave(legacy,streetLesson).legacy,true);
 assert.equal(loadRouteSave(legacy,streetLesson).position,undefined);
});
