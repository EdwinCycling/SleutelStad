import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {comoFerryPose,COMO_LAKE_Y} from './dist/como-layout.js';
const source=readFileSync(new URL('./dist/como-scene.js',import.meta.url),'utf8');

test('Como ferry starts in the lake before its asynchronously loaded model joins the world',()=>{
 const initialize=source.indexOf('positionFerry(ferry,0)');
 const mount=source.indexOf('group.add(ferry)');
 const load=source.indexOf("place('Kade/como.battello'");
 assert(initialize>=0&&initialize<mount&&mount<load);
 const pose=comoFerryPose(0);
 assert(pose.z>69 && pose.y<COMO_LAKE_Y);
});
test('ferry wake is set before any Como district update is needed',()=>{
 const create=source.indexOf('const wakes=Array.from');
 const initial=source.indexOf('positionFerryWake(wakes,0)');
 const firstUpdate=source.indexOf('update(progress,dt,time,player,walkable)');
 assert(create>=0&&create<initial&&initial<firstUpdate);
});
test('mallards and their ripples enter the scene with a lake pose',()=>{
 const nature=readFileSync(new URL('./dist/como-nature.js',import.meta.url),'utf8');
 assert(nature.indexOf('positionMallard(item,0)')>0);
 assert(nature.indexOf('positionMallard(item,0)')<nature.indexOf('parent.add(bird)'));
});
test('gulls first appear over the lake rather than at the origin',()=>{
 assert(source.indexOf('positionGull(gull,0)')>0);
 assert(source.indexOf('positionGull(gull,0)')<source.indexOf('group.add(bird)'));
});
