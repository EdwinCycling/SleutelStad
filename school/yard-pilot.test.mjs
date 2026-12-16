import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,PARTS} from '../dist/steenwerf-core.js';
import {expandLargeYard,yardZones} from '../dist/steenwerf-zones.js';
import {initialSchool} from './model.mjs';
import {makeYardPilot} from './yard-pilot.mjs';

test('pilot stores 3000 pieces under the owner and shares a separate same-class snapshot',()=>{
 const raw=initialState(),p=PARTS.find(p=>p.id==='erf-klinkers');
 raw.parcel=expandLargeYard({...raw.parcel,name:'De Bouwstad'});
 for(const zone of yardZones(raw.parcel))for(let i=0;i<120;i++){
  raw.pieces.push({key:'p-test-'+raw.pieces.length,partId:p.id,version:p.version,
   ix:zone.ix-8+i%17,iz:zone.iz-8+Math.floor(i/17),turn:0});
 }
 const pilot=makeYardPilot(raw),school=initialSchool();
 const [noor,sam,yara]=['noor','sam','yara'].map(id=>school.people.find(p=>p.id===id));
 pilot.seed(school);
 assert.equal(pilot.route('yard',school,noor).state.pieces.length,3000);
 assert.equal(pilot.route('yard',school,sam).state.pieces.length,0);
 assert.equal(pilot.route('yard-gallery',school,sam).plots[0].name,'De Bouwstad');
 assert.equal(pilot.route('yard-gallery',school,yara).plots.length,0);
 assert.throws(()=>pilot.route('yard-visit',school,yara,{target:'noor'}),{status:404});
 const visit=pilot.route('yard-visit',school,sam,{target:'noor'});
 assert.equal(visit.state.pieces.length,3000);assert.equal(visit.state.balance,0);
 assert.deepEqual(visit.state.stock,{});
 pilot.route('yard-write',school,noor,{rev:0,operation:{type:'rename',name:'Nieuwe naam'}});
 assert.equal(pilot.route('yard-visit',school,sam,{target:'noor'}).state.parcel.name,'De Bouwstad');
 assert.equal(pilot.route('yard',school,noor).state.parcel.name,'Nieuwe naam');
 assert.throws(()=>pilot.route('yard-write',school,noor,{rev:0,operation:{type:'publish'}}),{status:409});
 pilot.route('yard-write',school,noor,{rev:1,operation:{type:'unpublish'}});
 assert.throws(()=>pilot.route('yard-visit',school,sam,{target:'noor'}),{status:404});
 pilot.seed(school);
 assert.throws(()=>pilot.route('yard-visit',school,sam,{target:'noor'}),{status:404});
});
