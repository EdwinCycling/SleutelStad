import test from 'node:test';
import assert from 'node:assert/strict';
import {fromPhoneHunt,phoneHuntStep,phoneHuntTarget,PHONE_HUNT} from './dist/city-phone-hunt.js';
import {canalCanWalk} from './dist/canal-layout.js';
import {saveRouteGame,loadRouteSave} from './dist/ui/mijn-stad.js';
import {streetLesson} from './dist/lessons.js';
test('the phone routes to a real existing book stall, not to an arbitrary coordinate',()=>{
 const h=fromPhoneHunt();
 assert.equal(h.phone.district,'Molenhof');
 assert.equal(h.stall.district,'Boekenmarkt');
 assert.equal(h.stall.id,'boekenkraam');
 for(const spot of [h.phone,h.stall])assert.ok(canalCanWalk(spot.x,spot.z));
 assert.equal(phoneHuntTarget({}),null);
 assert.deepEqual(phoneHuntTarget({phoneHunt:1}),h.stall);
 assert.equal(phoneHuntTarget({phoneHunt:2}),null);
});
test('phone hunt is a one-time award in the current route save and never gives or consumes a key',()=>{
 const storage=new Map();storage.setItem=storage.set.bind(storage);storage.getItem=storage.get.bind(storage);
 let s={score:66,keys:1,open:false,step:2,officeSolved:true};
 assert.equal(phoneHuntStep(s,'stall'),'locked');
 assert.equal(phoneHuntStep(s,'phone'),'found');
 assert.equal(phoneHuntStep(s,'phone'),'reminder');
 saveRouteGame(storage,streetLesson,new Set(),s,0);
 s=loadRouteSave(storage,streetLesson).game;
 assert.equal(s.phoneHunt,1);
 assert.equal(phoneHuntStep(s,'stall'),'solved');assert.equal(phoneHuntStep(s,'stall'),'done');
 assert.equal(s.score,66+PHONE_HUNT.reward);assert.equal(s.keys,1);assert.equal(s.open,false);
});
